export function PortalBack({
  className = "portal-back",
}: {
  className?: string;
}) {
  return (
    <a className={className + " visible"} href="/">
      ← Volver al inicio
    </a>
  );
}
export function BrandLogo({
  className,
  id,
}: {
  className?: string;
  id?: string;
}) {
  return (
    <img
      id={id}
      src="/marasmtb-logo.png"
      alt="Logo de MarasMTB"
      className={className}
      style={{ width: 44, height: 44, objectFit: "contain", flex: "0 0 auto" }}
    />
  );
}
