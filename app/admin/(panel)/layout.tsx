import AdminShell from "./AdminShell";

/** Every admin page except /admin/login sits behind the admin check. */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
