// ==============================================================================
// SkinWise AI - Cosmetic Ingredient Analysis Assistant ("Tanya SkinWise AI")
// Karakter: Scientific, Trustworthy, Friendly, Intelligent
// ==============================================================================

import { INGREDIENT_DATABASE } from './data/ingredients.js';

export class SkinAIAssistant {
  constructor(profileManager) {
    this.profileManager = profileManager;
  }

  ask(question) {
    const q = (question || "").toLowerCase().trim();
    const profile = this.profileManager.getProfile();
    const skinTypeLabel = profile.skinType ? profile.skinType.toUpperCase() : "NORMAL";

    // 1. Konsentrasi vs Urutan Bahan (1% Rule)
    if (q.includes("konsentrasi") || q.includes("urutan") || q.includes("persentase") || q.includes("kadar")) {
      return {
        title: "Aturan Urutan INCI & Mitos Konsentrasi Skincare",
        content: `Halo! Dalam sains regulasi kosmetik (FDA & European Commission CosIng), terdapat prinsip penting mengenai penulisan daftar ingredients:

1. **Aturan Ambang Batas 1% (The 1% Rule):**
   - Bahan-bahan dengan konsentrasi **di atas 1%** wajib dicantumkan berurutan dari konsentrasi tertinggi ke terendah.
   - Bahan-bahan dengan konsentrasi **1% ke bawah** (termasuk pengawet seperti *Phenoxyethanol*, pewarna, dan ekstrak botani pekat) dapat dicantumkan dalam urutan acak setelah bahan berkadar > 1%.
2. **Jangan Mengira Konsentrasi dari Urutan Semata:**
   - Kita **tidak dapat menyimpulkan persentase pasti** suatu bahan hanya dari nomor urutnya. Sebagai contoh, bahan aktif seperti *Ceramide NP* atau *Peptida* sangat efektif dan aktif pada konsentrasi mikro 0.05% - 0.2%, sehingga wajar jika berada di paruh bawah daftar komposisi.
3. **Bahan Baku vs Produk Jadi:**
   - Efikasi produk akhir ditentukan oleh sinergi keseluruhan formulasi, sistem pembawa (*vehicle*), dan pH produk—bukan semata-mata persentase tinggi bahan tunggal.

*Sumber Referensi: FDA Cosmetics Labeling Guide (21 CFR 701.3) & EU Cosmetics Regulation (EC No 1223/2009).*`
      };
    }

    // 2. Ketidakpastian OCR
    if (q.includes("ocr") || q.includes("foto") || q.includes("salah baca") || q.includes("kamera")) {
      return {
        title: "Penjelasan Mengenai Ketidakpastian Pembacaan OCR",
        content: `Sistem pemindai foto SkinWise AI menggunakan algoritma pengenalan teks optik (OCR) cerdas, namun memiliki keterbatasan fisik:

- **Faktor Lekukan Kemasan:** Botol silinder atau tube yang melengkung dapat mendistorsi baris huruf.
- **Pencahayaan & Pantulan Foil:** Refleksi cahaya pada kemasan hologram/metalik dapat menyebabkan huruf terbaca keliru (misalnya huruf *I* terbaca *1* atau *l*).
- **Rekomendasi Klinis:** Kami selalu menyarankan pengguna untuk **memeriksa dan mengonfirmasi daftar tag INCI** di editor interaktif kami sebelum menekan tombol analisis formulasi.

*Tips:* Untuk hasil optimal, ratakan kemasan dan ambil foto dengan pencahayaan terang tanpa bayangan gelap.`
      };
    }

    // 3. Skin Barrier Rusak & Sensasi Perih
    if (q.includes("barrier") || q.includes("rusak") || q.includes("perih") || q.includes("mengelupas")) {
      return {
        title: "Mekanisme Pemulihan Skin Barrier Rusak (Stratum Corneum)",
        content: `Berdasarkan profil kulit Anda (**${skinTypeLabel}**), sensasi perih saat membilas air atau mengaplikasikan produk menandakan terjadinya penipisan lapisan tanduk terluar (*stratum corneum*) dan kebocoran matriks lipid antarseluler.

**Langkah Penanganan Ilmiah:**
1. **Pemberhentian Sementara Bahan Agresif:**
   - Hentikan seluruh eksfoliator kimiawi (*Glycolic Acid*, *Salicylic Acid*) dan retinoid murni selama 1-2 minggu.
2. **Rekonstruksi Semen Lipid Kulit:**
   - Gunakan kombinasi **Ceramide NP/AP/EOP**, **Squalane**, dan **Panthenol** (Pro-Vitamin B5). Formulasi ini meniru komposisi lipid fisiologis alami kulit untuk menutup celah mikro yang bocor dan menekan *Transepidermal Water Loss (TEWL)*.
3. **Pembersih Ramah Mantel Asam:**
   - Gunakan pembersih wajah ber-pH fisiologis (pH 5.0 - 5.5) bebas surfaktan keras SLS/SLES.

*Catatan Keamanan: Penjelasan ini bertujuan edukatif kosmetik. Apabila timbul nanah, bercak dermatitis meluas, atau infeksi sekunder, konsultasikan segera dengan dokter spesialis dermatologi.*`
      };
    }

    // 4. Perbedaan Bekas Jerawat PIE vs PIH
    if (q.includes("pie") || q.includes("pih") || q.includes("bekas jerawat") || q.includes("flek")) {
      return {
        title: "Dermatologi Klinis: Perbedaan Bekas Jerawat PIE vs PIH",
        content: `Sering terjadi kekeliruan dalam menangani noda pasca jerawat. Keduanya memiliki mekanisme biologis yang sama sekali berbeda:

| Karakteristik | PIE (Post-Inflammatory Erythema) | PIH (Post-Inflammatory Hyperpigmentation) |
|---|---|---|
| **Warna Noda** | Kemerahan, merah muda, atau keunguan | Cokelat tua, kehitaman, atau abu-abu |
| **Mekanisme** | Pelebaran dan kerusakan mikrovaskular kapiler darah akibat peradangan lesi jerawat | Kelebihan produksi pigmen melanin oleh melanosit sebagai respons inflamasi |
| **Bahan Aktif Pilihan** | **Centella Asiatica**, **Panthenol**, **Tranexamic Acid**, dan **Azelaic Acid** | **Alpha-Arbutin**, **Niacinamide**, **Ascorbic Acid (Vitamin C)**, dan **Glycolic Acid** |
| **Tes Sederhana** | Warna memudar sesaat saat ditekan dengan kaca bening (*blanching test*) | Warna tidak memudar saat ditekan |

*Kunci Keberhasilan:* Keduanya wajib dilindungi tabir surya (*Broad-Spectrum Sunscreen*) setiap hari agar radiasi UV tidak memperparah kemerahan maupun menstimulasi sintesis melanin.`
      };
    }

    // 5. Retinol & Aturan Skin Cycling
    if (q.includes("retinol") || q.includes("retinoid") || q.includes("cycling") || q.includes("layering")) {
      if (profile.pregnancySafeOnly) {
        return {
          title: "Peringatan Retinoid untuk Ibu Hamil / Menyusui",
          content: `⚠️ **Penting untuk Ibu Hamil & Menyusui:**
Retinol dan semua turunan Vitamin A topikal tidak direkomendasikan penggunaannya saat hamil berdasarkan prinsip kehati-hatian terhadap risiko teratogenik.

**Alternatif Teruji Klinis yang Aman:**
- **Bakuchiol (0.5% - 2%):** Bekerja merangsang jalur ekspresi gen sintesis kolagen serupa retinol tanpa iritasi reseptor asam retinoat dan aman untuk kehamilan (*British Journal of Dermatology 2019*).
- **Peptida Biomimetik:** Merawat kekencangan kulit tanpa efek samping hormonal.`
        };
      }

      return {
        title: "Panduan Pemakaian Retinol & Metode Skin Cycling",
        content: `Retinol adalah bahan standar emas anti-aging (*Archives of Dermatology 2007*), namun memerlukan periode adaptasi (*retinisasi*) agar tidak merusak pertahanan barrier:

1. **Metode Skin Cycling (Siklus 4 Malam):**
   - **Malam 1 (Eksfoliasi):** Asam lembut (AHA/BHA/PHA) untuk meluruhkan sel mati.
   - **Malam 2 (Retinoid):** Aplikasikan Retinol sebutir jagung.
   - **Malam 3 & 4 (Pemulihan Barrier):** Fokus pelembap kaya Ceramide, Panthenol, dan Squalane.
2. **Kombinasi Sinergis:**
   - **Retinol + Niacinamide:** Niacinamide terbukti membantu meningkatkan produksi ceramide sehingga menekan potensi iritasi Retinol.
3. **Kombinasi yang Dihindari di Malam yang Sama:**
   - Hindari melapiskan Retinol bersamaan dengan AHA konsentrasi tinggi atau Vitamin C murni asam (pH < 3.5) dalam waktu bersamaan untuk mencegah *over-exfoliation*.
4. **Wajib Tabir Surya:** Retinoid menstimulasi pergantian sel baru yang lebih sensitif terhadap sinar matahari.`
      };
    }

    // 6. Niacinamide & Vitamin C
    if (q.includes("niacinamide") && (q.includes("vitamin c") || q.includes("ascorbic"))) {
      return {
        title: "Fakta Ilmiah: Menggabungkan Niacinamide dan Vitamin C",
        content: `**Mitos Lama:** Ada klaim populer bahwa Niacinamide dan Vitamin C tidak boleh digabung karena membentuk kompleks *Niacinamide Ascorbate* yang menetralkan khasiat keduanya.

**Fakta Sains Dermatologi Modern:**
- Reaksi pembentukan kristal kompleks tersebut hanya terjadi pada **suhu ekstrem (> 120°C)** di laboratorium industri tertutup dalam waktu lama.
- Pada suhu ruangan dan kulit manusia, kombinasi **Niacinamide (Vitamin B3) + Vitamin C** justru merupakan **duo antioksidan dan pencerah yang sangat sinergis**:
  - Vitamin C menghambat sintesis pigmen melalui tirosinase.
  - Niacinamide menghambat transfer melanosom ke permukaan sel epidermis.
- *Tips Formulasi:* Jika Anda menggunakan *L-Ascorbic Acid* murni ber-pH sangat rendah (< 3.5), beri jeda waktu serap 5 menit sebelum mengoleskan Niacinamide, atau gunakan turunan stabil seperti *Ethyl Ascorbic Acid*.`
      };
    }

    // 7. Fallback Cerdas & Umum
    return {
      title: "Jawaban Konsultan Bahan Kosmetik SkinWise AI",
      content: `Terima kasih atas pertanyaan Anda seputar formulasi kosmetik. 

Untuk profil kulit Anda saat ini (**${skinTypeLabel}**), pertimbangan utama dalam memilih produk adalah:
1. **Perhatikan Sistem Pembawa (Vehicle):** Efikasi produk kosmetik tidak hanya ditentukan oleh bahan aktif tunggal, melainkan bagaimana bahan pelarut, pengemulsi, dan pelembap bekerja bersamaan.
2. **Uji Tempel (Patch Test):** Tidak ada produk kosmetik yang dijamin 100% cocok untuk semua orang karena variasi mikrobioma dan respon imun setiap individu berbeda.
3. **Konsultasikan Bahan INCI:** Anda dapat memindai atau menempelkan daftar bahan produk apa pun ke tab **Scan Skincare** untuk mendapatkan kalkulasi matriks kecocokan formulasi lengkap.

*Ada yang ingin Anda tanyakan lebih spesifik mengenai bahan tertentu seperti Ceramide, Niacinamide, atau Retinol?*`
    };
  }
}
