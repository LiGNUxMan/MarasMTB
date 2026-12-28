import Admin from "@/features/salidas/Admin";
import { SiteFooter } from "@/components/SiteFooter";
export const metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};
export default function AdminPage() {
  return (
    <main className="maras-panel">
      <h1>Administración de salidas</h1>
      <Admin />
      <SiteFooter tool="admin" />
    </main>
  );
}
