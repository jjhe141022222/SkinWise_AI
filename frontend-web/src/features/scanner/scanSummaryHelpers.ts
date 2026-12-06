import type { AppLanguage } from '@/i18n/translations';
import type { ProductRecord, RoutineStep, SkinProfile } from '@/types';

export type ScanVerdictLevel =
  | 'suitable'
  | 'caution'
  | 'not_recommended'
  | 'insufficient';

export interface FriendlyIngredientCard {
  inciName: string;
  simpleRole: string;
  benefit: string;
  precaution: string;
  technicalNote: string;
  identified: boolean;
  hasRiskFlag?: boolean;
}

export interface FriendlyScanSummary {
  verdict: ScanVerdictLevel;
  verdictLabel: string;
  verdictReason: string;
  lumiMessage: string;
  purposes: string[];
  keyIngredients: FriendlyIngredientCard[];
  profileBenefits: Array<{ label: string; detail: string }>;
  watchOuts: string[];
  riskIngredients: Array<{ name: string; reason: string }>;
  identifiedCount: number;
  unidentifiedCount: number;
  usageSteps: string[];
}

interface KnownInciKnowledge {
  match: RegExp;
  roleId: string;
  roleEn: string;
  benefitId: string;
  benefitEn: string;
  cautionId: string;
  cautionEn: string;
  techNote: string;
  irritantRisk?: boolean;
  needsSunscreen?: boolean;
}

const KNOWN_INCI_GUIDES: KnownInciKnowledge[] = [
  {
    match: /niacinamide/i,
    roleId: 'Penyeimbang minyak & pendukung barrier',
    roleEn: 'Oil balancer & barrier supporter',
    benefitId: 'Membantu meratakan warna kulit dan menjaga kelembapan.',
    benefitEn: 'Helps support even skin tone and moisture barrier.',
    cautionId: 'Umumnya lembut; konsentrasi tinggi (>10%) dapat terasa perih di kulit sensitif.',
    cautionEn: 'Generally gentle; high concentrations (>10%) may tingle on sensitive skin.',
    techNote: 'Vitamin B3; supports ceramide synthesis and sebum regulation at 2–5%.',
  },
  {
    match: /glycerin|hyaluronic|sodium hyaluronate/i,
    roleId: 'Penarik kelembapan (Humectant)',
    roleEn: 'Moisture-binding humectant',
    benefitId: 'Membantu menjaga kulit tetap lembap, kenyal, dan nyaman.',
    benefitEn: 'Helps keep skin hydrated, supple, and comfortable.',
    cautionId: 'Sangat jarang mengiritasi; cocok untuk hampir semua jenis kulit.',
    cautionEn: 'Rarely irritating; suitable for most skin types.',
    techNote: 'Hygroscopic humectant drawing water into the stratum corneum.',
  },
  {
    match: /ceramide|cholesterol|phytosphingosine|squalane/i,
    roleId: 'Penguat lapisan pelindung kulit',
    roleEn: 'Skin barrier lipid replenisher',
    benefitId: 'Membantu menenangkan kulit kering dan memperkuat skin barrier.',
    benefitEn: 'Helps soothe dryness and reinforce the skin barrier.',
    cautionId: 'Lembut dan umumnya aman untuk kulit sensitif.',
    cautionEn: 'Gentle and generally well tolerated by sensitive skin.',
    techNote: 'Biomimetic lipid that restores intercellular stratum corneum mortar.',
  },
  {
    match: /panthenol|centella|madecassoside|allantoin/i,
    roleId: 'Penenang kulit (Soothing)',
    roleEn: 'Calming & soothing agent',
    benefitId: 'Membantu meredakan kemerahan ringan dan rasa tidak nyaman.',
    benefitEn: 'Helps calm mild redness and skin discomfort.',
    cautionId: 'Umumnya aman untuk pemakaian harian.',
    cautionEn: 'Generally well tolerated for daily use.',
    techNote: 'Soothing humectant/botanical active supporting barrier recovery.',
  },
  {
    match: /salicylic|bha|glycolic|lactic|mandelic|aha|pha/i,
    roleId: 'Eksfoliator pengangkat sel kulit mati',
    roleEn: 'Chemical exfoliant',
    benefitId: 'Membantu membersihkan pori-pori dan menghaluskan tekstur kulit.',
    benefitEn: 'Helps unclog pores and smooth rough texture.',
    cautionId: 'Dapat menyebabkan perih atau kering jika dipakai terlalu sering atau digabung retinoid.',
    cautionEn: 'May cause dryness or stinging if overused or layered with retinoids.',
    techNote: 'Hydroxy acid exfoliant (pH-dependent activity); start 2–3x weekly.',
    irritantRisk: true,
    needsSunscreen: true,
  },
  {
    match: /retinol|retinal|retinoid/i,
    roleId: 'Bahan aktif pembaruan kulit',
    roleEn: 'Skin-renewal active',
    benefitId: 'Membantu merawat tekstur, garis halus, dan noda bekas jerawat.',
    benefitEn: 'Helps refine texture, fine lines, and post-blemish marks.',
    cautionId: 'Gunakan hanya malam hari secara bertahap dan wajib pakai sunscreen di pagi hari.',
    cautionEn: 'Use at night gradually and pair with daily morning sunscreen.',
    techNote: 'Vitamin A derivative; start low frequency to minimize retinization.',
    irritantRisk: true,
    needsSunscreen: true,
  },
  {
    match: /fragrance|parfum|limonene|linalool|alcohol denat/i,
    roleId: 'Pewangi atau pelarut ringan',
    roleEn: 'Fragrance or fast-drying solvent',
    benefitId: 'Memberikan aroma atau tekstur ringan yang cepat meresap.',
    benefitEn: 'Provides scent or lightweight quick-dry texture.',
    cautionId: 'Bisa memicu sensitivitas pada sebagian pemilik kulit sangat sensitif.',
    cautionEn: 'May trigger sensitivity in some very reactive or sensitive skin.',
    techNote: 'Potential contact sensitizer/solvent; monitor tolerance if reactive.',
    irritantRisk: true,
  },
  {
    match: /aqua|water/i,
    roleId: 'Pelarut dasar formula',
    roleEn: 'Primary formula base',
    benefitId: 'Membantu melarutkan dan meratakan bahan aktif di kulit.',
    benefitEn: 'Helps dissolve and evenly distribute active ingredients.',
    cautionId: 'Aman dan umum di hampir semua produk skincare.',
    cautionEn: 'Safe standard base in most skincare formulas.',
    techNote: 'Aqueous carrier solvent.',
  },
];

