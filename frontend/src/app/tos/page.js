export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-bg-light pt-24 pb-12 px-5 md:px-10">
      <div className="max-w-3xl mx-auto bg-white brutal-border brutal-shadow-lg p-8 md:p-12">
        <h1 className="font-archivo text-4xl uppercase mb-8">Terms of Service</h1>
        
        <div className="space-y-6 font-medium text-gray-800 leading-relaxed">
          <p>Terakhir diperbarui: 28 Agustus 2026</p>
          
          <h2 className="font-archivo text-2xl uppercase mt-8">1. Penerimaan Syarat</h2>
          <p>
            Dengan mengakses dan menggunakan layanan Boothlev, Anda setuju untuk terikat oleh Syarat dan Ketentuan (TOS) ini. Jika Anda tidak setuju dengan bagian mana pun dari syarat ini, Anda tidak diperkenankan menggunakan layanan kami.
          </p>

          <h2 className="font-archivo text-2xl uppercase mt-8">2. Penggunaan Layanan & Batasan</h2>
          <p>
            Boothlev menyediakan layanan photobooth virtual, fitur penghapusan latar belakang, dan berbagi file sementara. Anda setuju untuk:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Menggunakan layanan ini hanya untuk tujuan pribadi dan non-komersial yang sah.</li>
            <li>Tidak mengunggah konten yang melanggar hukum, berbau pornografi, atau melanggar hak cipta pihak ketiga.</li>
            <li>Tidak melakukan tindakan reverse engineering, memanipulasi API Key, atau melakukan serangan Denial of Service (DoS) terhadap server kami.</li>
          </ul>

          <h2 className="font-archivo text-2xl uppercase mt-8">3. Fitur Cerdas & Backend API</h2>
          <p>
            Layanan kami menyertakan fitur pemrosesan AI (Background Removal) dan penyimpanan sementara (QR Code Sharing). Harap perhatikan bahwa:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Kami membatasi akses ke API kami secara otomatis (Rate Limiting maksimal 60 request per menit) untuk melindungi kualitas layanan. Upaya untuk melewati batasan ini akan mengakibatkan pemblokiran IP secara otomatis.</li>
            <li>File gambar yang Anda bagikan melalui QR Code akan otomatis dihapus dalam waktu 24 jam tanpa opsi pemulihan.</li>
            <li>PT Lembur Demi Waifu berhak untuk mencabut akses API Key publik sewaktu-waktu jika ditemukan penyalahgunaan bandwidth atau komputasi server.</li>
          </ul>

          <h2 className="font-archivo text-2xl uppercase mt-8">4. Penafian & Batasan Tanggung Jawab</h2>
          <p>
            Layanan Boothlev disediakan "sebagaimana adanya" (as is) dan "sebagaimana tersedia" (as available). PT Lembur Demi Waifu tidak bertanggung jawab atas hilangnya foto yang belum sempat Anda unduh, tidak berfungsinya kamera karena masalah izin browser, atau kerugian finansial akibat penggunaan layanan kami.
          </p>

          <h2 className="font-archivo text-2xl uppercase mt-8">5. Perubahan Kebijakan</h2>
          <p>
            Kami berhak untuk mengubah, menambah, atau mengganti Ketentuan Layanan (TOS) ini kapan saja. Perubahan material akan diberitahukan melalui repositori GitHub resmi kami atau pada halaman web ini.
          </p>
        </div>
      </div>
    </main>
  );
}
