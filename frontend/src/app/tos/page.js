export default function TermsOfService() {
  return (
    <div className="flex-1 px-4 md:px-8 py-10 md:py-16">
      <div className="max-w-[70ch] mx-auto">
        <h1 className="display text-5xl md:text-6xl mb-8">Terms of Service</h1>
        
        <div className="space-y-5 text-lg leading-relaxed">
          <p>Terakhir diperbarui: 31 Desember 2026</p>
          
          <h2 className="font-extrabold text-2xl mt-10">1. Penerimaan Syarat</h2>
          <p>
            Dengan mengakses dan menggunakan layanan Boothlev, Anda setuju untuk terikat oleh Syarat dan Ketentuan (TOS) ini. Jika Anda tidak setuju dengan bagian mana pun dari syarat ini, Anda tidak diperkenankan menggunakan layanan kami.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">2. Penggunaan Layanan & Batasan</h2>
          <p>
            Boothlev menyediakan layanan photobooth virtual, fitur penghapusan latar belakang, dan berbagi file sementara. Anda setuju untuk:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Menggunakan layanan ini hanya untuk tujuan pribadi dan non-komersial yang sah.</li>
            <li>Tidak mengunggah konten yang melanggar hukum, berbau pornografi, atau melanggar hak cipta pihak ketiga.</li>
            <li>Tidak melakukan tindakan reverse engineering, memanipulasi API Key, atau melakukan serangan Denial of Service (DoS) terhadap server kami.</li>
          </ul>

          <h2 className="font-extrabold text-2xl mt-10">3. Hapus Background & Kirim ke HP</h2>
          <p>
            Hapus background berjalan di perangkat Anda. &ldquo;Kirim ke HP&rdquo; menitipkan file terenkripsi di server kami untuk sementara. Harap perhatikan bahwa:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Kami membatasi akses ke API kami secara otomatis (Rate Limiting maksimal 60 request per menit) untuk melindungi kualitas layanan. Permintaan yang melewati batas ini akan ditolak sementara.</li>
            <li>File yang Anda kirim melalui QR Code dihapus otomatis dalam waktu maksimal 24 jam tanpa opsi pemulihan. Kami tidak bisa melihat isinya, jadi Anda bertanggung jawab atas file yang Anda kirim.</li>
            <li>Di Foto Bareng, Anda bertanggung jawab atas siapa yang Anda undang. Jangan merekam atau menyebarkan foto peserta lain tanpa izin mereka.</li>
            <li>PT Lembur Demi Waifu berhak untuk mencabut akses API Key publik sewaktu-waktu jika ditemukan penyalahgunaan bandwidth atau komputasi server.</li>
          </ul>

          <h2 className="font-extrabold text-2xl mt-10">4. Penafian & Batasan Tanggung Jawab</h2>
          <p>
            Layanan Boothlev disediakan &ldquo;sebagaimana adanya&rdquo; (as is) dan &ldquo;sebagaimana tersedia&rdquo; (as available). PT Lembur Demi Waifu tidak bertanggung jawab atas hilangnya foto yang belum sempat Anda unduh, tidak berfungsinya kamera karena masalah izin browser, atau kerugian finansial akibat penggunaan layanan kami.
          </p>

          <h2 className="font-extrabold text-2xl mt-10">5. Perubahan Kebijakan</h2>
          <p>
            Kami berhak untuk mengubah, menambah, atau mengganti Ketentuan Layanan (TOS) ini kapan saja. Perubahan material akan diberitahukan melalui repositori GitHub resmi kami atau pada halaman web ini.
          </p>
        </div>
      </div>
    </div>
  );
}
