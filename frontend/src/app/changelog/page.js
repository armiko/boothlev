import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function ChangelogPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto bg-white brutal-border brutal-shadow-lg p-8">
        <nav className="mb-8">
          <Link href="/" className="inline-flex items-center font-archivo text-xl hover:underline decoration-4">
            <ArrowLeft className="mr-2" />
            KEMBALI
          </Link>
        </nav>
        
        <h1 className="font-archivo text-4xl uppercase tracking-tighter mb-8 border-b-4 border-black pb-4">Changelog</h1>
        
        <div className="space-y-8">
          <section>
            <h2 className="font-archivo text-2xl uppercase mb-2">v2.0 - The Interactivity Update</h2>
            <p className="text-gray-500 font-bold mb-4">Agustus 2026</p>
            <ul className="list-disc list-inside space-y-2 font-medium">
              <li><strong>Musik 8-bit Global:</strong> BGM bergaya Mario yang santai kini menemani di seluruh halaman.</li>
              <li><strong>Filter Visual:</strong> Tambahan filter warna (B&W, Sepia, Brutal) untuk kustomisasi hasil foto.</li>
              <li><strong>QR Code Sharing:</strong> Dukungan berbagi file instan melalui pindaian QR Code (offline-first). Foto akan otomatis dihapus dalam 1 hari.</li>
              <li><strong>Suara Shutter:</strong> Efek suara jepretan kamera ditambahkan ke mode Photobooth.</li>
              <li><strong>Keamanan Lanjutan:</strong> Penambahan Autentikasi API Key (`x-api-key`) global, perlindungan Rate Limiting (anti spam), dan penggunaan `crypto.randomBytes(8)` untuk URL *share* yang aman dan mustahil ditebak.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-archivo text-2xl uppercase mb-2">v1.0 - Initial Beta</h2>
            <p className="text-gray-500 font-bold mb-4">Juli 2026</p>
            <ul className="list-disc list-inside space-y-2 font-medium">
              <li>Rilis perdana Boothlev.</li>
              <li>Dukungan pengambilan foto dengan WebRTC.</li>
              <li>Editor sederhana dengan dukungan Drag & Drop.</li>
              <li>Integrasi penghapusan latar belakang AI.</li>
              <li>Ekspor gambar beresolusi tinggi.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
