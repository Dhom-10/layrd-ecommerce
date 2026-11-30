-- Review fixes (Nov 30 2026)
-- 1) Unpaid orders no longer hold stock / coupons forever: they expire after 40 minutes.
-- 2) Cancelling an order puts the stock (and the coupon use) back. Un-cancelling takes it again.
-- 3) place_order checks stock and wholesale minimums per product (two sizes of the same product are added up).
-- 4) A card payment that arrives after expiry still counts (the order is restored).
-- 5) Expenses table for the monthly revenue / expenses report.
-- 6) Wholesale prices are hidden from the public API (admins read products through admin_products()).
-- 7) Saved cards: profiles.stripe_customer_id (server-only).

alter table public.orders add column if not exists cancel_reason text;
alter table public.profiles add column if not exists stripe_customer_id text;

-- ---------- stock follows the order status ----------
create or replace function private.sync_order_stock()
returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update public.products p set stock = p.stock + i.q
      from (select product_id, sum(quantity) q from public.order_items where order_id = new.id group by product_id) i
     where p.id = i.product_id;
    if new.coupon_code is not null then
      update public.coupons set used = greatest(used - 1, 0) where code = new.coupon_code;
    end if;
  elsif old.status = 'cancelled' and new.status <> 'cancelled' then
    update public.products p set stock = greatest(p.stock - i.q, 0)
      from (select product_id, sum(quantity) q from public.order_items where order_id = new.id group by product_id) i
     where p.id = i.product_id;
    if new.coupon_code is not null then
      update public.coupons set used = used + 1 where code = new.coupon_code;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists orders_sync_stock on public.orders;
create trigger orders_sync_stock after update of status on public.orders
  for each row when (old.status is distinct from new.status)
  execute function private.sync_order_stock();

-- ---------- expire unpaid orders ----------
create or replace function private.release_expired_orders()
returns void language sql security definer set search_path = public as $$
  update public.orders set status = 'cancelled', cancel_reason = 'expired'
   where payment_status = 'unpaid' and status = 'pending_payment'
     and created_at < now() - interval '40 minutes';
$$;

-- ---------- place_order ----------
create or replace function public.place_order(p_customer jsonb, p_items jsonb, p_delivery text, p_coupon text default null)
returns jsonb language plpgsql security definer set search_path = public as $function$
declare
  v_role text := public.current_role_name();
  v_wholesale boolean := v_role = 'wholesale';
  v_settings public.store_settings%rowtype;
  v_item jsonb;
  v_line record;
  v_product public.products%rowtype;
  v_qty int;
  v_unit numeric(10,2);
  v_subtotal numeric(10,2) := 0;
  v_discount numeric(10,2) := 0;
  v_shipping numeric(10,2);
  v_tax numeric(10,2);
  v_order public.orders%rowtype;
begin
  perform private.release_expired_orders();
  select * into v_settings from public.store_settings where id = 1;
  if p_delivery not in ('delivery', 'pickup') then raise exception 'Invalid delivery method'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Cart is empty'; end if;
  if jsonb_array_length(p_items) > 50 then raise exception 'Too many items'; end if;
  if coalesce(trim(p_customer ->> 'name'), '') = '' or coalesce(p_customer ->> 'email', '') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Name and a valid email are required';
  end if;
  if p_delivery = 'delivery' and coalesce(trim(p_customer ->> 'address'), '') = '' then
    raise exception 'Address is required for delivery';
  end if;

  -- each line: valid quantity
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::int;
    if v_qty is null or v_qty < 1 or v_qty > 500 then raise exception 'Invalid quantity'; end if;
  end loop;

  -- each product (all sizes added together): stock and wholesale minimum
  for v_line in
    select (e ->> 'productId')::int as pid, sum((e ->> 'quantity')::int) as qty
      from jsonb_array_elements(p_items) e group by 1 order by 1
  loop
    select * into v_product from public.products where id = v_line.pid and active for update;
    if not found then raise exception 'Product % is not available', v_line.pid; end if;
    if v_line.qty > v_product.stock then
      raise exception 'Only % left of %', v_product.stock, v_product.name;
    end if;
    if v_wholesale and v_line.qty < v_product.wholesale_min_qty then
      raise exception 'Wholesale minimum for % is %', v_product.name, v_product.wholesale_min_qty;
    end if;
  end loop;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product from public.products where id = (v_item ->> 'productId')::int;
    v_unit := case when v_wholesale then v_product.wholesale_price
                   else coalesce((v_product.size_prices ->> upper(coalesce(v_item ->> 'size', '')))::numeric, v_product.price) end;
    v_subtotal := v_subtotal + v_unit * (v_item ->> 'quantity')::int;
  end loop;

  if coalesce(trim(p_coupon), '') <> '' and not v_wholesale then
    v_discount := public.coupon_discount(p_coupon, v_subtotal);
    update public.coupons set used = used + 1 where code = upper(trim(p_coupon));
  end if;

  v_shipping := case when p_delivery = 'pickup' or v_wholesale or v_subtotal >= v_settings.free_delivery_over
                     then 0 else v_settings.delivery_fee end;
  v_tax := round((v_subtotal - v_discount) * v_settings.tax_rate, 2);

  insert into public.orders (user_id, is_wholesale, customer_name, email, phone, delivery_method,
                             address, city, province, postal_code, subtotal, discount, coupon_code, shipping, tax, total)
  values (auth.uid(), v_wholesale, trim(p_customer ->> 'name'), lower(trim(p_customer ->> 'email')),
          p_customer ->> 'phone', p_delivery, p_customer ->> 'address', p_customer ->> 'city',
          p_customer ->> 'province', p_customer ->> 'postalCode',
          v_subtotal, v_discount, case when v_discount > 0 then nullif(upper(trim(p_coupon)), '') end, v_shipping, v_tax,
          v_subtotal - v_discount + v_shipping + v_tax)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'quantity')::int;
    select * into v_product from public.products where id = (v_item ->> 'productId')::int;
    v_unit := case when v_wholesale then v_product.wholesale_price
                   else coalesce((v_product.size_prices ->> upper(coalesce(v_item ->> 'size', '')))::numeric, v_product.price) end;
    insert into public.order_items (order_id, product_id, product_name, size, quantity, unit_price, line_total)
    values (v_order.id, v_product.id, v_product.name, nullif(v_item ->> 'size', ''), v_qty, v_unit, v_unit * v_qty);
    update public.products set stock = stock - v_qty where id = v_product.id;
  end loop;

  return jsonb_build_object('id', v_order.id, 'orderNumber', v_order.order_number,
                            'token', v_order.public_token, 'total', v_order.total);