export function buildFriendlyScanSummary(
  product: ProductRecord,
  profile: SkinProfile,
  routines: RoutineStep[],
  lang: AppLanguage,
): FriendlyScanSummary {
  const isId = lang === 'id';
  const inci = product.inciList.filter((s) => s.trim().length > 0);

  if (inci.length === 0) {
    return {
      verdict: 'insufficient',
      verdictLabel: isId ? 'Informasi Belum Cukup' : 'Insufficient Information',
      verdictReason: isId
        ? 'Daftar bahan (INCI) belum tersedia lengkap untuk menilai kecocokan produk ini.'
        : 'The ingredient list (INCI) is incomplete, so a suitability verdict cannot be made yet.',
      lumiMessage: isId
        ? 'Yuk, lengkapi daftar bahan dari kemasan dulu supaya aku bisa menilai kecocokannya dengan kulitmu!'
        : "Let's add the ingredient list from the packaging first so I can check how it fits your skin!",
      purposes: [
        isId
          ? `Kategori tercatat sebagai ${product.category}, namun rincian bahan belum terbaca.`
          : `Categorized as ${product.category}, but ingredient details are not yet available.`,
      ],
      keyIngredients: [],
      profileBenefits: [
        {
          label: isId ? 'Manfaat dapat bervariasi' : 'Benefits may vary',
          detail: isId
            ? 'Tambahkan atau koreksi daftar bahan untuk melihat kecocokan dengan Skin Profile.'
            : 'Add or confirm the ingredient list to see benefits matched to your Skin Profile.',
        },
      ],
      watchOuts: [
        isId
          ? 'Hindari menyimpulkan kecocokan produk sebelum daftar bahan terverifikasi.'
          : 'Avoid assuming suitability before the packaging ingredient list is verified.',
      ],
      riskIngredients: [],
      identifiedCount: 0,
      unidentifiedCount: 0,
      usageSteps: [
        isId
          ? 'Ikuti petunjuk pemakaian yang tertera langsung pada kemasan produk.'
          : 'Follow the usage directions printed directly on the product packaging.',
      ],
    };
  }

  const matchedCards: FriendlyIngredientCard[] = [];
  const riskIngredients: Array<{ name: string; reason: string }> = [];
  let identifiedCount = 0;
  let unidentifiedCount = 0;
  let hasIrritantRisk = false;
  let needsSunscreen = product.category === 'Sunscreen';
  let hasHydrator = false;
  let hasSoothing = false;
  let hasOilControl = false;

  for (const rawName of inci) {
    const known = KNOWN_INCI_GUIDES.find((g) => g.match.test(rawName));
    if (known) {
      identifiedCount += 1;
      if (known.irritantRisk) {
        hasIrritantRisk = true;
        riskIngredients.push({
          name: rawName,
          reason: isId ? known.cautionId : known.cautionEn,
        });
      }
      if (known.needsSunscreen) needsSunscreen = true;
      if (/glycerin|hyaluronic|ceramide|squalane/i.test(rawName)) hasHydrator = true;
      if (/panthenol|centella|madecassoside|allantoin/i.test(rawName)) hasSoothing = true;
      if (/niacinamide|salicylic|bha/i.test(rawName)) hasOilControl = true;
      if (matchedCards.length < 8) {
        matchedCards.push({
          inciName: rawName,
          simpleRole: isId ? known.roleId : known.roleEn,
          benefit: isId ? known.benefitId : known.benefitEn,
          precaution: isId ? known.cautionId : known.cautionEn,
          technicalNote: known.techNote,
          identified: true,
          hasRiskFlag: Boolean(known.irritantRisk),
        });
      }
    } else {
      unidentifiedCount += 1;
      if (matchedCards.length < 6) {
        matchedCards.push({
          inciName: rawName,
          simpleRole: isId ? 'Belum tersedia di kamus lokal' : 'Not yet in local reference',
          benefit: isId
            ? 'Tercatat pada kemasan; informasi fungsi terperinci dapat diperiksa di Eksplorasi Bahan.'
            : 'Listed on packaging; detailed function can be checked in Ingredient Explorer.',
          precaution: isId
            ? 'Belum ada catatan risiko khusus di kamus lokal; lakukan patch test bila kulit sensitif.'
            : 'No specific local risk note yet; patch test if your skin is sensitive.',
          technicalNote: 'Listed packaging ingredient; consult Ingredient Explorer for full monograph.',
          identified: false,
        });
      }
    }
  }

  // Routine overlap check
  const hasRoutineRetinoidOrAcid = routines.some((r) =>
    r.keyActives.some((a) => /retinol|acid|bha|aha/i.test(a)),
  );
  const isSensitive = profile.sensitivityLevel === 'High' || profile.sensitivityLevel === 'Moderate';

  let verdict: ScanVerdictLevel = 'suitable';
  if (hasIrritantRisk && profile.sensitivityLevel === 'High' && /alcohol denat|fragrance/i.test(inci.join(' '))) {
    verdict = 'not_recommended';
  } else if (hasIrritantRisk && (isSensitive || hasRoutineRetinoidOrAcid)) {
    verdict = 'caution';
  }

  const verdictLabel =
    verdict === 'suitable'
      ? isId
        ? 'Cocok'
        : 'Suitable'
      : verdict === 'caution'
        ? isId
          ? 'Cocok dengan Catatan'
          : 'Suitable with Caution'
        : isId
          ? 'Kurang Disarankan'
          : 'Not Recommended';

  const verdictReason =
    verdict === 'suitable'
      ? isId
        ? `Formula ini terlihat seimbang untuk profil kulit ${profile.skinType} tanpa tanda iritan kuat.`
        : `This formula looks well balanced for your ${profile.skinType} skin profile without strong irritation flags.`
      : verdict === 'caution'
        ? isId
          ? 'Produk mengandung bahan aktif/pewangi yang perlu dipakai bertahap atau dipantau pada kulit sensitif.'
          : 'Contains active exfoliants, retinoids, or fragrance that warrant gradual use or monitoring.'
        : isId
          ? 'Memiliki beberapa pemicu sensitivitas potensial bagi profil kulit dengan sensitivitas tinggi.'
          : 'Contains multiple potential sensitivity triggers relative to your high-sensitivity skin profile.';

  const lumiMessage =
    verdict === 'suitable'
      ? isId
        ? 'Produk ini punya kandungan yang membantu menjaga kondisi dan kenyamanan kulitmu! ✨'
        : 'This product has ingredients that help support your skin comfort and daily needs! ✨'
      : verdict === 'caution'
        ? isId
          ? 'Ada satu hal yang perlu kamu perhatikan sebelum menggunakannya bersama rutinitasmu.'
          : 'There is one helpful precaution to keep in mind before layering this into your routine.'
        : isId
          ? 'Yuk, cek catatan bahannya — mungkin opsi yang lebih lembut lebih nyaman untuk kulitmu.'
          : "Let's review the ingredient notes — a gentler fragrance-free option may feel more comfortable.";

  const purposes: string[] = [];
  if (hasHydrator) {
    purposes.push(
      isId
        ? 'Membantu melembapkan dan menjaga kekenyalan kulit kering.'
        : 'Helps moisturize dry skin and maintain hydration.',
    );
  }
  if (hasSoothing) {
    purposes.push(
      isId
        ? 'Membantu menenangkan kulit dan mendukung skin barrier.'
        : 'Helps soothe skin and support the skin barrier.',
    );
  }
  if (hasOilControl) {
    purposes.push(
      isId
        ? 'Membantu mengontrol minyak berlebih dan merawat tampilan pori.'
        : 'Helps balance excess oil and keep pores clear.',
    );
  }
  if (purposes.length === 0) {
    purposes.push(
      isId
        ? `Dirancang sebagai langkah ${product.category} untuk perawatan kulit sehari-hari.`
        : `Formulated as a daily ${product.category.toLowerCase()} step for routine care.`,
    );
  }

  const profileBenefits: Array<{ label: string; detail: string }> = [
    {
      label: isId ? 'Sesuai kebutuhan kulitmu' : 'Good for your skin needs',
      detail: isId
        ? `Mendukung profil ${profile.skinType} (${profile.concerns.slice(0, 2).join(', ') || 'perawatan harian'}).`
        : `Supports ${profile.skinType} skin (${profile.concerns.slice(0, 2).join(', ') || 'daily maintenance'}).`,
    },
    {
      label: isId ? 'Berpotensi membantu keluhanmu' : 'May help with your concerns',
      detail: purposes[0],
    },
    {
      label: isId ? 'Hasil dapat bervariasi' : 'Benefits may vary',
      detail: isId
        ? 'Respons kulit tiap orang berbeda; pantau kondisi kulit selama 1–2 minggu pemakaian.'
        : 'Individual skin response varies; observe tolerance over 1–2 weeks of use.',
    },
  ];

  const watchOuts: string[] = [];
  if (hasIrritantRisk) {
    watchOuts.push(
      isId
        ? 'Mengandung bahan aktif kuat atau pewangi yang pada sebagian orang dapat memicu rasa perih ringan — bukan berarti berbahaya bagi semua orang.'
        : 'Contains stronger actives or fragrance that may irritate some users — this does not mean it is harmful for everyone.',
    );
  }
  if (hasRoutineRetinoidOrAcid && hasIrritantRisk) {
    watchOuts.push(
      isId
        ? 'Rutinitasmu sudah memiliki produk eksfoliasi/retinoid; hindari menumpuknya di waktu yang sama.'
        : 'Your existing routine already includes exfoliants or retinoids; avoid layering them in the same session.',
    );
  }
  if (watchOuts.length === 0) {
    watchOuts.push(
      isId
        ? 'Tetap lakukan uji tempel (patch test) di area kecil sebelum pemakaian menyeluruh.'
        : 'Perform a quick patch test on a small area before full-face application.',
    );
  }

  const usageSteps: string[] = [];
  if (product.category === 'Sunscreen') {
    usageSteps.push(
      isId
        ? 'Gunakan setiap pagi sebagai langkah terakhir skincare, 15 menit sebelum beraktivitas di luar.'
        : 'Apply every morning as the final skincare step, 15 minutes before sun exposure.',
    );
  } else if (/retinol|retinal/i.test(inci.join(' '))) {
    usageSteps.push(
      isId
        ? 'Gunakan hanya pada malam hari (2–3x seminggu di awal), diikuti pelembap dan wajib sunscreen di pagi hari.'
        : 'Use at night only (start 2–3x weekly), follow with moisturizer, and wear sunscreen every morning.',
    );
  } else {
    usageSteps.push(
      isId
        ? `Gunakan sesuai urutan langkah ${product.category} (dari tekstur paling cair ke paling kental).`
        : `Apply at your ${product.category.toLowerCase()} step, layering from thinnest to thickest texture.`,
    );
    if (needsSunscreen) {
      usageSteps.push(
        isId
          ? 'Wajib gunakan sunscreen SPF di pagi hari karena mengandung bahan aktif eksfoliasi.'
          : 'Pair with daily morning SPF because this formula includes exfoliating actives.',
      );
    }
  }

  return {
    verdict,
    verdictLabel,
    verdictReason,
    lumiMessage,
    purposes,
    keyIngredients: matchedCards,
    profileBenefits,
    watchOuts,
    riskIngredients,
    identifiedCount,
    unidentifiedCount,
    usageSteps,
  };
}
