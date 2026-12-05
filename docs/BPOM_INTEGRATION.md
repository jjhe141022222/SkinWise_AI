# SkinWise AI — Official BPOM Source Discovery & Integration Architecture

**Investigation Date:** 2026-12-05  
**Sources Evaluated:** `https://cekbpom.pom.go.id/`, `https://satudata.pom.go.id/`, `https://www.pom.go.id/`

---

## 1. Official Source Discovery Findings

| Source | Type | Public API / Dataset Availability | Access Restrictions & Terms | Direct Record URL |
| :--- | :--- | :--- | :--- | :--- |
| **`cekbpom.pom.go.id`** | Interactive Web Portal & BPOM Mobile App | **No open public REST API.** Designed for interactive human web/mobile search. | Must not be aggressively scraped or bypassed. | Search portal `https://cekbpom.pom.go.id/` |
| **`satudata.pom.go.id`** | Official BPOM Open Data Portal | Lists **"APP - Master Produk"** (daily updated registered product master data) and API request workflows. | Requires registered portal account and formal API credential approval via Pusdatin BPOM (`satudata@pom.go.id`). | Depends on approved Satu Data API payload |
| **`pom.go.id`** | Institutional Portal | Policy, regulatory announcements, and portal links only. | Standard web portal. | N/A |

---

## 2. Integration Strategy & Honesty Policy

Because SkinWise AI does not yet hold approved `satudata.pom.go.id` API credentials on this machine:
1. **No Fake Nationwide Database:** We do not fabricate a simulated BPOM registry or treat barcode/catalog matches as BPOM verification.
2. **Provider Abstraction:**
   - `OfficialSatuDataProvider`: Strict HTTPS allowlist (`*.pom.go.id`), request timeout, exponential backoff, and circuit breaker; requires `BPOM_SATUDATA_API_URL` + `BPOM_SATUDATA_API_KEY`.
   - `DatasetSyncProvider`: Queries synchronized official snapshots (`bpom_source_snapshots`) when imported by an `ADMIN` via `/api/v1/admin/bpom/sync`, enforcing freshness thresholds (`SOURCE_DATA_STALE` if expired).
   - `OfficialFallbackProvider`: When live Satu Data credentials and valid snapshots are unavailable, returns `SOURCE_UNAVAILABLE` / `UNVERIFIED` with a direct link to `https://cekbpom.pom.go.id/` for manual verification.

---

## 3. Supported Product Categories & Registration Formats

| Code | Category | Typical NIE Prefix Patterns |
| :--- | :--- | :--- |
| `KO` | Kosmetika *(Priority)* | `NA`, `NB`, `NC`, `ND`, `NE` + 11 digits (e.g., `NA18200107871`) |
| `OB` | Obat | `DBL`, `DKL`, `GKL`, `DKI`, `DBI`, `GKI` + 12 digits |
| `OT` | Obat Tradisional | `TR`, `TI`, `TL` + 9 digits |
| `JA` | Jamu | `TR` + 9 digits |
| `HT` | Obat Herbal Terstandar | `HT` + 9 digits |
| `FF` | Fitofarmaka | `FF` + 9 digits |
| `SK` | Suplemen Kesehatan | `SD`, `SI`, `SL` + 9 digits |
| `PO` | Pangan Olahan | `MD`, `ML`, `P-IRT` + digits |
| `OK` | Obat Kuasi | `QD`, `QI`, `QL` + 9 digits |
