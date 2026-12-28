import { versions, type ToolId } from "@/lib/versions";
export function SiteFooter({ tool }: { tool: ToolId }) {
  return (
    <footer className="maras-footer" aria-label="Información del sitio">
      <span>
        © MarasMTB
        <br />
        Hecho para acompañar cada salida.
      </span>
      <span className="maras-version">v{versions[tool]}</span>
    </footer>
  );
}
