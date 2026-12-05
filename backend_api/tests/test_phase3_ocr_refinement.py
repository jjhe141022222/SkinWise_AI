from app.services.ocr.confidence import InciNormalizerAndMatcher
from app.services.ocr.ocr_orchestrator import OcrOrchestrator
from app.services.ocr.text_detection import InciExtractor


NIVEA_SAMPLE_OCR = """NIVEA Intensive Moisture Body Lotion
200 ml
Komposisi:
Aqua, Alcohol Denat., C15-19 Alkane, Distarch Phosphate, Glycerin,
Dimethicone, Glyceryl Stearate Citrate, Isopropyl Palmitate, Carbomer,
Cetearyl Alcohol, Phenoxyethanol, Sodium Hydroxide,
Tocopheryl Acetate. Glyceryl Glucoside, Persea Gratissima Oil,
Vitis Vinifera Seed Oil, Parfum
BPOM RI NA18210101234
Diproduksi oleh PT Beiersdorf Indonesia, Jl. Raya Malang, Indonesia
Layanan Konsumen WhatsApp +62 812-3456-7890
www.nivea.co.id
Art. No. 80102
"""

EXPECTED_NIVEA_SEQUENCE = [
    "Aqua",
    "Alcohol Denat.",
    "C15-19 Alkane",
    "Distarch Phosphate",
    "Glycerin",
    "Dimethicone",
    "Glyceryl Stearate Citrate",
    "Isopropyl Palmitate",
    "Carbomer",
    "Cetearyl Alcohol",
    "Phenoxyethanol",
    "Sodium Hydroxide",
    "Tocopheryl Acetate",
    "Glyceryl Glucoside",
    "Persea Gratissima Oil",
    "Vitis Vinifera Seed Oil",
    "Parfum",
]


def test_nivea_sample_segmentation_sequence_and_non_inci_exclusion(db_session_factory):
    extractor = InciExtractor()
    parsed = extractor.extract(NIVEA_SAMPLE_OCR)

    assert parsed["detected_heading"] == "Komposisi"
    assert parsed["tokens"] == EXPECTED_NIVEA_SEQUENCE
    assert "Tocopheryl Acetate" in parsed["tokens"]
    assert "Glyceryl Glucoside" in parsed["tokens"]
    assert "Alcohol Denat." in parsed["tokens"]
    assert "C15-19 Alkane" in parsed["tokens"]
    assert "Glyceryl Stearate Citrate" in parsed["tokens"]
    assert "Vitis Vinifera Seed Oil" in parsed["tokens"]

    joined_tokens = " ".join(parsed["tokens"]).lower()
    for noise in ("bpom", "na18210101234", "whatsapp", "812-3456", "nivea.co.id", "80102", "200 ml", "beiersdorf"):
        assert noise not in joined_tokens

    assert len(parsed["ignored_sections"]) >= 1

    # Verify DB matching separates OCR confidence from matching confidence and never fabricates matches
    with db_session_factory() as db:
        orch = OcrOrchestrator()
        res = orch.process_raw_text(NIVEA_SAMPLE_OCR, db=db)
        assert res["raw_text"] == NIVEA_SAMPLE_OCR
        toks = res["tokens"]
        assert len(toks) == len(EXPECTED_NIVEA_SEQUENCE)

        by_orig = {t["original_ocr_text"]: t for t in toks}
        assert by_orig["Aqua"]["verification_status"] in ("EXACT_MATCH", "VERIFIED_SYNONYM")
        assert by_orig["Glycerin"]["verification_status"] == "EXACT_MATCH"
        assert by_orig["Phenoxyethanol"]["verification_status"] == "EXACT_MATCH"
        assert by_orig["Parfum"]["verification_status"] == "EXACT_MATCH"

        # Truly unseeded ingredient must remain UNKNOWN with matching_confidence == 0.0 (not false positives)
        unk = orch.process_raw_text("Komposisi: Aqua, UnknownBotanicalExtractXYZ", db=db)["tokens"][1]
        assert unk["verification_status"] == "UNKNOWN"
        assert unk["matching_confidence"] == 0.0
        assert unk["ocr_confidence"] == 1.0
        assert unk["needs_review"] is True


def test_empty_missing_and_multiple_headings_and_duplicates(db_session_factory):
    extractor = InciExtractor()

    # Empty input
    empty = extractor.extract("   \n  ")
    assert empty["tokens"] == []
    assert empty["detected_heading"] is None

    # Missing heading fallback (comma-separated list + trailing noise)
    inferred = extractor.extract("Aqua, 1,2-Hexanediol, Butyrospermum Parkii (Shea) Butter\nwww.example.com")
    assert inferred["detected_heading"] == "INFERRED_LIST (No Explicit Heading)"
    assert inferred["tokens"] == ["Aqua", "1,2-Hexanediol", "Butyrospermum Parkii (Shea) Butter"]

    # Multiple composition headings (bilingual EN + ID) must not duplicate the full list
    bilingual = extractor.extract(
        "Ingredients: Aqua, Glycerin, Niacinamide\nKomposisi: Aqua, Glycerin, Niacinamide"
    )
    assert bilingual["tokens"] == ["Aqua", "Glycerin", "Niacinamide"]

    # Duplicate ingredient within a single list is flagged by OcrOrchestrator
    with db_session_factory() as db:
        orch = OcrOrchestrator()
        res = orch.process_raw_text("Komposisi: Aqua, Glycerin, Aqua", db=db)
        assert [t["is_duplicate"] for t in res["tokens"]] == [False, False, True]

        # Suspicious merged token (if ever passed directly to matcher) is flagged for review
        matcher = InciNormalizerAndMatcher(db=db)
        merged_flag = matcher.match_token("Tocopheryl Acetate. Glyceryl Glucoside", 0.99, 1)
        assert merged_flag["needs_review"] is True
