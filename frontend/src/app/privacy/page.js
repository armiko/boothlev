export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-bg-light pt-24 pb-12 px-5 md:px-10">
      <div className="max-w-3xl mx-auto bg-white brutal-border brutal-shadow-lg p-8 md:p-12">
        <h1 className="font-archivo text-4xl uppercase mb-8">Privacy Policy</h1>
        
        <div className="space-y-6 font-medium text-gray-800 leading-relaxed">
          <p>Terakhir diperbarui: 28 Agustus 2026</p>
          
          <h2 className="font-archivo text-2xl uppercase mt-8">1. Pengumpulan Data</h2>
          <p>
            Di Boothlev, privasi Anda adalah prioritas utama kami. Sebagian besar fitur kami dirancang untuk berjalan sepenuhnya di perangkat Anda (Client-Side), sehingga tidak ada data yang dikumpulkan.
          </p>

          <h2 className="font-archivo text-2xl uppercase mt-8">2. Kamera dan Foto</h2>
          <p>
            Boothlev meminta izin akses kamera murni untuk menampilkan pratinjau dan mengambil foto di peramban Anda. Foto-foto ini disimpan secara lokal menggunakan memori peramban Anda (Local Storage / IndexedDB). Kami tidak pernah mengunggah, melihat, atau membagikan foto-foto hasil jepretan Anda ke server mana pun.
          </p>

          <h2 className="font-archivo text-2xl uppercase mt-8">3. Fitur AI Background Removal</h2>
          <p>
            Pengecualian berlaku untuk fitur "Upload AI". Jika Anda menggunakan fitur ini, foto yang Anda pilih akan dikirim melalui koneksi terenkripsi ke server backend kami untuk diproses oleh Artificial Intelligence.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Foto hanya berada di memori server kami selama sepersekian detik saat sedang diproses.</li>
            <li>Setelah hasil didapatkan, foto asli dan hasil potongannya langsung dihancurkan dan dihapus secara otomatis dari memori server (RAM).</li>
            <li>Kami tidak pernah menyimpan log, metadata, salinan, atau cache dari foto orisinal maupun hasil proses AI.</li>
          </ul>

          <h2 className="font-archivo text-2xl uppercase mt-8">4. Fitur QR Code Sharing</h2>
          <p>
            Saat Anda menggunakan fitur "Share via QR Code", hasil akhir foto (kolase) akan diunggah ke server kami agar dapat diunduh melalui pemindaian QR Code di perangkat seluler Anda. Terkait fitur ini:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Penyimpanan Sementara:</strong> Gambar hanya disimpan secara eksklusif di dalam memori (RAM) server kami dan <strong>bukan</strong> di dalam media penyimpanan permanen (seperti Hardisk/SSD).</li>
            <li><strong>Penghancuran Otomatis 24 Jam:</strong> Setiap gambar yang diunggah akan secara otomatis dihancurkan dan dihapus secara permanen dari server dalam waktu maksimal 24 jam (1 hari).</li>
            <li><strong>Keamanan Tautan:</strong> Tautan unduhan Anda dilindungi menggunakan Kriptografi tingkat lanjut (`crypto.randomBytes`) sehingga mustahil untuk ditebak oleh pihak tidak bertanggung jawab.</li>
            <li><strong>Sistem Anti-Spam (Rate Limiting):</strong> Kami secara aktif memblokir IP yang mencoba menebak tautan foto Anda dengan membatasi jumlah permintaan jaringan.</li>
          </ul>

          <h2 className="font-archivo text-2xl uppercase mt-8">5. Analitik & Cookies</h2>
          <p>
            Kami mungkin menggunakan layanan analitik anonim pihak ketiga (seperti Vercel Analytics) murni untuk mengetahui agregasi jumlah pengunjung halaman guna menjaga performa server. Tidak ada data identifikasi pribadi (PII) yang dilacak, direkam, ataupun dijual ke pihak manapun. Kami juga tidak menggunakan cookies pelacakan lintas situs.
          </p>

          <h2 className="font-archivo text-2xl uppercase mt-8">6. Hubungi Kami</h2>
          <p>
            Jika Anda memiliki pertanyaan tentang Kebijakan Privasi ini, silakan hubungi tim kami di PT Lembur Demi Waifu.
          </p>
        </div>
      </div>
    </main>
  );
}
