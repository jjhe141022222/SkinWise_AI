// Komparasi Head-to-Head 2 Produk Skincare
import { POPULAR_PRODUCTS } from './data/products.js';

export class ProductComparator {
  constructor(analyzer, profileManager) {
    this.analyzer = analyzer;
    this.profileManager = profileManager;
    this.products = POPULAR_PRODUCTS;
  }

  compare(prodA_IdOrData, prodB_IdOrData) {
    const profile = this.profileManager.getProfile();

    const dataA = typeof prodA_IdOrData === 'string' 
      ? this.products.find(p => p.id === prodA_IdOrData) 
      : prodA_IdOrData;

    const dataB = typeof prodB_IdOrData === 'string' 
      ? this.products.find(p => p.id === prodB_IdOrData) 
      : prodB_IdOrData;

    if (!dataA || !dataB) return null;

    const parsedA = this.analyzer.parseInciText(dataA.inciText);
    const parsedB = this.analyzer.parseInciText(dataB.inciText);

    const resultA = this.analyzer.calculateSkinCompatibility(parsedA, profile);
    const resultB = this.analyzer.calculateSkinCompatibility(parsedB, profile);

    // AI Head to Head Verdict
    let winner = "tie";
    let winnerReason = "";

    if (resultA.score > resultB.score + 5) {
      winner = "A";
      winnerReason = `"${dataA.name}" lebih unggul dengan skor kecocokan ${resultA.score}% berbanding ${resultB.score}%. Formulasi ini lebih ramah terhadap target utama kulit Anda tanpa membawa pemicu risiko iritasi.`;
    } else if (resultB.score > resultA.score + 5) {
      winner = "B";
      winnerReason = `"${dataB.name}" lebih unggul dengan skor kecocokan ${resultB.score}% berbanding ${resultA.score}%. Komposisi bahan aktifnya bekerja lebih presisi menenangkan kondisi kulit Anda saat ini.`;
    } else {
      winnerReason = `Kedua produk memiliki tingkat kompatibilitas seimbang (${resultA.score}% vs ${resultB.score}%). Pilihan terbaik bergantung pada preferensi tekstur dan rutinitas produk Anda.`;
    }

    return {
      productA: {
        info: dataA,
        analysis: resultA,
        ingredients: parsedA
      },
      productB: {
        info: dataB,
        analysis: resultB,
        ingredients: parsedB
      },
      winner,
      winnerReason
    };
  }
}
