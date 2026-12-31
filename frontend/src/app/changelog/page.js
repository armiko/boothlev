const RELEASES = [
  {
    title: "v3.0: Booth beneran",
    date: "Desember 2026",
    items: [
      ["Desain baru", "Semua halaman ditata ulang. Tetap neo-brutalism, sekarang nyaman juga di HP."],
      ["Jepret lebih, pilih terbaik", "Booth mengambil foto cadangan. Satu foto bisa diulang tanpa mengulang semuanya."],
      ["Kamera", "Bingkai mengikuti bentuk slot, timer 3, 5, atau 10 detik, filter langsung, ide pose, lampu layar, dan ganti kamera."],
      ["GIF bergerak", "Detik terakhir sebelum jepret terekam dan jadi GIF satu frame penuh."],
      ["Cetak 4x6", "Photostrip dicetak dua sekaligus dalam satu kertas."],
      ["Mode Acara", "Booth layar penuh dengan nama acara yang kembali ke awal sendiri. Tamu bisa mengulang satu foto sebelum mencetak."],
      ["Album", "Hasil akhir tersimpan di perangkat, dikelompokkan per acara, dan bisa diunduh sekaligus sebagai ZIP."],
      ["Foto Bareng", "Ajak sampai tiga teman lewat link, saling lihat dan ngobrol, lalu jepret serentak. Tiap orang dapat strip sendiri, digabung berdampingan atau dipakai satu-satu."],
      ["Editor", "Tema, pola frame, tulisan, tanggal, stiker yang bisa diputar, serta undo dan redo."],
      ["Stiker baru", "81 stiker gambar sendiri: properti, kata, maskot, makanan, dan hiasan. Tampil sama di semua perangkat."],
      ["Coret-coret", "Gambar langsung di foto pakai spidol, neon, tepi putih, atau bintang."],
      ["Frame sendiri", "Pasang desain PNG transparan, misalnya undangan atau logo sponsor. Panduan ukurannya bisa diunduh."],
      ["Mode offline", "Bisa dipasang seperti aplikasi dan dipakai tanpa internet. Cuma Kirim ke HP dan Foto Bareng yang tetap butuh koneksi."],
      ["Lebih privat", "Hapus background berjalan di perangkat. Foto untuk QR dienkripsi, jadi server tidak bisa membukanya."],
      ["Frame baru", "Slim 4 Strip, Quad Portrait, dan Grid 2x3."],
      ["Musik latar dihapus", "Tinggal suara shutter dan hitung mundur, bisa dimatikan di booth."],
    ],
  },
  {
    title: "v2.0: The Interactivity Update",
    date: "Agustus 2026",
    items: [
      ["Musik 8-bit", "BGM menemani di seluruh halaman."],
      ["Filter visual", "B&W, Sepia, dan Brutal."],
      ["QR Code", "Berbagi hasil lewat QR. Foto otomatis dihapus dalam 1 hari."],
      ["Suara shutter", "Efek suara jepretan kamera di mode Photobooth."],
      ["Keamanan", "Autentikasi API key, rate limiting, dan ID link acak yang aman."],
    ],
  },
  {
    title: "v1.0: Initial Beta",
    date: "Juli 2026",
    items: [
      ["Rilis perdana", "Ambil foto lewat WebRTC, editor sederhana, hapus latar belakang dengan AI, dan ekspor resolusi tinggi."],
    ],
  },
];

export default function ChangelogPage() {
  return (
    <div className="px-4 md:px-8 py-10 md:py-16">
      <div className="max-w-[960px] mx-auto">
        <h1 className="display text-5xl md:text-6xl">Changelog</h1>
        {RELEASES.map((r) => (
          <section key={r.title} className="mt-12 grid md:grid-cols-[1fr_1.7fr] gap-x-10 gap-y-4 border-t-[3px] border-ink pt-6">
            <div>
              <h2 className="font-extrabold text-2xl leading-tight">{r.title}</h2>
              <p className="font-medium mt-1">{r.date}</p>
            </div>
            <ul className="space-y-3 text-lg">
              {r.items.map(([name, desc]) => (
                <li key={name}><strong className="font-extrabold">{name}.</strong> {desc}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
