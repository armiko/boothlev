import Link from "next/link";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/Button";
import AdSlider from "@/components/ui/AdSlider";
import { OfflineCard } from "@/components/Offline";
import { ROOMS_ENABLED } from "@/lib/room";
import { HeroStrip, Showcase } from "@/components/LandingStrips";

export default function Home() {
  return (
    <>
      <section className="bg-primary border-b-[3px] border-ink overflow-hidden">
        <div className="max-w-[1376px] mx-auto px-4 md:px-8 grid md:grid-cols-[1.25fr_1fr] gap-x-12 md:min-h-[min(calc(100dvh-64px),860px)]">
          <div className="flex flex-col justify-center pt-12 pb-10 md:py-12">
            <h1 className="display text-[clamp(3rem,7.4vw,6rem)] md:text-[clamp(3rem,min(7.4vw,13.5vh),6rem)]">Studio foto di browser lo.</h1>
            <p className="mt-6 text-lg md:text-xl font-medium max-w-[44ch]">Jepret pakai kamera, pilih pose terbaik, hias, lalu bawa pulang fotonya: download, cetak, atau kirim ke HP.</p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button size="lg" variant="danger" href="/templates"><Camera className="w-6 h-6" />Mulai foto</Button>
              <Button size="lg" variant="outline" href="/acara">Buat acara</Button>
            </div>
          </div>
          <HeroStrip />
        </div>
      </section>

      <section className="px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-[1376px] mx-auto">
          <h2 className="display text-4xl md:text-6xl max-w-[14ch]">Satu sesi, gayanya terserah lo.</h2>
          <Showcase />
          <div className="mt-12 md:mt-16 grid md:grid-cols-3 gap-x-10 gap-y-6 text-lg font-medium">
            <p><strong className="font-extrabold">Jepret lebih, pilih yang bagus.</strong> Booth mengambil beberapa foto cadangan, jadi yang merem tinggal dibuang.</p>
            <p><strong className="font-extrabold">Ada versi geraknya.</strong> Detik terakhir sebelum jepret ikut terekam dan jadi GIF satu frame penuh.</p>
            <p><strong className="font-extrabold">Siap cetak 4x6.</strong> Photostrip dicetak dua sekaligus dalam satu kertas, tinggal digunting.</p>
          </div>
        </div>
      </section>

      <section className="on-dark bg-accent text-white border-y-[3px] border-ink px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-[1376px] mx-auto grid md:grid-cols-[1.2fr_1fr] gap-10 md:gap-16 items-center">
          <h2 className="display text-4xl md:text-7xl">Punya acara? Laptop lo jadi booth.</h2>
          <div>
            <p className="text-lg md:text-xl font-medium max-w-[46ch]">Mode Acara membuka booth layar penuh dengan nama acara di setiap foto. Tamu sentuh layar, berpose, ambil hasil, lalu booth kembali ke awal sendiri.</p>
            <Button size="lg" href="/acara" className="mt-8">Siapkan Mode Acara</Button>
          </div>
        </div>
      </section>

      {ROOMS_ENABLED && (
        <section className="bg-danger border-b-[3px] border-ink px-4 md:px-8 py-16 md:py-24">
          <div className="max-w-[1376px] mx-auto grid md:grid-cols-[1.2fr_1fr] gap-10 md:gap-16 items-center">
            <h2 className="display text-4xl md:text-7xl">Beda kota? Tetap satu frame.</h2>
            <div>
              <p className="text-lg md:text-xl font-medium max-w-[46ch]">Buat ruang, kirim link-nya, lalu berpose bareng sampai empat orang. Semua kamera menjepret di hitungan yang sama.</p>
              <Button size="lg" href="/bareng" className="mt-8">Ajak foto bareng</Button>
            </div>
          </div>
        </section>
      )}

      <section className="px-4 md:px-8 py-16 md:py-20">
        <div className="max-w-[1376px] mx-auto grid md:grid-cols-[1fr_1.2fr] gap-6 md:gap-16">
          <h2 className="display text-3xl md:text-5xl">Fotonya tetap punya lo.</h2>
          <p className="text-lg font-medium max-w-[62ch]">
            Jepret, edit, dan cetak semuanya jalan di perangkat lo. Hapus background juga. Foto baru keluar kalau lo memilih Kirim ke HP, dan itu pun sudah dienkripsi sampai servernya tidak bisa membukanya.{" "}
            <Link href="/privacy" className="font-extrabold underline decoration-2 underline-offset-4">Baca Privacy Policy</Link>
          </p>
        </div>
      </section>

      <section className="bg-secondary border-t-[3px] border-ink px-4 md:px-8 py-16 md:py-20">
        <div className="max-w-[1376px] mx-auto grid md:grid-cols-[1fr_1.2fr] gap-6 md:gap-16">
          <h2 className="display text-3xl md:text-5xl">Wifi mati? Tetap jalan.</h2>
          <OfflineCard />
        </div>
      </section>

      <AdSlider />
    </>
  );
}
