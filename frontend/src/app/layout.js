import Chrome from "@/components/Chrome";
import "./globals.css";

export const metadata = {
  title: "Boothlev | Photobooth di browser lo",
  description: "Photobooth langsung di browser: jepret, pilih pose terbaik, hias, lalu download, cetak, atau kirim ke HP lewat QR.",
  appleWebApp: { capable: true, title: "Boothlev", statusBarStyle: "default" },
};

// Pagar privasi: browser menolak koneksi ke alamat selain situs ini dan server QR.
const api = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : "";
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  `connect-src 'self' ${api} ${api.replace(/^http/, "ws")}`.trim(),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FDE047" };

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="h-full antialiased">
      <head>
        {process.env.NODE_ENV === "production" && <meta httpEquiv="Content-Security-Policy" content={CSP} />}
        <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="min-h-full flex flex-col">
        <Chrome>{children}</Chrome>
      </body>
    </html>
  );
}
