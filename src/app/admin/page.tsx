import type { Metadata } from "next";
import { isAdminAuthed, isAdminConfigured, loadAdminData } from "@/lib/admin";
import AdminDashboard from "@/components/admin/AdminDashboard";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Admin — Maher & Elara",
  description: "Admin dashboard for The Forever Experience wedding site.",
  robots: { index: false, follow: false },
};

/** Admin pages must never be statically cached — RSVP data changes constantly. */
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthed())) {
    return <LoginForm notConfigured={!isAdminConfigured()} />;
  }
  const data = await loadAdminData();
  return <AdminDashboard data={data} />;
}
