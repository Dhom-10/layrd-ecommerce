import AdminShell from "./AdminShell";

/** Every admin page sits behind the admin check (staff log in at /wholesale/login). */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
