"use client";
import { usePathname } from "next/navigation";
import Navbar from "@/components/ui/Navbar";
import Footer from "@/components/ui/Footer";
import { OfflineManager } from "@/components/Offline";

// Booth, editor, dan Mode Acara memakai layar penuh tanpa navigasi situs.
const FULLSCREEN = ["/booth", "/editor", "/acara", "/bareng"];

export default function Chrome({ children }) {
  const path = usePathname();
  const bare = FULLSCREEN.some((p) => path.startsWith(p));
  return (
    <>
      {!bare && <Navbar />}
      <main className="flex-1 flex flex-col">{children}</main>
      {!bare && <Footer />}
      <OfflineManager quiet={bare} />
    </>
  );
}
