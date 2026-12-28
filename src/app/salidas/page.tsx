import RideList from "@/features/salidas/RideList";
import { SiteFooter } from "@/components/SiteFooter";
export const metadata = { title: "Salidas del grupo" };
export default function Salidas() {
  return (
    <main className="maras-panel">
      <h1>Salidas del grupo</h1>
      <p>Consultá las salidas que MarasMTB haya publicado.</p>
      <RideList />
      <SiteFooter tool="salidas" />
    </main>
  );
}
