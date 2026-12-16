import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import PublishButton from "@/components/admin/PublishButton";
import "./admin.css";

export const metadata: Metadata = { title: "admin", robots: { index: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin">
      <header className="admin-header">
        <div className="admin-header-inner">
          <span className="admin-brand">admin</span>
          <AdminNav />
          <div className="admin-actions">
            <a href="/" target="_blank" rel="noreferrer">
              view site ↗
            </a>
            <PublishButton />
          </div>
        </div>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
