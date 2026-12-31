import { ArrowUpRight } from "lucide-react";

const ads = [
  {
    id: 1,
    title: "Butuh Infrastruktur AI & Cloud?",
    desc: "Infrastruktur AI End-to-End. Dari akses API model unggulan, agen virtual pribadi, hingga canvas visual untuk merancang alur kerja AI tingkat lanjut.",
    link: "https://router.dahono.com",
    label: "router.dahono.com",
    bgColor: "bg-[#FF5757]", // vibrant red
  },
  {
    id: 2,
    title: "Link-in-bio, Shortlink, Subdomain Gratis?",
    desc: "Bikin link sekeren mungkin untuk semua sosial mediamu dalam 1 menit.",
    link: "https://ktik.me",
    label: "ktik.me",
    bgColor: "bg-[#FFBD12]", // vibrant yellow
  }
];

export default function AdSlider() {
  return (
    <section aria-label="Sponsor" className="border-t-[3px] border-ink">
      <p className="px-4 md:px-8 py-3 font-bold">Sponsor</p>
      <div className="grid md:grid-cols-2 border-t-[3px] border-ink">
        {ads.map((ad) => (
          <a key={ad.id} href={ad.link} target="_blank" rel="noopener noreferrer" className={`group p-6 md:p-8 flex flex-col gap-3 not-first:border-t-[3px] md:not-first:border-t-0 md:not-first:border-l-[3px] border-ink ${ad.bgColor}`}>
            <h3 className="font-extrabold text-2xl leading-tight">{ad.title}</h3>
            <p className="font-medium max-w-[44ch]">{ad.desc}</p>
            <span className="mt-auto pt-3 font-extrabold inline-flex items-center gap-1 underline decoration-2 underline-offset-4">{ad.label}<ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></span>
          </a>
        ))}
      </div>
    </section>
  );
}
