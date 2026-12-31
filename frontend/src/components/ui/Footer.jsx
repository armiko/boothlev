import Link from "next/link";

export default function Footer() {
  return (
    <footer className="on-dark bg-ink text-white px-4 md:px-8 py-10 flex flex-col md:flex-row gap-6 md:items-end justify-between">
      <p className="font-medium">
        © {new Date().getFullYear()} Boothlev. Open source, dibuat oleh{" "}
        <a href="https://poketo.id" target="_blank" rel="noopener noreferrer" className="font-bold underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">
          PT Lembur Demi Waifu
        </a>
      </p>
      <nav className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
        <Link href="/bareng" className="hover:text-primary py-1">Foto Bareng</Link>
        <Link href="/changelog" className="hover:text-primary py-1">Changelog</Link>
        <Link href="/tos" className="hover:text-primary py-1">Terms of Service</Link>
        <Link href="/privacy" className="hover:text-primary py-1">Privacy Policy</Link>
      </nav>
    </footer>
  );
}
