import Link from "next/link";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-primary text-ink",
  secondary: "bg-secondary text-ink",
  accent: "bg-accent text-white",
  dark: "bg-ink text-white",
  outline: "bg-white text-ink",
  danger: "bg-danger text-ink",
};
const sizes = {
  sm: "h-11 px-4 text-sm",
  default: "h-13 px-5 text-base",
  lg: "h-16 px-7 text-lg",
};

export function Button({ className, variant = "primary", size = "default", href, ...props }) {
  const cls = cn(
    "press edge shadow-hard inline-flex items-center justify-center gap-2.5 font-extrabold whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    className,
  );
  return href ? <Link href={href} className={cls} {...props} /> : <button type="button" className={cls} {...props} />;
}
