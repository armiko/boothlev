"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/templates", "Template"],
  ["/acara", "Mode Acara"],
  ["/album", "Album"],
];

export default function Navbar() {
  const path = usePathname();
  return (
    <header className="bg-white border-b-[3px] border-ink sticky top-0 z-50">
      <div className="flex items-center gap-1 sm:gap-2 px-4 md:px-8 h-16">
        <Link href="/" className="display text-xl sm:text-2xl mr-auto py-2">Boothlev</Link>
        <nav className="flex items-center text-sm sm:text-base font-bold">
          {links.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined} className="px-2 sm:px-3 h-11 inline-flex items-center decoration-[3px] underline-offset-[6px] hover:underline aria-[current=page]:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
