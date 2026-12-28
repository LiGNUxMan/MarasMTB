import type { Metadata } from "next";
import "./globals.css";
import { LocalProfile } from "@/components/LocalProfile";
import Analytics from "@/components/Analytics";
export const metadata: Metadata = {
  title: {
    default: "MarasMTB XCM — Portal de herramientas",
    template: "%s | MarasMTB XCM",
  },
  description: "Todo para salir a rodar mejor.",
  metadataBase: new URL("https://marasmtb.com.ar"),
  openGraph: { images: ["/preview.png"], siteName: "MarasMTB XCM" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" data-theme="dark" className="dark">
      <body>
        <LocalProfile />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
