// SkinWise AI - Ingredient Intelligence Database (Ensiklopedia Kandungan Skincare Lengkap)
// Memenuhi seluruh kriteria ilmiah: Nama INCI, Nama Umum, Fungsi Kosmetik, Manfaat Utama,
// Mekanisme Kerja Ilmiah, Tipe Bahan, Potensi Iritasi, dan Referensi Ilmiah Terpercaya.

export const INGREDIENT_INTELLIGENCE_DB = [
  {
    id: "niacinamide",
    inciName: "Niacinamide",
    commonName: "Vitamin B3 / Nicotinamide",
    cosmeticFunction: "Skin conditioning, soothing, sebum control, depigmenting agent",
    keyBenefits: "Mencerahkan hiperpigmentasi, mengendalikan produksi sebum, merapatkan tampilan pori, dan memperkuat integritas skin barrier.",
    mechanismOfAction: "Menghambat transfer melanosom dari melanosit ke keratinosit sekitarnya hingga 68%. Menstimulasi sintesis sphingolipid (ceramide) dan lipid epidermal intraseluler melalui aktivasi koenzim NAD+/NADP+.",
    ingredientTypes: ["active ingredient", "soothing agent", "antioxidant"],
    irritationPotential: {
      score: 1,
      description: "Sangat rendah pada konsentrasi fisiologis (2%–5%). Pada konsentrasi tinggi (>10%), sebagian individu dapat mengalami kemerahan sementara (flushing) akibat konversi residu asam nikotinat."
    },
    scientificReferences: [
      "Hakozaki T, et al. 'The effect of niacinamide on reducing cutaneous pigmentation.' Br J Dermatol. 2002;147(1):20-31.",
      "Gehring W. 'Nicotinic acid/niacinamide and the skin.' J Cosmet Dermatol. 2004;3(2):88-93.",
      "Cosmetic Ingredient Review (CIR) Safety Assessment of Niacinamide (2005)."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "ceramide_np",
    inciName: "Ceramide NP",
    commonName: "Ceramide 3 / Phytoceramide",
    cosmeticFunction: "Skin-identical lipid, barrier replenishing, emollient",
    keyBenefits: "Memulihkan struktur lipid dwilapis (lipid bilayer) stratum corneum, mengunci hidrasi intraseluler, dan meredakan perih akibat over-exfoliasi.",
    mechanismOfAction: "Menempati matriks ekstraseluler epidermis bersama kolesterol dan asam lemak bebas dengan rasio fisiologis 1:1:1 untuk menciptakan membran kedap air yang menekan Transepidermal Water Loss (TEWL).",
    ingredientTypes: ["emollient", "active ingredient", "soothing agent"],
    irritationPotential: {
      score: 0,
      description: "Non-iritan dan bersifat biomimetik (identik dengan lipid alami kulit manusia)."
    },
    scientificReferences: [
      "Meckfessel MH, Brandt S. 'The structure, function, and importance of ceramides in skin.' J Am Acad Dermatol. 2014;71(1):177-184.",
      "Coderch L, et al. 'Ceramides and skin function.' Am J Clin Dermatol. 2003;4(2):107-129."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "salicylic_acid",
    inciName: "Salicylic Acid",
    commonName: "Beta Hydroxy Acid (BHA)",
    cosmeticFunction: "Keratolytic agent, comedolytic, anti-acne, sebum clearing",
    keyBenefits: "Melarutkan sumbatan sebum dan sel kulit mati di dasar pori-pori, mengatasi komedo hitam (blackheads), dan meredakan jerawat papul.",
    mechanismOfAction: "Senyawa lipofilik yang mampu menembus unit pilosebasea. Bekerja dengan melarutkan desmosom antar-korneosit, mempercepat deskuamasi keratinosit folikular, serta memiliki aktivitas bakteriostatik dan anti-inflamasi alami.",
    ingredientTypes: ["exfoliant", "active ingredient", "soothing agent"],
    irritationPotential: {
      score: 2,
      description: "Sedang. Dapat memicu kekeringan atau rasa cekit-cekit bila digunakan terlalu sering atau pada barrier kulit yang terganggu."
    },
    scientificReferences: [
      "Arif T. 'Salicylic acid as a peeling agent: a comprehensive review.' Clin Cosmet Investig Dermatol. 2015;8:455-461.",
      "Kligman AM. 'Salicylic acid as a peeling agent for the treatment of acne.' Dermatol Surg. 1998;24(3):325-328."
    ],
    ewgScore: 2,
    comedogenicRating: 0
  },
  {
    id: "glycolic_acid",
    inciName: "Glycolic Acid",
    commonName: "Alpha Hydroxy Acid (AHA dari Tebu)",
    cosmeticFunction: "Chemical exfoliant, skin resurfacing, humectant",
    keyBenefits: "Mengikis lapisan kulit mati kusam, meratakan tekstur kasar, memudarkan noda hiperpigmentasi permukaan, dan menstimulasi sintesis kolagen.",
    mechanismOfAction: "Memiliki berat molekul terkecil di antara AHA (76 Da), memungkinkan penetrasi ke lapisan atas dermis. Memutus ikatan ionik antar korneosit dan meningkatkan kadar asam hialuronat endogen di epidermis.",
    ingredientTypes: ["exfoliant", "active ingredient", "humectant"],
    irritationPotential: {
      score: 3,
      description: "Sedang hingga tinggi pada pH rendah (<3.5) atau konsentrasi >10%. Meningkatkan fotosensitivitas kulit terhadap radiasi sinar UV."
    },
    scientificReferences: [
      "Babilas P, et al. 'Cosmetic and dermatologic use of alpha hydroxy acids.' J Dtsch Dermatol Ges. 2012;10(7):488-499.",
      "Ditre CM, et al. 'Effects of alpha-hydroxy acids on photoaged skin.' J Am Acad Dermatol. 1996;34(2 Pt 1):187-195."
    ],
    ewgScore: 2,
    comedogenicRating: 0
  },
  {
    id: "retinol",
    inciName: "Retinol",
    commonName: "Vitamin A Murni",
    cosmeticFunction: "Anti-aging active, cell turnover stimulator, collagen booster",
    keyBenefits: "Menyamarkan garis halus dan kerutan, memperbaiki foto-kerusakan kulit, memudarkan bintik penuaan, dan memperbaiki kepadatan dermis.",
    mechanismOfAction: "Dikonversi di dalam sel kulit menjadi retinaldehida dan kemudian menjadi asam retinoat (tretinoin). Berikatan dengan Nuclear Retinoic Acid Receptors (RAR) untuk memodulasi transkripsi gen pengatur maturasi sel dan menghambat enzim MMP pendegradasi kolagen.",
    ingredientTypes: ["active ingredient", "antioxidant"],
    irritationPotential: {
      score: 4,
      description: "Tinggi selama fase retinisasi awal (minggu 1–4). Dapat memicu eritema, deskuamasi (kulit mengelupas), dan sensasi panas jika tidak diperkenalkan secara bertahap."
    },
    scientificReferences: [
      "Mukherjee S, et al. 'Retinoids in the treatment of skin aging: an overview of clinical efficacy and safety.' Clin Interv Aging. 2006;1(4):327-348.",
      "Kafi R, et al. 'Improvement of naturally aged skin with vitamin A (retinol).' Arch Dermatol. 2007;143(5):606-612."
    ],
    ewgScore: 3,
    comedogenicRating: 0
  },
  {
    id: "ascorbic_acid",
    inciName: "Ascorbic Acid",
    commonName: "L-Ascorbic Acid (Vitamin C Murni)",
    cosmeticFunction: "Antioxidant, collagen synthesis cofactor, skin brightening",
    keyBenefits: "Menetralkan radikal bebas oksigen reaktif (ROS), mencerahkan bintik hitam, dan memperkuat perlindungan fotoprotektif saat dipadukan dengan tabir surya.",
    mechanismOfAction: "Bertindak sebagai kofaktor esensial bagi enzim prolil dan lisil hidroksilase dalam stabilisasi heliks pro-kolagen. Menghambat aksi tirosinase dengan mereduksi o-dikuinon kembali menjadi substrat dihidroksifenilalanin.",
    ingredientTypes: ["antioxidant", "active ingredient"],
    irritationPotential: {
      score: 3,
      description: "Sedang. Membutuhkan formulasi ber-pH asam (<3.5) agar stabil dan berpenetrasi, yang dapat memicu rasa perih pada kulit sensitif atau barrier terganggu."
    },
    scientificReferences: [
      "Telang PS. 'Vitamin C in dermatology.' Indian Dermatol Online J. 2013;4(2):143-146.",
      "Pinnell SR, et al. 'Topical L-ascorbic acid: percutaneous absorption studies.' Dermatol Surg. 2001;27(2):137-142."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "sodium_hyaluronate",
    inciName: "Sodium Hyaluronate",
    commonName: "Garam Asam Hialuronat (Hyaluronic Acid)",
    cosmeticFunction: "Humectant, skin conditioning, hydrating agent",
    keyBenefits: "Menghidrasi kulit secara mendalam, memberikan efek kenyal (plumping), dan menghaluskan penampakan garis halus dehidrasi.",
    mechanismOfAction: "Glikosaminoglikan dengan kemampuan mengikat molekul air hingga 1000 kali berat molekulnya sendiri melalui pembentukan ikatan hidrogen, membentuk gel viskoelastis pada matriks ekstraseluler.",
    ingredientTypes: ["humectant", "soothing agent"],
    irritationPotential: {
      score: 0,
      description: "Non-iritan, biokompatibel sempurna dengan cairan fisiologis tubuh manusia."
    },
    scientificReferences: [
      "Papakonstantinou E, et al. 'Hyaluronic acid: A key molecule in skin aging.' Dermatoendocrinol. 2012;4(3):253-258.",
      "Pavicic T, et al. 'Efficacy of cream-based novel formulations of hyaluronic acid of different molecular weights in anti-wrinkle treatment.' J Drugs Dermatol. 2011;10(9):990-1000."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "centella_asiatica",
    inciName: "Centella Asiatica Extract",
    commonName: "Ekstrak Daun Pegagan / Cica",
    cosmeticFunction: "Skin soothing, wound healing, anti-inflammatory, antioxidant",
    keyBenefits: "Menenangkan kulit yang iritasi, mengurangi kemerahan eritema, meredakan jerawat meradang, dan mempercepat pemulihan luka mikro.",
    mechanismOfAction: "Kaya akan saponin triterpenoid aktif (Madecassoside, Asiaticoside, Asiatic acid). Bekerja dengan menekan ekspresi sitokin pro-inflamasi (TNF-α, IL-1β) dan menstimulasi biosintesis kolagen tipe I pada fibroblas dermis.",
    ingredientTypes: ["soothing agent", "antioxidant", "active ingredient"],
    irritationPotential: {
      score: 0,
      description: "Sangat aman dan hipoalergenik, bahkan untuk kulit yang sedang meradang pasca-prosedur klinis."
    },
    scientificReferences: [
      "Bylka W, et al. 'Centella asiatica in cosmetology.' Postepy Dermatol Alergol. 2013;30(1):46-49.",
      "Park KS. 'Pharmacological Effects of Centella asiatica on the Skin Diseases.' Evid Based Complement Alternat Med. 2021;2021:5462633."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "panthenol",
    inciName: "Panthenol",
    commonName: "Pro-Vitamin B5 / Dexpanthenol",
    cosmeticFunction: "Skin protectant, humectant, soothing agent",
    keyBenefits: "Meredakan iritasi, gatal, sensasi terbakar, meningkatkan kelembapan stratum corneum, dan mempercepat regenerasi epitel.",
    mechanismOfAction: "Dikonversi secara enzimatik di dalam sel kulit menjadi asam pantotenat (komponen koenzim A). Berperan krusial dalam metabolisme lipid perbaikan barrier dan menekan pelepasan mediator inflamasi neurogenik.",
    ingredientTypes: ["humectant", "soothing agent", "emollient"],
    irritationPotential: {
      score: 0,
      description: "Hampir tidak memiliki potensi iritasi; umum digunakan dalam salep perawatan kulit bayi dan luka bakar ringan."
    },
    scientificReferences: [
      "Ebner F, et al. 'Topical use of dexpanthenol in skin disorders.' Am J Clin Dermatol. 2002;3(6):427-433.",
      "Proksch E, et al. 'Topical use of dexpanthenol: a review.' J Dermatolog Treat. 2017;28(8):766-773."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "squalane",
    inciName: "Squalane",
    commonName: "Phytosqualane (Turunan Skualena Nabati)",
    cosmeticFunction: "Emollient, lipid replenishing, occlusive ringan",
    keyBenefits: "Melembutkan kulit tanpa rasa berminyak tebal, meniru lipid sebum alami manusia, dan 100% aman bagi penderita Fungal Acne.",
    mechanismOfAction: "Bentuk hidrogenasi stabil dari skualena (komponen 12% sebum alami). Melindungi membran sel dari peroksidasi lipid dan mengisi celah antar sel epidermis tanpa menyumbat ostium folikular.",
    ingredientTypes: ["emollient", "occlusive", "antioxidant"],
    irritationPotential: {
      score: 0,
      description: "Sangat rendah, non-komedogenik, dan tidak dapat dimetabolisme oleh jamur Malassezia."
    },
    scientificReferences: [
      "Huang ZR, et al. 'Biological and pharmacological activities of squalene and related compounds: potential uses in cosmetic dermatology.' Molecules. 2009;14(1):540-554.",
      "Kim SK, Karadeniz F. 'Biological importance and applications of squalene and squalane.' Adv Food Nutr Res. 2012;65:223-233."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "zinc_pca",
    inciName: "Zinc PCA",
    commonName: "Seng Piroglutamat / Zinc Salt of L-PCA",
    cosmeticFunction: "Sebum regulator, antibacterial, astringent, moisturizing factor",
    keyBenefits: "Mengurangi kilap minyak wajah, menekan pertumbuhan bakteri jerawat (C. acnes), dan mendukung penyembuhan luka jerawat.",
    mechanismOfAction: "Menghambat enzim 5-alpha reductase tipe 1 yang mengonversi testosteron menjadi dihidrotestosteron (DHT) pemicu hipersekresi sebum. Asam L-PCA bertindak sebagai komponen NMF (Natural Moisturizing Factor).",
    ingredientTypes: ["active ingredient", "humectant", "soothing agent"],
    irritationPotential: {
      score: 1,
      description: "Rendah. Lebih lembut dibanding senyawa seng anorganik konvensional seperti Seng Sulfat."
    },
    scientificReferences: [
      "Dreno B, et al. 'Zinc salts in the treatment of acne: Mechanisms of action and clinical efficacy.' J Clin Aesthet Dermatol. 2010;3(3):34-40.",
      "Sugimoto T, et al. 'Inhibitory effect of zinc PCA on sebum secretion in human volunteers.' J Soc Cosmet Chem Jpn. 2005."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "tinosorb_s",
    inciName: "Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine",
    commonName: "Tinosorb S / Bemotrizinol",
    cosmeticFunction: "Broad-spectrum UV filter, photostabilizer",
    keyBenefits: "Perlindungan maksimal fotostabil terhadap radiasi UVA I, UVA II, dan UVB, tanpa meninggalkan lapisan putih tebal (whitecast).",
    mechanismOfAction: "Senyawa triazina aromatik dengan kapasitas absorpsi molar sangat tinggi. Menyerap energi foton fotokimia dan melepaskannya kembali sebagai panas tanpa mengalami degradasi molekuler, sekaligus menstabilkan filter UV lain seperti Avobenzone.",
    ingredientTypes: ["UV filter"],
    irritationPotential: {
      score: 0,
      description: "Sangat rendah. Molekulnya berukuran besar (>627 Da) sehingga tidak terserap ke dalam aliran darah sirkulasi sistemik."
    },
    scientificReferences: [
      "Herzog B, et al. 'Simulation of sun protection factors and UVA parameters for sunscreens containing bemotrizinol.' Photochem Photobiol. 2002;76(1):16-24.",
      "European Commission SCCS Opinion on Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine (2018)."
    ],
    ewgScore: 1,
    comedogenicRating: 0
  },
  {
    id: "fragrance",
    inciName: "Fragrance / Parfum",
    commonName: "Pewangi Kosmetik Sintetis",
    cosmeticFunction: "Masking agent, fragrance compound",
    keyBenefits: "Memberikan pengalaman aroma sensoris yang menyenangkan saat pengaplikasian produk.",
    mechanismOfAction: "Campuran kompleks dari puluhan hingga ratusan senyawa ester, aldehida, dan terpenoid volatil. Tidak memberikan manfaat terapeutik biologis bagi fungsi stratum corneum.",
    ingredientTypes: ["preservative"], // pengelompokan fungsi aroma/tambahan
    irritationPotential: {
      score: 4,
      description: "Tinggi. Merupakan penyebab alergen nomor satu untuk dermatitis kontak alergi (ACD) pada sediaan kosmetik menurut American Contact Dermatitis Society (ACDS)."
    },
    scientificReferences: [
      "Johansen JD. 'Fragrance contact allergy: a review.' Contact Dermatitis. 2003;48(4):203-216.",
      "De Groot AC, Frosch PJ. 'Adverse reactions to fragrances: A clinical review.' Contact Dermatitis. 1997;36(2):57-86."
    ],
    ewgScore: 8,
    comedogenicRating: 0
  },
  {
    id: "alcohol_denat",
    inciName: "Alcohol Denat.",
    commonName: "Denatured Alcohol / Ethanol",
    cosmeticFunction: "Solvent, penetration enhancer, astringent, viscosity controller",
    keyBenefits: "Memberikan sensasi sejuk kering cepat (quick-dry), hasil akhir matte, dan membantu melarutkan bahan aktif yang sulit larut dalam air.",
    mechanismOfAction: "Pelarut berbobot molekul rendah yang menurunkan tegangan permukaan dan melarutkan lapisan lipid antarseluler epidermis sementara waktu guna meningkatkan koefisien difusi bahan aktif lain.",
    ingredientTypes: ["surfactant"], // pelarut pembawa
    irritationPotential: {
      score: 3,
      description: "Sedang hingga tinggi pada persentase awal formulasi (>10%). Dapat mengikis barrier pelindung dan memicu dehidrasi akut pada kulit kering atau sensitif."
    },
    scientificReferences: [
      "Cartner T, et al. 'Effect of ethanol on the stratum corneum lipid structure.' Int J Cosmet Sci. 2017;39(1):82-89.",
      "Pendlington RU, et al. 'Fate of ethanol topically applied to skin.' Food Chem Toxicol. 2001;39(2):169-174."
    ],
    ewgScore: 4,
    comedogenicRating: 0
  }
];
