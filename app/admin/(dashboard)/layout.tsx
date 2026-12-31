import { AdminNav } from '@/components/admin/AdminNav';

/** Shared frame for the signed-in pages; /admin/login sits outside it. */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container-rail py-8 sm:py-10">
      <AdminNav />
      {children}
    </div>
  );
}
