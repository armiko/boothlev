export default function PrivacyPolicy() {
  return (
    <div className="flex-1 px-4 md:px-8 py-10 md:py-16">
      <div className="max-w-[70ch] mx-auto">
        <h1 className="display text-5xl md:text-6xl mb-8">Privacy Policy</h1>
        
        <div className="space-y-5 text-lg leading-relaxed">
          <p>Terakhir diperbarui: 31 Desember 2026</p>
          
          <h2 className="font-extrabold text-2xl mt-10">1. Pengumpulan Data</h2>
          <p>
            Di Boothlev, privasi Anda adalah prioritas utama kami. Kamera, editor, hapus background, GIF, cetak, dan Album berjalan sepenuhnya di perangkat Anda. Tidak ada akun, dan kami tidak menerima foto Anda dalam bentuk yang bisa kami lihat.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">2. Kamera dan Foto</h2>
          <p>
            Boothlev meminta izin akses kamera murni untuk menampilkan pratinjau dan mengambil foto di peramban Anda. Foto-foto ini disimpan secara lokal menggunakan memori peramban Anda (IndexedDB), termasuk sesi terakhir di editor dan hasil akhir di halaman Album yang bisa Anda hapus kapan saja. Di perangkat bersama, orang lain yang memakai browser yang sama bisa melihatnya. Pada Mode Acara, foto semua tamu tersimpan di Album perangkat milik penyelenggara, dan penyelenggara bisa menghapus semuanya sekaligus. Foto hanya keluar dari perangkat kalau Anda sendiri yang mengirimnya, lewat &ldquo;Kirim ke HP&rdquo;, Foto Bareng, atau menu Bagikan.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">3. Fitur AI Background Removal</h2>
          <p>
            Fitur &ldquo;Hapus background&rdquo; dijalankan oleh model AI di browser Anda. Gambar yang Anda pilih tidak dikirim ke server mana pun. Pada pemakaian pertama, browser mengunduh model AI dari situs ini, lalu menyimpannya di perangkat. Supaya bisa dipakai tanpa internet, browser juga menyimpan salinan file situs ini. Salinan itu tidak berisi foto Anda.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">4. Fitur QR Code Sharing</h2>
          <p>
            Saat Anda menekan &ldquo;Kirim ke HP&rdquo;, foto atau GIF dienkripsi di browser Anda (AES-GCM 128-bit) sebelum dititipkan di server kami:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Kami tidak bisa membukanya:</strong> Kunci pembukanya hanya ada di QR, di bagian link yang tidak dikirim browser ke server.</li>
            <li><strong>Terhapus otomatis:</strong> File hanya disimpan di memori (RAM) server dan dihapus dalam waktu maksimal 24 jam, atau lebih cepat kalau memori penuh atau server dimulai ulang.</li>
            <li><strong>Jaga QR-nya:</strong> Siapa pun yang memindai atau menerima link tersebut bisa membuka foto Anda selama belum terhapus.</li>
            <li><strong>Alamat IP:</strong> Server memakai alamat IP untuk membatasi jumlah permintaan. Penyedia hosting bisa mencatat alamat IP di log server, seperti situs web pada umumnya.</li>
          </ul>

          <h2 className="font-extrabold text-2xl mt-10">5. Foto Bareng</h2>
          <p>
            Di Foto Bareng, kamera dan mikrofon Anda ditampilkan ke semua orang di ruang yang sama, dan setiap foto dikirim ke mereka:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Terenkripsi:</strong> Video dan suara mengalir langsung antarperangkat. Kalau jaringan memblokirnya, gambar dikirim lewat server kami dalam bentuk terenkripsi, tanpa suara. Foto dan nama juga dienkripsi. Kuncinya ada di link undangan, di bagian yang tidak dikirim ke server.</li>
            <li><strong>Alamat IP terlihat peserta lain:</strong> Karena sambungannya langsung, peserta lain secara teknis bisa mengetahui alamat IP Anda. Untuk membuat sambungan itu, browser juga menghubungi server STUN milik Cloudflare, yang menerima alamat IP Anda tetapi tidak menerima video atau foto.</li>
            <li><strong>Jaga link-nya:</strong> Siapa pun yang punya link bisa masuk selama ruang masih ada tempat. Masuklah hanya dengan orang yang Anda kenal.</li>
            <li><strong>Tidak disimpan:</strong> Server tidak menyimpan isi ruang, dan ruang hilang setelah semua orang keluar. Peserta lain bisa menyimpan foto Anda di perangkat mereka.</li>
          </ul>

          <h2 className="font-extrabold text-2xl mt-10">6. Analitik & Cookies</h2>
          <p>
            Boothlev tidak memasang analitik, pelacak, maupun cookies. Halaman ini juga diatur agar browser menolak koneksi ke alamat selain situs Boothlev dan servernya. Pengecualiannya hanya sambungan Foto Bareng yang dijelaskan di atas. Tautan sponsor membuka situs lain yang punya kebijakan privasinya sendiri.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">7. Hubungi Kami</h2>
          <p>
            Jika Anda memiliki pertanyaan tentang Kebijakan Privasi ini, silakan hubungi tim kami di PT Lembur Demi Waifu.
          </p>
        </div>
      </div>
    </div>
  );
}