end $function$;

-- ---------- confirm_order_payment ----------
create or replace function public.confirm_order_payment(p_id bigint, p_token uuid, p_ref text default null)
returns boolean language plpgsql security definer set search_path = public, private as $function$
declare v_test boolean;
begin
  if p_ref is not null and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Only the server can confirm card payments' using errcode = '42501';
  end if;
  select value = 'true' into v_test from private.settings where key = 'payments_test_mode';
  if p_ref is null and not coalesce(v_test, false) then raise exception 'Test payments are turned off'; end if;

  if p_ref is null then
    -- test payment: only for orders that are still open
    update public.orders set payment_status = 'test_paid', status = 'processing'
     where id = p_id and public_token = p_token and payment_status = 'unpaid' and status <> 'cancelled';
  else
    -- real card payment: the money is taken, so always record it.
    -- An order that only expired is restored (the trigger takes the stock again);
    -- an order an admin cancelled stays cancelled so the admin can refund it.
    update public.orders
       set payment_status = 'paid', payment_ref = p_ref,
           status = case when status = 'cancelled' and cancel_reason is distinct from 'expired' then 'cancelled' else 'processing' end,
           cancel_reason = case when status = 'cancelled' and cancel_reason is distinct from 'expired' then cancel_reason end
     where id = p_id and public_token = p_token and payment_status = 'unpaid';
  end if;
  return found;
end $function$;

-- ---------- get_order_by_token (+ item images, + cancel reason) ----------
create or replace function public.get_order_by_token(p_id bigint, p_token uuid)
returns jsonb language sql stable security definer set search_path = public as $function$
  select jsonb_build_object(
    'id', o.id, 'orderNumber', o.order_number, 'createdAt', o.created_at, 'status', o.status,
    'cancelReason', o.cancel_reason,
    'paymentStatus', o.payment_status, 'deliveryMethod', o.delivery_method, 'customerName', o.customer_name,
    'email', o.email, 'phone', o.phone, 'address', o.address, 'city', o.city, 'province', o.province,
    'postalCode', o.postal_code,
    'subtotal', o.subtotal, 'discount', o.discount, 'shipping', o.shipping, 'tax', o.tax, 'total', o.total,
    'items', coalesce((select jsonb_agg(jsonb_build_object('productId', i.product_id, 'name', i.product_name,
              'size', i.size, 'quantity', i.quantity, 'unitPrice', i.unit_price, 'lineTotal', i.line_total,
              'imageUrl', p.image_url) order by i.id)
              from public.order_items i left join public.products p on p.id = i.product_id
              where i.order_id = o.id), '[]'::jsonb))
  from public.orders o where o.id = p_id and o.public_token = p_token;
$function$;

-- ---------- is the store still in test mode? (used to keep test orders out of real revenue) ----------
create or replace function public.payments_test_mode()
returns boolean language sql stable security definer set search_path = public, private as $$
  select coalesce((select value = 'true' from private.settings where key = 'payments_test_mode'), false);
$$;

-- ---------- hide wholesale prices from the public API ----------
revoke select on public.products from anon, authenticated;
grant select (id, name, description, long_description, price, compare_at_price, size_prices, sizes, category, image_url,
              gallery, stock, low_stock_alert, active, featured, tag, tags, flavors, sweetness, shelf_life, allergens,
              pack_size, limited_until, added_order, created_at)
  on public.products to anon, authenticated;

create or replace function public.admin_products()
returns setof public.products language plpgsql stable security definer set search_path = public, private as $$
begin
  if not public.is_admin() then raise exception 'Admins only' using errcode = '42501'; end if;
  return query select * from public.products order by added_order;
end $$;
revoke execute on function public.admin_products() from public, anon;
grant execute on function public.admin_products() to authenticated;

-- ---------- expenses ----------
create table if not exists public.expenses (
  id bigint generated always as identity primary key,
  spent_on date not null default current_date,
  category text not null default 'Ingredients',
  description text not null default '',
  amount numeric(10,2) not null check (amount > 0),
  created_at timestamptz not null default now()
);
alter table public.expenses enable row level security;
drop policy if exists "Admins manage expenses" on public.expenses;
create policy "Admins manage expenses" on public.expenses for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
revoke all on public.expenses from anon;

-- ---------- typo ----------
update public.products set description = replace(description, 'desert', 'dessert') where description ~ '\mdesert\M';
