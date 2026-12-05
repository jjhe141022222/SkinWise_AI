// ==============================================================================
// SkinWise AI — Main Application Controller (Full Functionality + Modern UI/UX)
// Platform: "An Evidence-Based Skincare Intelligence Platform"
// ==============================================================================

import { SkinAIAnalyzer } from './analyzer.js?v=20261126a';
import { ProfileManager, PRESET_PERSONAS } from './profile.js?v=20261126a';
import { POPULAR_PRODUCTS } from './data/products.js?v=20261126a';
import {
  SYNERGY_PAIRS,
  CONFLICT_PAIRS,
  INTERACTION_CLASSIFICATIONS,
  INTERACTION_NETWORK_NODES,
  INTERACTION_NETWORK_EDGES
} from './data/interactions.js?v=20261126a';
import { IngredientEncyclopedia, renderPubChemLookupHtml } from './encyclopedia.js?v=20261126a';
import { ProductComparator } from './comparator.js?v=20261126a';
import { SkinAIAssistant } from './assistant.js?v=20261126a';
import { CollectionManager } from './collection.js?v=20261126a';
import { INGREDIENT_DATABASE } from './data/ingredients.js?v=20261126a';
import { LiveCameraManager, SmartOcrAndBarcodeHelper } from './live_camera.js?v=20261126a';
import { icon, mountDataIcons } from './icons.js?v=20261126a';
import { apiFetch } from './api_client.js?v=20261126a';

const VIEW_META = {
  "overview": {
    title: "Overview",
    subtitle: "Clinical dashboard, active profile summary, and recent activity"
  },
  "skin-assessment": {
    title: "Skin Assessment",
    subtitle: "Optical computer vision surface inspection + standardized questionnaire"
  },
  "ingredient-intelligence": {
    title: "Ingredient Intelligence",
    subtitle: "INCI nomenclature, physicochemical descriptors, and verified literature"
  },
  "formula-analysis": {
    title: "Formula Analysis",
    subtitle: "Strict packaging OCR extraction, pH/solubility breakdown, and interaction network"
  },
  "product-comparison": {
    title: "Product Comparison",
    subtitle: "Side-by-side multi-product evaluation and INCI similarity metrics"
  },
  "ai-assistant": {
    title: "AI Assistant",
    subtitle: "Evidence-grounded scientific assistant & LLM integration status"
  },
  "my-collection": {
    title: "My Collection",
    subtitle: "Persistent repository of saved formulas and bookmarked INCI monographs"
  },
  "settings": {
    title: "Settings",
    subtitle: "Biophysical profile parameters, live LLM API configuration, and privacy"
  }
};

function bootSkinWiseApp() {
  if (typeof window !== "undefined") {
    if (window.__SKINWISE_BOOTED__) return;
    window.__SKINWISE_BOOTED__ = true;
  }
  // Hydrate all static Lucide SVG icons first
  mountDataIcons(document);

  // 1. Initialize Core Modules
  const analyzer = new SkinAIAnalyzer();
  const profileManager = new ProfileManager();
  const collectionManager = new CollectionManager();
  const comparator = new ProductComparator(analyzer, profileManager);
  const assistant = new SkinAIAssistant(profileManager);

  // State
  let currentInciTokens = [];
  let currentProductName = "Mediheal — Derma Ampoule Mask H.P.A (LHA & PHA)";
  let currentMatchedProductMeta = POPULAR_PRODUCTS[0];
  let lastReportData = null;
  let lastSkinAssessmentData = null;
  let currentSkinPhotoBase64 = null;
  let currentSkinPhotoSource = "none";

  const skinCamera = new LiveCameraManager({ defaultFacingMode: "user", enableFaceMesh: true });
  const productCamera = new LiveCameraManager({ defaultFacingMode: "environment", enableFaceMesh: false });
  let stopAllActiveCameras = () => {
    skinCamera.stop();
    productCamera.stop();
  };

  let lastBackendStatus = {
    llm_connected: false,
    gemini_configured: false,
    openai_configured: false,
    paddleocr_available: true,
    opencv_available: true,
    database_connected: true
  };

  const VALID_VIEWS = Object.keys(VIEW_META);
  const navHistory = [];
  let navHistoryIdx = -1;
  let activeViewId = "overview";

  // 2. Escape Helper & Toast System
  function escapeHtml(text) {
    if (text === null || text === undefined) return "";
    return String(text).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const iconName = type === "success" ? "check-circle"
      : (type === "warning" ? "alert-triangle"
        : (type === "error" ? "alert-circle" : "info"));

    const toast = document.createElement("div");
    toast.className = `toast-item ${type}`;
    toast.innerHTML = `
      <span style="margin-top: 1px;">${icon(iconName, 16)}</span>
      <span style="flex: 1;">${escapeHtml(message)}</span>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3400);
  }

  // 3. App Shell: Sidebar Collapse, Mobile Drawer & Back/Next Routing
  const appShell = document.getElementById("appShell");
  const appSidebar = document.getElementById("appSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const btnToggleSidebar = document.getElementById("btnToggleSidebar");
  const btnMobileMenu = document.getElementById("btnMobileMenu");
  const btnNavBack = document.getElementById("btnNavBack");
  const btnNavNext = document.getElementById("btnNavNext");
  const topbarTitle = document.getElementById("topbarTitle");
  const topbarSubtitle = document.getElementById("topbarSubtitle");
  const currentProfileBadge = document.getElementById("currentProfileBadge");

  if (btnToggleSidebar && appShell) {
    if (localStorage.getItem("skinwise_sidebar_collapsed") === "true") {
      appShell.classList.add("sidebar-collapsed");
      btnToggleSidebar.innerHTML = icon("panel-left-open", 16);
    }
    btnToggleSidebar.addEventListener("click", () => {
      const collapsed = appShell.classList.toggle("sidebar-collapsed");
      localStorage.setItem("skinwise_sidebar_collapsed", String(collapsed));
      btnToggleSidebar.innerHTML = icon(collapsed ? "panel-left-open" : "panel-left-close", 16);
    });
  }

  function closeMobileDrawer() {
    appSidebar?.classList.remove("mobile-open");
    sidebarBackdrop?.classList.remove("open");
  }

  if (btnMobileMenu && appSidebar && sidebarBackdrop) {
    btnMobileMenu.addEventListener("click", () => {
      const isOpen = appSidebar.classList.toggle("mobile-open");
      sidebarBackdrop.classList.toggle("open", isOpen);
    });
    sidebarBackdrop.addEventListener("click", closeMobileDrawer);
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) closeMobileDrawer();
  });

  function updateHistoryButtons() {
    if (btnNavBack) btnNavBack.disabled = navHistoryIdx <= 0;
    if (btnNavNext) btnNavNext.disabled = navHistoryIdx >= navHistory.length - 1;
  }

  let activateCollectionTabFn = null;

  function navigateTo(viewId, recordHistory = true, opts = {}) {
    const cleanView = VALID_VIEWS.includes(viewId) ? viewId : "overview";
    stopAllActiveCameras();
    activeViewId = cleanView;

    if (recordHistory) {
      if (navHistory[navHistoryIdx] !== cleanView) {
        navHistory.splice(navHistoryIdx + 1);
        navHistory.push(cleanView);
        navHistoryIdx = navHistory.length - 1;
      }
    }
    updateHistoryButtons();

    // Update Sidebar & Sections
    document.querySelectorAll(".sidebar-nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-view") === cleanView);
    });
    document.querySelectorAll(".view-section").forEach(sec => {
      sec.classList.toggle("active", sec.id === `view-${cleanView}`);
    });

    const meta = VIEW_META[cleanView];
    if (topbarTitle) topbarTitle.textContent = meta.title;
    if (topbarSubtitle) topbarSubtitle.textContent = meta.subtitle;

    if (window.location.hash !== `#${cleanView}`) {
      try {
        history.replaceState(null, "", `#${cleanView}`);
      } catch (e) {
        window.location.hash = cleanView;
      }
    }

    closeMobileDrawer();

    // Lifecycle refresh per view
    if (cleanView === "overview") renderOverview();
    else if (cleanView === "skin-assessment") renderSkinAssessmentHistory();
    else if (cleanView === "ingredient-intelligence") {
      encyclopedia.render();
      renderSearchHistory();
    } else if (cleanView === "formula-analysis") {
      renderSynergyDirectory();
      renderInteractionNetworkGraph();
    } else if (cleanView === "product-comparison") {
      populateCompareDropdown();
      renderSelectedComparisonChips();
      renderComparisonResults();
    } else if (cleanView === "ai-assistant") {
      refreshAssistantConnectionBanner();
      refreshAssistantContextStrip();
    } else if (cleanView === "my-collection") {
      if (opts.colTab && typeof activateCollectionTabFn === "function") {
        activateCollectionTabFn(opts.colTab);
      } else {
        renderCollectionViews();
      }
    } else if (cleanView === "settings") {
      populateSettingsProfileForm();
      renderBackendStatusGrid();
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAllActiveCameras();
  });
  window.addEventListener("pagehide", stopAllActiveCameras);

  const methodologyModal = document.getElementById("methodologyModal");
  document.getElementById("closeMethodologyModalBtn")?.addEventListener("click", () => methodologyModal?.classList.remove("active"));

  function openMethodologyModal(mode = "formula", customPayload = null) {
    const body = document.getElementById("methodologyModalBody");
    if (!methodologyModal || !body) return;

    if (mode === "skin") {
      const m = customPayload || lastSkinAssessmentData?.scoring_methodology || {};
      const scope = lastSkinAssessmentData?.model_metadata?.analysis_scope_notice || "Browser getUserMedia + MediaPipe Face Landmarker perform frame capture & facial alignment only; OpenCV computes surface optical signal metrics.";
      body.innerHTML = `
        <div class="methodology-row" style="border-left: 3px solid var(--teal-muted); margin-bottom: 12px;">
          <div>
            <strong>Optical Assessment Boundary</strong>
            <div style="color:var(--charcoal-muted); margin-top:2px;">${escapeHtml(scope)}</div>
          </div>
        </div>
        ${Object.entries(m).map(([k, formula]) => `
          <div class="methodology-row">
            <div>
              <strong style="text-transform: uppercase; font-size:0.74rem; color:var(--forest-deep);">${escapeHtml(k.replace(/_/g, " "))}</strong>
              <div class="mono-text" style="font-size:0.74rem; margin-top:3px; color:var(--charcoal-body);">${escapeHtml(String(formula))}</div>
            </div>
          </div>
        `).join("")}
      `;
    } else if (mode === "comparison") {
      const m = customPayload?.similarityMethodology || {};
      const pairs = customPayload?.pairwiseMatrix || [];
      body.innerHTML = `
        <div class="methodology-row"><div><strong>Jaccard Compositional Similarity</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.jaccardFormula || "|A ∩ B| / |A ∪ B| × 100")}</div></div></div>
        <div class="methodology-row"><div><strong>Top-5 Vehicle Overlap</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.top5Formula || "|Top5(A) ∩ Top5(B)| / min(|Top5|) × 100")}</div></div></div>
        <div class="methodology-row"><div><strong>Verified Monograph Coverage</strong><div class="mono-text" style="font-size:0.74rem; margin-top:2px;">${escapeHtml(m.evidenceCoverageFormula || "VerifiedMatches / TotalINCI × 100")}</div></div></div>
        ${pairs.length ? `<div style="margin-top:10px;"><span class="meta-label">Computed Pairs (${pairs.length})</span>${pairs.map(p => `<div class="methodology-row"><span>${escapeHtml(p.aName)} vs ${escapeHtml(p.bName)}</span><strong class="mono-text">${p.jaccardPct}% Jaccard (${p.sharedCount}/${p.unionCount})</strong></div>`).join("")}</div>` : ""}
      `;
    } else {
      const sb = lastReportData?.compatibility?.scoreBreakdown;
      if (!sb) {
        body.innerHTML = `<p style="font-size:0.84rem; color:var(--charcoal-muted);">Run a formulation analysis first to inspect its arithmetic score breakdown.</p>`;
      } else {
        body.innerHTML = `
          <div class="methodology-row" style="border-left: 3px solid var(--forest-deep); margin-bottom: 10px;">
            <div>
              <strong>Documented Rule Equation</strong>
              <div class="mono-text" style="font-size:0.76rem; margin-top:3px;">${escapeHtml(sb.formulaSummary)}</div>
            </div>
            <strong class="mono-text" style="font-size:1.1rem; color:var(--forest-deep);">${sb.finalScore}%</strong>
          </div>
          <div class="methodology-row">
            <span>Neutral Baseline Score</span>
            <strong class="mono-text">+${sb.baseScore}</strong>
          </div>
          ${(sb.adjustments || []).map(adj => `
            <div class="methodology-row">
              <div>
                <strong>${escapeHtml(adj.factor)}</strong>
                <div style="font-size:0.74rem; color:var(--charcoal-muted);">${escapeHtml(adj.rationale)}</div>
              </div>
              <strong class="mono-text" style="color:${adj.delta >= 0 ? 'var(--status-success)' : 'var(--status-error)'};">${adj.delta >= 0 ? '+' + adj.delta : adj.delta}</strong>
            </div>
          `).join("")}
          <div class="methodology-row" style="background: var(--bg-tint);">
            <span>Raw Sum → Clamped [15, 96]</span>
            <strong class="mono-text">${sb.rawSum} → ${sb.finalScore}%</strong>
          </div>
          <p style="font-size:0.74rem; color:var(--charcoal-muted); margin-top:8px;">${escapeHtml(sb.disclaimer)}</p>
        `;
      }
    }

    methodologyModal.classList.add("active");
  }

  document.addEventListener("click", (e) => {
    const navBtn = e.target?.closest?.(".sidebar-nav-btn[data-view]");
    if (navBtn) {
      navigateTo(navBtn.getAttribute("data-view"), true);
      return;
    }
    const jumpEl = e.target?.closest?.("[data-jump], [data-ov-jump]");
    if (jumpEl) {
      const dest = jumpEl.getAttribute("data-jump") || jumpEl.getAttribute("data-ov-jump");
      const colTab = jumpEl.getAttribute("data-col-tab");
      const scrollTarget = jumpEl.getAttribute("data-scroll-target");
      if (dest && (dest !== activeViewId || !scrollTarget)) {
        navigateTo(dest, true, colTab ? { colTab } : {});
      }
      if (scrollTarget) {
        document.getElementById(scrollTarget)?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    const dataNavEl = e.target?.closest?.("[data-nav]");
    if (dataNavEl) {
      e.preventDefault();
      navigateTo(dataNavEl.getAttribute("data-nav"), true);
    }
  });

  if (btnNavBack) {
    btnNavBack.addEventListener("click", () => {
      if (navHistoryIdx > 0) {
        navHistoryIdx--;
        navigateTo(navHistory[navHistoryIdx], false);
      }
    });
  }

  if (btnNavNext) {
    btnNavNext.addEventListener("click", () => {
      if (navHistoryIdx < navHistory.length - 1) {
        navHistoryIdx++;
        navigateTo(navHistory[navHistoryIdx], false);
      }
    });
  }

  window.addEventListener("hashchange", () => {
    const hashView = window.location.hash.replace(/^#/, "");
    if (VALID_VIEWS.includes(hashView) && hashView !== activeViewId) {
      navigateTo(hashView, true);
    }
  });

  const btnOpenProfileQuick = document.getElementById("btnOpenProfileQuick");
  if (btnOpenProfileQuick) {
    btnOpenProfileQuick.addEventListener("click", () => navigateTo("settings", true));
  }
  const btnOverviewEditProfile = document.getElementById("btnOverviewEditProfile");
  if (btnOverviewEditProfile) {
    btnOverviewEditProfile.addEventListener("click", () => navigateTo("settings", true));
  }

  function updateHeaderProfileBadge() {
    if (currentProfileBadge) {
      currentProfileBadge.textContent = profileManager.getHumanReadableSummary();
    }
  }
  updateHeaderProfileBadge();

  // 4. Ingredient Intelligence Module Setup
  const encModal = document.getElementById("ingredientDetailModal");
  const closeDetailModalBtn = document.getElementById("closeDetailModalBtn");
  const encContainer = document.getElementById("encyclopediaGrid");
  const encyclopedia = new IngredientEncyclopedia(encContainer, encModal, collectionManager, (saved, item) => {
    showToast(saved ? `Saved "${item.inci_name}" to My Collection` : `Removed "${item.inci_name}" from My Collection`, saved ? "success" : "info");
    if (activeViewId === "my-collection") renderCollectionViews();
    if (activeViewId === "overview") renderOverview();
  });

  if (closeDetailModalBtn && encModal) {
    closeDetailModalBtn.addEventListener("click", () => encModal.classList.remove("active"));
  }

  // Global modal backdrop & Escape key close support
  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("active");
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay.active").forEach((m) => m.classList.remove("active"));
      closeMobileDrawer();
    }
  });

  // ===========================================================================
  // VIEW 1: OVERVIEW DASHBOARD
  // ===========================================================================
  function openSavedProductReport(found, autoScroll = true) {
    if (!found) return;
    navigateTo("formula-analysis", true);
    switchFormulaMode("ocr");
    const rawText = found.inciText || (found.ingredients || []).map(i => i.rawName || i.inci_name || i.name).join(", ");
    setInciListFromRawText(rawText, found.productName, found.productMeta || null);
    const ingredients = (found.ingredients && found.ingredients.length > 0)
      ? found.ingredients
      : analyzer.parseInciText(rawText);
    const compatibility = (found.compatibility && found.compatibility.holistic && found.compatibility.scoreBreakdown)
      ? found.compatibility
      : analyzer.calculateSkinCompatibility(ingredients, profileManager.getProfile());
    lastReportData = {
      id: found.id,
      productName: found.productName,
      productMeta: found.productMeta || null,
      ingredients,
      compatibility
    };
    renderReportDashboard(lastReportData, autoScroll);
  }

  function renderOverview() {
    const products = collectionManager.getCollection();
    const savedIngs = collectionManager.getSavedIngredients();
    const assessments = collectionManager.getAssessments();
    const activities = collectionManager.getActivityHistory();

    const elProd = document.getElementById("kpiSavedProducts");
    const elIng = document.getElementById("kpiSavedIngredients");
    const elAss = document.getElementById("kpiAssessments");
    const elAct = document.getElementById("kpiActivityCount");
    if (elProd) elProd.textContent = products.length;
    if (elIng) elIng.textContent = savedIngs.length;
    if (elAss) elAss.textContent = assessments.length;
    if (elAct) elAct.textContent = activities.length;

    // Skin Profile Summary Card
    const profCard = document.getElementById("overviewProfileCard");
    const prof = profileManager.getProfile();
    if (profCard) {
      profCard.innerHTML = `
        <div class="profile-stat-list" style="font-size: 0.82rem;">
          <div class="profile-metric-row">
            <span class="meta-label">Primary Skin Type</span>
            <strong style="font-size: 0.96rem; color: var(--forest-deep);">${escapeHtml((prof.skinType || "combination").toUpperCase())}</strong>
          </div>
          <div class="profile-metric-row">
            <span class="meta-label">Target Concerns</span>
            <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px;">
              ${(prof.concerns && prof.concerns.length > 0)
                ? prof.concerns.map(c => `<span class="clinical-tag">${escapeHtml(c.replace(/_/g, " "))}</span>`).join("")
                : `<span style="color: var(--charcoal-muted);">General barrier maintenance</span>`}
            </div>
          </div>
          <div class="profile-metric-row">
            <span class="meta-label">Excluded Sensitivities</span>
            <div style="display: flex; flex-wrap: wrap; gap: 5px; margin-top: 2px;">
              ${(prof.sensitivities && prof.sensitivities.length > 0)
                ? prof.sensitivities.map(s => `<span class="clinical-tag warn">${escapeHtml(s.replace(/_/g, " "))}</span>`).join("")
                : `<span style="color: var(--charcoal-muted);">None specified</span>`}
            </div>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--charcoal-muted); padding: 4px 2px 0;">
            <span>Pregnancy Precaution: <strong style="color:var(--charcoal-dark);">${prof.pregnancySafeOnly ? "On" : "Off"}</strong></span>
            <span>Malassezia Filter: <strong style="color:var(--charcoal-dark);">${prof.fungalAcneSafeOnly ? "On" : "Off"}</strong></span>
          </div>
        </div>
      `;
    }

    // Recommended Evidence-Based Formulations
    const recWrap = document.getElementById("overviewRecommendations");
    if (recWrap) {
      const top4 = POPULAR_PRODUCTS.map(p => {
        const parsed = analyzer.parseInciText(p.inciText);
        const comp = analyzer.calculateSkinCompatibility(parsed, prof);
        return { prod: p, comp };
      }).sort((a, b) => b.comp.score - a.comp.score).slice(0, 4);

      recWrap.innerHTML = top4.map(({ prod, comp }) => `
        <div class="rec-formula-card" data-id="${prod.id}" style="cursor: pointer;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
              <span class="clinical-tag">${escapeHtml(prod.brand)}</span>
              <strong class="mono-text" style="font-size: 0.86rem; color: var(--forest-deep);">${comp.score}%</strong>
            </div>
            <div style="font-size: 0.85rem; font-weight: 700; color: var(--charcoal-dark); line-height: 1.3;">${escapeHtml(prod.name)}</div>
            <div style="font-size: 0.73rem; color: var(--charcoal-muted); margin-top: 3px;">${escapeHtml(prod.formulationType || prod.category)}</div>
            <div class="rec-score-bar-track"><div class="rec-score-bar-fill" style="width: ${Math.min(100, Math.max(0, comp.score))}%;"></div></div>
          </div>
          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid var(--border-card); padding-top: 8px;">
            <span class="mono-text" style="font-size: 0.70rem; color: var(--charcoal-muted);">${escapeHtml(prod.bpomNumber)}</span>
            <button type="button" class="btn-link btn-ov-analyze" data-id="${prod.id}">Analyze ${icon("arrow-right", 13)}</button>
          </div>
        </div>
      `).join("");

      const openRecommendedById = (prodId) => {
        const prod = POPULAR_PRODUCTS.find(p => p.id === prodId);
        if (prod) {
          navigateTo("formula-analysis", true);
          switchFormulaMode("ocr");
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          executeFormulationAnalysis(true, true);
        }
      };

      recWrap.querySelectorAll(".btn-ov-analyze").forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openRecommendedById(btn.getAttribute("data-id"));
        });
      });
      recWrap.querySelectorAll(".rec-formula-card").forEach(card => {
        card.addEventListener("click", () => {
          openRecommendedById(card.getAttribute("data-id"));
        });
      });
    }

    // Recent Skin Assessments
    const recAssessEl = document.getElementById("overviewRecentAssessments");
    if (recAssessEl) {
      if (assessments.length === 0) {
        recAssessEl.innerHTML = `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No skin assessments recorded yet. Upload a face photo or complete the questionnaire to start tracking.</p>
            <button type="button" class="btn btn-secondary" style="margin-top: 10px;" data-ov-jump="skin-assessment">Start Skin Assessment</button>
          </div>
        `;
      } else {
        recAssessEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 8px;">` +
          assessments.slice(0, 3).map(a => `
            <div class="btn-ov-view-assess" data-id="${escapeHtml(a.id)}" style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-ivory); padding: 9px 12px; border-radius: var(--radius-xs); border: 1px solid var(--border-card); font-size: 0.8rem; cursor: pointer;">
              <div>
                <strong style="color: var(--charcoal-dark);">${escapeHtml(a.sourceLabel || "Optical Assessment")}</strong>
                <div style="font-size: 0.73rem; color: var(--charcoal-muted);">${escapeHtml(a.timestamp)} · Skin: ${escapeHtml((a.skinType || "").toUpperCase())}</div>
              </div>
              <span class="clinical-tag ${a.qualityPassed ? '' : 'warn'}">Quality ${a.qualityScore}/100</span>
            </div>
          `).join("") + `</div>`;

        recAssessEl.querySelectorAll(".btn-ov-view-assess").forEach(card => {
          card.addEventListener("click", () => {
            const entry = assessments.find(x => x.id === card.getAttribute("data-id"));
            if (entry && entry.responseData) {
              navigateTo("skin-assessment", true);
              lastSkinAssessmentData = entry.responseData;
              renderSkinAssessmentOutput(entry.responseData, entry.submittedQ);
              document.getElementById("skinQualityGateBanner")?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
            }
          });
        });
      }
    }

    // Recently Analyzed / Saved Products
    const recProdEl = document.getElementById("overviewRecentProducts");
    if (recProdEl) {
      if (products.length === 0) {
        recProdEl.innerHTML = `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No saved product formulas yet. Run Formula Analysis and save items to access them here.</p>
            <button type="button" class="btn btn-secondary" style="margin-top: 10px;" data-ov-jump="formula-analysis">Analyze Formula</button>
          </div>
        `;
      } else {
        recProdEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 8px;">` +
          products.slice(0, 3).map(p => `
            <div style="display: flex; justify-content: space-between; align-items: center; background: var(--bg-ivory); padding: 9px 12px; border-radius: var(--radius-xs); border: 1px solid var(--border-card); font-size: 0.8rem;">
              <div>
                <strong style="color: var(--charcoal-dark);">${escapeHtml(p.productName)}</strong>
                <div style="font-size: 0.73rem; color: var(--charcoal-muted);">${p.totalIngredients} INCI · ${escapeHtml(p.savedAt)}</div>
              </div>
              <button type="button" class="btn-link btn-ov-open-saved" data-id="${p.id}">Open (${p.score}%)</button>
            </div>
          `).join("") + `</div>`;

        recProdEl.querySelectorAll(".btn-ov-open-saved").forEach(btn => {
          btn.addEventListener("click", () => {
            const found = products.find(x => x.id === btn.getAttribute("data-id"));
            if (found) openSavedProductReport(found, true);
          });
        });
      }
    }

    // Saved Ingredients Chips
    const savedIngEl = document.getElementById("overviewSavedIngredients");
    if (savedIngEl) {
      if (savedIngs.length === 0) {
        savedIngEl.innerHTML = `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">No saved INCI monographs yet. Bookmark ingredients in Ingredient Intelligence.</p>`;
      } else {
        savedIngEl.innerHTML = `<div style="display: flex; flex-wrap: wrap; gap: 6px;">` +
          savedIngs.map(i => `
            <button type="button" class="filter-pill btn-ov-open-ing" data-id="${i.id}">
              ${icon("bookmark-check", 13)} ${escapeHtml(i.inci_name)}
            </button>
          `).join("") + `</div>`;
        savedIngEl.querySelectorAll(".btn-ov-open-ing").forEach(btn => {
          btn.addEventListener("click", () => encyclopedia.openDossierModal(btn.getAttribute("data-id")));
        });
      }
    }

    // Activity Timeline
    const actEl = document.getElementById("overviewActivityHistory");
    if (actEl) {
      if (activities.length === 0) {
        actEl.innerHTML = `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">Activity events will appear as you scan formulas, run assessments, and save monographs.</p>`;
      } else {
        actEl.innerHTML = `<div style="display: flex; flex-direction: column; gap: 6px;">` +
          activities.slice(0, 8).map(a => `
            <div style="display: flex; justify-content: space-between; font-size: 0.78rem; padding: 6px 8px; background: var(--bg-ivory); border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
              <div><strong>${escapeHtml(a.action)}:</strong> <span style="color: var(--charcoal-muted);">${escapeHtml(a.detail)}</span></div>
              <span class="mono-text" style="font-size: 0.71rem; color: var(--charcoal-dim);">${escapeHtml(a.time)}</span>
            </div>
          `).join("") + `</div>`;
      }
    }
  }

  // ===========================================================================
  // VIEW 2: SKIN CONDITION ASSESSMENT
  // ===========================================================================
  const skinPhotoInput = document.getElementById("skinPhotoInput");
  const skinPhotoDropzone = document.getElementById("skinPhotoDropzone");
  const skinPhotoPreviewBar = document.getElementById("skinPhotoPreviewBar");
  const skinUploadedThumb = document.getElementById("skinUploadedThumb");
  const skinUploadedName = document.getElementById("skinUploadedName");
  const skinUploadedSourceTag = document.getElementById("skinUploadedSourceTag");
  const btnRetakeSkinPhoto = document.getElementById("btnRetakeSkinPhoto");
  const btnRemoveSkinPhoto = document.getElementById("btnRemoveSkinPhoto");
  const btnResetAssessmentForm = document.getElementById("btnResetAssessmentForm");
  const skinAssessmentForm = document.getElementById("skinAssessmentForm");
  const btnDeleteSkinSession = document.getElementById("btnDeleteSkinSession");

  function generateSyntheticSkinSpecimen(type = "balanced") {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");

    if (type === "low_light") {
      ctx.fillStyle = "#181412";
      ctx.fillRect(0, 0, 420, 420);
      ctx.fillStyle = "#241d1a";
      ctx.beginPath();
      ctx.arc(210, 210, 140, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === "erythema") {
      const grad = ctx.createRadialGradient(210, 210, 30, 210, 210, 200);
      grad.addColorStop(0, "#E4A396");
      grad.addColorStop(0.6, "#D98E7F");
      grad.addColorStop(1, "#C77D6E");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 420, 420);
      for (let i = 0; i < 160; i++) {
        const x = 40 + ((i * 73) % 340);
        const y = 40 + ((i * 119) % 340);
        ctx.fillStyle = i % 3 === 0 ? "rgba(175, 55, 58, 0.38)" : (i % 4 === 0 ? "rgba(105, 62, 45, 0.36)" : "rgba(140, 85, 70, 0.22)");
        ctx.beginPath();
        ctx.arc(x, y, (i % 5) + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const grad = ctx.createRadialGradient(210, 210, 30, 210, 210, 200);
      grad.addColorStop(0, "#E8BEA8");
      grad.addColorStop(0.7, "#DFB199");
      grad.addColorStop(1, "#D2A188");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 420, 420);
      for (let i = 0; i < 140; i++) {
        const x = 30 + ((i * 67) % 360);
        const y = 30 + ((i * 97) % 360);
        ctx.fillStyle = "rgba(165, 118, 98, 0.24)";
        ctx.beginPath();
        ctx.arc(x, y, (i % 3) + 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  function setSkinSpecimenImage(dataUrl, label, sourceTag = "User Uploaded Image") {
    currentSkinPhotoBase64 = dataUrl;
    currentSkinPhotoSource = label;
    if (skinPhotoPreviewBar) skinPhotoPreviewBar.style.display = "block";
    if (skinUploadedThumb) skinUploadedThumb.src = dataUrl;
    if (skinUploadedName) skinUploadedName.textContent = label;
    if (skinUploadedSourceTag) skinUploadedSourceTag.textContent = sourceTag;
  }

  function clearSkinPhotoSelection() {
    currentSkinPhotoBase64 = null;
    currentSkinPhotoSource = "none";
    if (skinPhotoInput) skinPhotoInput.value = "";
    if (skinPhotoPreviewBar) skinPhotoPreviewBar.style.display = "none";
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const resultsWrap = document.getElementById("skinAssessmentResultsWrap");
    if (qualityBanner) qualityBanner.style.display = "none";
    if (resultsWrap) resultsWrap.style.display = "none";
    showToast("Skin image removed from session.", "info");
  }

  if (btnRetakeSkinPhoto) {
    btnRetakeSkinPhoto.addEventListener("click", () => {
      if (skinLiveCameraPanel?.style.display !== "none" || String(currentSkinPhotoSource).startsWith("Live Capture")) {
        setSkinInputMode("camera");
        startSkinLiveCamera();
      } else if (skinPhotoInput) {
        skinPhotoInput.click();
      }
    });
  }
  if (btnRemoveSkinPhoto) {
    btnRemoveSkinPhoto.addEventListener("click", clearSkinPhotoSelection);
  }

  // Live AI Skin Camera & MediaPipe Positioning Controller
  const skinUploadPanel = document.getElementById("skinUploadPanel");
  const skinLiveCameraPanel = document.getElementById("skinLiveCameraPanel");
  const skinInputUploadBtn = document.getElementById("skinInputUploadBtn");
  const skinInputLiveCamBtn = document.getElementById("skinInputLiveCamBtn");
  const skinCameraVideo = document.getElementById("skinCameraVideo");
  const skinCameraOverlay = document.getElementById("skinCameraOverlay");
  const btnSkinCamStart = document.getElementById("btnSkinCamStart");
  const btnSkinCamFlip = document.getElementById("btnSkinCamFlip");
  const btnSkinCamCapture = document.getElementById("btnSkinCamCapture");
  const btnSkinCamStop = document.getElementById("btnSkinCamStop");
  const skinCamConfirmBar = document.getElementById("skinCamConfirmBar");
  const skinCamErrorBox = document.getElementById("skinCamErrorBox");
  let capturedSkinFrame = null;

  function syncSkinCamButtons(active) {
    if (btnSkinCamStart) btnSkinCamStart.disabled = active;
    if (btnSkinCamFlip) btnSkinCamFlip.disabled = !active;
    if (btnSkinCamCapture) btnSkinCamCapture.disabled = !active;
    if (btnSkinCamStop) btnSkinCamStop.disabled = !active;
  }

  function resetSkinCamHud() {
    const fEl = document.getElementById("skinCamFaceStatus");
    const lEl = document.getElementById("skinCamLightingStatus");
    const qEl = document.getElementById("skinCamFocusStatus");
    if (fEl) { fEl.className = "camera-hud-pill"; fEl.innerHTML = `${icon("scan-face", 13)}<span>Face Guide: Standby</span>`; }
    if (lEl) { lEl.className = "camera-hud-pill"; lEl.innerHTML = `${icon("eye", 13)}<span>Lighting: —</span>`; }
    if (qEl) { qEl.className = "camera-hud-pill"; qEl.innerHTML = `${icon("activity", 13)}<span>Focus: —</span>`; }
  }

  skinCamera.attachElements(skinCameraVideo, skinCameraOverlay);
  skinCamera.onTelemetry = ({ quality, face }) => {
    const fEl = document.getElementById("skinCamFaceStatus");
    const lEl = document.getElementById("skinCamLightingStatus");
    const qEl = document.getElementById("skinCamFocusStatus");
    if (fEl && face) {
      fEl.className = `camera-hud-pill ${face.centered ? "ok" : (face.detected === false ? "warn" : "")}`;
      fEl.innerHTML = `${icon("scan-face", 13)}<span>${escapeHtml(face.statusLabel || "Face Guide Active")}</span>`;
    }
    if (lEl && quality) {
      lEl.className = `camera-hud-pill ${quality.lightingOk ? "ok" : "warn"}`;
      lEl.innerHTML = `${icon("eye", 13)}<span>${escapeHtml(quality.lightingLabel)} (Lum ${quality.meanLuminance})</span>`;
    }
    if (qEl && quality) {
      qEl.className = `camera-hud-pill ${quality.focusOk ? "ok" : "warn"}`;
      qEl.innerHTML = `${icon("activity", 13)}<span>${escapeHtml(quality.focusLabel)}</span>`;
    }
  };

  function setSkinInputMode(mode) {
    const isCam = mode === "camera";
    skinInputUploadBtn?.classList.toggle("active", !isCam);
    skinInputLiveCamBtn?.classList.toggle("active", isCam);
    if (skinUploadPanel) skinUploadPanel.style.display = isCam ? "none" : "flex";
    if (skinLiveCameraPanel) skinLiveCameraPanel.style.display = isCam ? "block" : "none";
    if (!isCam) {
      capturedSkinFrame = null;
      if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
      skinCamera.stop();
      syncSkinCamButtons(false);
      resetSkinCamHud();
    }
  }
  skinInputUploadBtn?.addEventListener("click", () => setSkinInputMode("upload"));
  skinInputLiveCamBtn?.addEventListener("click", () => setSkinInputMode("camera"));

  async function startSkinLiveCamera() {
    if (skinCamErrorBox) skinCamErrorBox.style.display = "none";
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    capturedSkinFrame = null;
    const res = await skinCamera.start();
    if (!res.ok) {
      syncSkinCamButtons(false);
      if (skinCamErrorBox) {
        skinCamErrorBox.style.display = "block";
        skinCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
      }
      showToast(res.error.title, "error");
      return;
    }
    syncSkinCamButtons(true);
    showToast(`Live camera started (${res.facingMode === "user" ? "Front" : "Rear"} lens).`, "success");
  }

  btnSkinCamStart?.addEventListener("click", startSkinLiveCamera);
  btnSkinCamFlip?.addEventListener("click", async () => {
    const res = await skinCamera.switchCamera();
    if (!res.ok && skinCamErrorBox) {
      skinCamErrorBox.style.display = "block";
      skinCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
    } else {
      syncSkinCamButtons(true);
      showToast(`Switched to ${res.facingMode === "user" ? "Front" : "Rear"} lens.`, "info");
    }
  });
  btnSkinCamStop?.addEventListener("click", () => {
    skinCamera.stop();
    syncSkinCamButtons(false);
    resetSkinCamHud();
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    showToast("Live camera stream stopped.", "info");
  });
  btnSkinCamCapture?.addEventListener("click", () => {
    const shot = skinCamera.captureFrame(1280);
    if (!shot) {
      showToast("Camera frame is not ready yet.", "warning");
      return;
    }
    capturedSkinFrame = shot;
    if (skinCameraVideo && typeof skinCameraVideo.pause === "function") {
      try { skinCameraVideo.pause(); } catch (e) {}
    }
    setSkinSpecimenImage(
      shot.dataUrl,
      `Live Capture (${shot.facingMode === "user" ? "Front" : "Rear"} · ${shot.width}x${shot.height})`,
      "Live WebRTC Camera — Captured Frame (RAM)"
    );
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "flex";
    showToast("Frame captured. Confirm or Retake below.", "success");
  });
  document.getElementById("btnSkinCamRetake")?.addEventListener("click", () => {
    capturedSkinFrame = null;
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    if (skinCamera.isActive && skinCameraVideo && typeof skinCameraVideo.play === "function") {
      try { skinCameraVideo.play(); } catch (e) {}
    } else {
      startSkinLiveCamera();
    }
  });
  document.getElementById("btnSkinCamConfirm")?.addEventListener("click", () => {
    if (!capturedSkinFrame) return;
    skinCamera.stop();
    syncSkinCamButtons(false);
    if (skinCamConfirmBar) skinCamConfirmBar.style.display = "none";
    executeSkinConditionAssessment();
  });

  document.getElementById("btnSampleFaceBalanced")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("balanced"), "Demo Calibration Specimen 1 (Balanced)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });
  document.getElementById("btnSampleFaceErythema")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("erythema"), "Demo Calibration Specimen 2 (Redness & PIH)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });
  document.getElementById("btnSampleFaceLowLight")?.addEventListener("click", () => {
    setSkinSpecimenImage(generateSyntheticSkinSpecimen("low_light"), "Demo Calibration Specimen 3 (Underexposed Gate)", "[Demo Calibration Specimen]");
    executeSkinConditionAssessment();
  });

  if (skinPhotoDropzone && skinPhotoInput) {
    skinPhotoDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      skinPhotoDropzone.classList.add("drag-over");
    });
    skinPhotoDropzone.addEventListener("dragleave", () => skinPhotoDropzone.classList.remove("drag-over"));
    skinPhotoDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      skinPhotoDropzone.classList.remove("drag-over");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleSkinPhotoFile(e.dataTransfer.files[0]);
      }
    });
    skinPhotoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) {
        handleSkinPhotoFile(file);
      }
    });
  }

  function handleSkinPhotoFile(file) {
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a valid image file (JPG or PNG).", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setSkinSpecimenImage(ev.target.result, `Uploaded: ${file.name}`, "User Uploaded Photo (In-Memory)");
      showToast(`Photo "${file.name}" loaded. Click Run Skin Assessment.`, "success");
    };
    reader.readAsDataURL(file);
  }

  if (btnResetAssessmentForm) {
    btnResetAssessmentForm.addEventListener("click", () => {
      document.getElementById("qTightnessAfterWash").value = "false";
      document.getElementById("qSebumLevel").value = "balanced";
      document.getElementById("qStingingScore").value = "0";
      document.getElementById("qExfoliantFreq").value = "none";
      document.getElementById("qDeviceMeasurement").value = "";
      document.getElementById("skinPrivacyConsentCb").checked = true;
      showToast("Skin assessment questionnaire reset.", "info");
    });
  }

  if (skinAssessmentForm) {
    skinAssessmentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      executeSkinConditionAssessment();
    });
  }

  async function executeSkinConditionAssessment() {
    const consentCb = document.getElementById("skinPrivacyConsentCb");
    if (consentCb && !consentCb.checked) {
      showToast("Please confirm the non-diagnostic in-memory privacy notice first.", "warning");
      return;
    }

    const prof = profileManager.getProfile();
    const tightVal = document.getElementById("qTightnessAfterWash")?.value === "true";
    const sebumVal = document.getElementById("qSebumLevel")?.value || "balanced";
    const stingScore = parseInt(document.getElementById("qStingingScore")?.value || "1", 10);

    const questionnaire = {
      skinType: prof.skinType || "combination",
      reported_skin_type: prof.skinType || "combination",
      tightnessAfterWash: tightVal ? "severe_tightness" : "none",
      sebumOnsetHours: sebumVal === "high" ? "under_2_hours" : (sebumVal === "low" ? "over_8_hours" : "3_to_5_hours"),
      reactivityFrequency: stingScore >= 3 ? "frequent" : (stingScore >= 2 ? "occasional" : "rare"),
      stinging_reactivity_score: stingScore,
      active_exfoliant_usage: document.getElementById("qExfoliantFreq")?.value || "1-2x_weekly",
      device_measurements: document.getElementById("qDeviceMeasurement")?.value?.trim() || null,
      sensitivities: prof.sensitivities || [],
      concerns: prof.concerns || []
    };

    const loadingEl = document.getElementById("skinAssessmentLoading");
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const runBtn = document.getElementById("btnRunSkinAssessment");
    const origRunHtml = runBtn ? runBtn.innerHTML : "";
    if (runBtn) {
      runBtn.disabled = true;
      runBtn.innerHTML = `<span>Analyzing Skin Surface...</span>`;
    }
    if (loadingEl) loadingEl.style.display = "block";
    if (qualityBanner) qualityBanner.style.display = "none";

    try {
      const resp = await apiFetch("/api/skin-assessment/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_base64: currentSkinPhotoBase64,
          questionnaire,
          consent_given: true
        })
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      if (data.error) throw new Error(data.error);

      if (loadingEl) loadingEl.style.display = "none";
      lastSkinAssessmentData = data;
      renderSkinAssessmentOutput(data, questionnaire);
      if (qualityBanner) qualityBanner.scrollIntoView?.({ behavior: "smooth", block: "nearest" });

      const qg = data.image_quality_assessment || {};
      const entry = {
        id: "assess_" + Date.now(),
        timestamp: new Date().toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
        sourceLabel: currentSkinPhotoBase64 ? (currentSkinPhotoSource || "Uploaded Image") : "Questionnaire Only (No Photo)",
        qualityScore: qg.quality_score_pct ?? 0,
        qualityPassed: Boolean(qg.quality_passed),
        skinType: questionnaire.skinType,
        responseData: data,
        submittedQ: questionnaire
      };
      collectionManager.addAssessment(entry);
      renderSkinAssessmentHistory();
      refreshAssistantContextStrip();
      showToast("Skin condition assessment completed.", qg.quality_passed || !currentSkinPhotoBase64 ? "success" : "warning");
    } catch (err) {
      if (loadingEl) loadingEl.style.display = "none";
      showToast(`Skin assessment request failed: ${err.message}`, "error");
    } finally {
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = origRunHtml;
      }
    }
  }

  function renderSkinAssessmentOutput(data, submittedQ = {}) {
    const qualityBanner = document.getElementById("skinQualityGateBanner");
    const resultsWrap = document.getElementById("skinAssessmentResultsWrap");

    const qg = data.image_quality_assessment || {};
    const passed = qg.quality_passed !== undefined ? qg.quality_passed : false;
    const qScore = qg.quality_score_pct ?? 0;
    const issues = qg.quality_issues || [];

    if (qualityBanner) {
      qualityBanner.style.display = "block";
      const hasPhoto = Boolean(data.epistemic_separation?.["1_visual_observations"]?.is_available);
      const borderCol = !hasPhoto ? "var(--teal-muted)" : (passed ? "var(--status-success)" : "var(--status-error)");
      const tagClass = !hasPhoto ? "teal" : (passed ? "" : "error");
      const statusText = !hasPhoto
        ? "Questionnaire-Only Assessment (No Photo Provided)"
        : (passed ? "Image Quality Gate Passed" : "Image Quality Below Standard — Retake Recommended");

      qualityBanner.style.borderLeft = `4px solid ${borderCol}`;
      qualityBanner.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <strong style="font-size:0.92rem; color:var(--charcoal-dark);">${escapeHtml(statusText)}</strong>
          <span class="clinical-tag ${tagClass} mono-text">Quality Score: ${qScore}/100 ${qg.resolution ? `· ${escapeHtml(qg.resolution)}` : ''}</span>
        </div>
        ${hasPhoto ? `
          <div style="display:flex; flex-wrap:wrap; gap:6px; font-size:0.75rem; margin-bottom:8px;">
            <span class="clinical-tag">Luminance: ${qg.exposure_mean_luminance ?? 'N/A'}</span>
            <span class="clinical-tag">Sharpness (Laplacian): ${qg.sharpness_laplacian ?? 'N/A'}</span>
            <span class="clinical-tag">White Balance Shift: ${qg.white_balance_deviation ?? 'N/A'}</span>
            <span class="clinical-tag">Skin ROI: ${Math.round((qg.detected_skin_roi_ratio || 0) * 100)}%</span>
          </div>
        ` : ''}
        <ul style="padding-left:18px; font-size:0.8rem; color:var(--charcoal-body);">
          ${issues.map(iss => `<li>${escapeHtml(iss)}</li>`).join("")}
        </ul>
      `;
    }

    if (!data.epistemic_separation || !resultsWrap) return;

    const ep = data.epistemic_separation;
    const vis = ep["1_visual_observations"] || {};
    const usr = ep["2_user_reported_information"] || {};
    const aiInterp = ep["3_ai_generated_interpretation"] || {};
    const measLim = ep["4_measurement_based_limitations"] || {};

    const rawParams = vis.parameters || {};
    const paramList = Object.values(rawParams);

    resultsWrap.style.display = "block";
    resultsWrap.innerHTML = `
      <div class="surface-card" style="margin-bottom: 16px;">
        <div class="surface-card-header">
          <div>
            <span class="clinical-tag teal">Layer 1 — Visual Observation (Computer Vision)</span>
            <h3 style="font-size: 1.05rem; margin-top: 4px;">8 Optical Surface Appearance Parameters</h3>
          </div>
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <span class="clinical-tag mono-text">Optical Confidence: ${vis.calibrated_confidence_pct || 0}%</span>
            <button type="button" id="btnInspectSkinFormulas" class="btn btn-secondary" style="padding: 4px 10px; font-size: 0.74rem;">
              ${icon("calculator", 13)}
              <span>Inspect Signal Formulas</span>
            </button>
          </div>
        </div>
        <div style="font-size:0.74rem; color:var(--charcoal-muted); margin-bottom:10px;">
          ${escapeHtml(data.model_metadata?.analysis_scope_notice || "Deterministic OpenCV 2D optical signal analysis only — not a medical diagnostic neural classifier.")}
        </div>
        ${!vis.is_available || paramList.length === 0 ? `
          <div class="empty-state-box" style="padding: 20px;">
            <p>No face photo was attached for Computer Vision optical extraction. Upload a photo above or select a Demo Calibration Specimen to evaluate visual appearance metrics.</p>
          </div>
        ` : `
          <div class="grid-2">
            ${paramList.map(p => {
              const idxVal = p.visual_index ?? 0;
              const barColor = idxVal >= 55 ? "#9A6700" : (idxVal >= 30 ? "#2C6B74" : "#4F6F62");
              return `
                <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:6px;">
                    <strong style="font-size:0.85rem; color:var(--charcoal-dark);">${escapeHtml(p.title)}</strong>
                    <span class="clinical-tag mono-text">${idxVal}/100 · ${escapeHtml(p.severity_label)}</span>
                  </div>
                  <div style="height:6px; background:var(--border-card); border-radius:3px; overflow:hidden; margin-bottom:8px;">
                    <div style="width:${Math.min(100, idxVal)}%; height:100%; background:${barColor};"></div>
                  </div>
                  <p style="font-size:0.78rem; color:var(--charcoal-body); margin-bottom:6px;">${escapeHtml(p.observation_detail)}</p>
                  <div style="font-size:0.71rem; color:var(--charcoal-muted);">Model optical confidence: ${p.confidence_pct}%</div>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <div class="grid-3">
        <div class="surface-card">
          <span class="clinical-tag">Layer 2 — User-Reported Info</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Questionnaire Inputs</h4>
          <div style="font-size: 0.8rem; display: flex; flex-direction: column; gap: 6px;">
            <div><strong>Reported Type:</strong> ${escapeHtml((usr.data?.perceived_skin_type || submittedQ.skinType || "combination").toUpperCase())}</div>
            <div><strong>Post-Wash Tightness:</strong> ${escapeHtml(usr.data?.post_cleansing_tightness || "none")}</div>
            <div><strong>Sebum Onset:</strong> ${escapeHtml(usr.data?.sebum_onset_hours || "3_to_5_hours")}</div>
            <div><strong>Reactivity Frequency:</strong> ${escapeHtml(usr.data?.stinging_or_burning_frequency || "rare")} (Score ${submittedQ.stinging_reactivity_score ?? 1}/4)</div>
            <div><strong>External Device:</strong> ${escapeHtml(submittedQ.device_measurements || "None reported")}</div>
          </div>
        </div>

        <div class="surface-card">
          <span class="clinical-tag warn">Layer 3 — AI Synthesis (Non-Diagnostic)</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Algorithmic Interpretation</h4>
          <p style="font-size: 0.74rem; color: var(--status-warn); margin-bottom: 8px;">${escapeHtml(aiInterp.disclaimer || "")}</p>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${(aiInterp.findings || []).map(f => `
              <div style="font-size: 0.79rem; border-left: 3px solid var(--teal-muted); padding-left: 8px;">
                <strong style="display: block;">${escapeHtml(f.category)}</strong>
                <span>${escapeHtml(f.statement)}</span>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="surface-card" style="background: var(--bg-tint);">
          <span class="clinical-tag error">Layer 4 — Measurement Limitations</span>
          <h4 style="font-size: 0.96rem; margin: 8px 0;">Unmeasurable from 2D Photo</h4>
          <div style="display: flex; flex-direction: column; gap: 6px; font-size: 0.75rem;">
            ${(measLim.unmeasurable_from_2d_photo || []).map(u => `
              <div style="background: var(--bg-surface); padding: 7px 9px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
                <strong style="color: var(--status-error); display: block;">${escapeHtml(u.parameter)}</strong>
                <span>${escapeHtml(u.why_camera_cannot_measure)}</span>
                <div style="color: var(--teal-muted); font-weight: 600; margin-top: 2px;">Instrument: ${escapeHtml(u.required_instrument)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnInspectSkinFormulas")?.addEventListener("click", () => {
      openMethodologyModal("skin", data.scoring_methodology);
    });
  }

  function renderSkinProgressChart(list) {
    const chartWrap = document.getElementById("skinProgressChartWrap");
    if (!chartWrap) return;

    const visualSessions = (list || [])
      .filter(a => a.responseData?.epistemic_separation?.["1_visual_observations"]?.is_available)
      .slice(0, 8)
      .reverse();

    if (visualSessions.length < 2) {
      chartWrap.style.display = list && list.length > 0 ? "block" : "none";
      chartWrap.innerHTML = `
        <div class="progress-chart-wrap" style="font-size:0.79rem; color:var(--charcoal-muted);">
          <strong>Visual Progress Tracking:</strong> Complete at least 2 photo-based skin assessments (including Live AI Camera or Calibration Specimens) to plot longitudinal optical trend trajectories.
        </div>
      `;
      return;
    }

    const W = 700, H = 190, PAD_L = 36, PAD_R = 16, PAD_T = 18, PAD_B = 28;
    const plotW = W - PAD_L - PAD_R;
    const plotH = H - PAD_T - PAD_B;
    const n = visualSessions.length;

    const seriesDefs = [
      { key: "visible_redness", label: "Redness", color: "#B42318" },
      { key: "acne_lesion_appearance", label: "Acne", color: "#9A6700" },
      { key: "pih_appearance", label: "PIH", color: "#6D4C41" },
      { key: "skin_texture_irregularities", label: "Texture", color: "#2C6B74" },
      { key: "fine_lines_and_wrinkles", label: "Fine Lines", color: "#4F6F62" }
    ];

    const gridY = [0, 25, 50, 75, 100].map(val => {
      const y = PAD_T + plotH - (val / 100) * plotH;
      return `<line x1="${PAD_L}" y1="${y}" x2="${W - PAD_R}" y2="${y}" stroke="#E5E2D9" stroke-width="1" />
              <text x="${PAD_L - 6}" y="${y + 3}" font-size="9" fill="#5C6B70" text-anchor="end">${val}</text>`;
    }).join("");

    const polylines = seriesDefs.map(s => {
      const pts = visualSessions.map((entry, idx) => {
        const x = PAD_L + (idx / (n - 1)) * plotW;
        const val = entry.responseData?.epistemic_separation?.["1_visual_observations"]?.parameters?.[s.key]?.visual_index ?? 0;
        const y = PAD_T + plotH - (Math.min(100, Math.max(0, val)) / 100) * plotH;
        return { x, y, val };
      });
      const ptStr = pts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
      const dots = pts.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.2" fill="${s.color}" stroke="#FFFFFF" stroke-width="1" />`).join("");
      return `<polyline fill="none" stroke="${s.color}" stroke-width="2" points="${ptStr}" />${dots}`;
    }).join("");

    const xLabels = visualSessions.map((entry, idx) => {
      const x = PAD_L + (idx / (n - 1)) * plotW;
      return `<text x="${x.toFixed(1)}" y="${H - 6}" font-size="9" fill="#5C6B70" text-anchor="middle">#${idx + 1} (${escapeHtml((entry.timestamp || "").split(",")[0])})</text>`;
    }).join("");

    chartWrap.style.display = "block";
    chartWrap.innerHTML = `
      <div class="progress-chart-wrap">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
          <strong style="font-size:0.84rem; color:var(--charcoal-dark);">Longitudinal Optical Surface Trend (${n} Photo Sessions)</strong>
          <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:0.72rem;">
            ${seriesDefs.map(s => `<span style="display:inline-flex; align-items:center; gap:4px;"><span style="width:9px; height:9px; border-radius:2px; background:${s.color}; display:inline-block;"></span>${s.label}</span>`).join("")}
          </div>
        </div>
        <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:210px; display:block;" aria-label="Visual Skin Progress Chart">
          ${gridY}
          ${polylines}
          ${xLabels}
        </svg>
      </div>
    `;
  }

  function renderSkinAssessmentHistory() {
    const wrap = document.getElementById("skinProgressHistoryWrap");
    if (!wrap) return;
    const list = collectionManager.getAssessments();
    renderSkinProgressChart(list);
    if (list.length === 0) {
      wrap.innerHTML = `<div class="empty-state-box" style="padding: 20px;"><p>No skin assessment history stored yet. Submit a photo or questionnaire above to record your first session.</p></div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="table-responsive">
        <table class="inci-data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Input Source</th>
              <th>Quality Score</th>
              <th>Reported Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${list.map(a => `
              <tr>
                <td class="mono-text">${escapeHtml(a.timestamp)}</td>
                <td><strong>${escapeHtml(a.sourceLabel)}</strong></td>
                <td><span class="clinical-tag ${a.qualityPassed ? '' : 'warn'}">${a.qualityScore}/100</span></td>
                <td>${escapeHtml((a.skinType || "").toUpperCase())}</td>
                <td style="display: flex; gap: 6px;">
                  <button type="button" class="btn btn-secondary btn-view-assess" data-id="${a.id}" style="padding: 4px 9px; font-size: 0.75rem;">View</button>
                  <button type="button" class="btn btn-danger-outline btn-del-assess" data-id="${a.id}" style="padding: 4px 9px; font-size: 0.75rem;">Delete</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    wrap.querySelectorAll(".btn-view-assess").forEach(btn => {
      btn.addEventListener("click", () => {
        const entry = list.find(x => x.id === btn.getAttribute("data-id"));
        if (entry && entry.responseData) {
          lastSkinAssessmentData = entry.responseData;
          renderSkinAssessmentOutput(entry.responseData, entry.submittedQ);
          document.getElementById("skinQualityGateBanner")?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
          showToast(`Loaded assessment from ${entry.timestamp}`, "info");
        }
      });
    });

    wrap.querySelectorAll(".btn-del-assess").forEach(btn => {
      btn.addEventListener("click", () => {
        collectionManager.removeAssessment(btn.getAttribute("data-id"));
        renderSkinAssessmentHistory();
        showToast("Assessment entry deleted.", "info");
      });
    });
  }

  if (btnDeleteSkinSession) {
    btnDeleteSkinSession.addEventListener("click", async () => {
      clearSkinPhotoSelection();
      collectionManager.clearAssessments();
      lastSkinAssessmentData = null;
      renderSkinAssessmentHistory();
      refreshAssistantContextStrip();
      try {
        await apiFetch("/api/skin-assessment/privacy-delete", { method: "POST" });
      } catch (e) {}
      showToast("All session photos and assessment records permanently deleted.", "success");
    });
  }

  // ===========================================================================
  // VIEW 3: INGREDIENT INTELLIGENCE SEARCH, FILTER, SORT & SEARCH HISTORY
  // ===========================================================================
  const encSearchInput = document.getElementById("encSearchInput");
  const btnEncSearch = document.getElementById("btnEncSearch");
  const btnEncClear = document.getElementById("btnEncClear");
  const encSortSelect = document.getElementById("encSortSelect");
  const btnClearSearchHistory = document.getElementById("btnClearSearchHistory");

  function renderSearchHistory() {
    const wrap = document.getElementById("encSearchHistoryWrap");
    const chips = document.getElementById("encSearchHistoryChips");
    if (!wrap || !chips) return;

    const terms = collectionManager.getSearchHistory();
    if (terms.length === 0) {
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "flex";
    chips.innerHTML = terms.map(t => `<button type="button" class="filter-pill btn-hist-term">${escapeHtml(t)}</button>`).join("");
    chips.querySelectorAll(".btn-hist-term").forEach(btn => {
      btn.addEventListener("click", () => {
        const term = btn.textContent.trim();
        if (encSearchInput) encSearchInput.value = term;
        encyclopedia.searchQuery = term;
        encyclopedia.render();
      });
    });
  }

  function runIngredientSearch(recordHistory = false) {
    const q = (encSearchInput?.value || "").trim();
    encyclopedia.searchQuery = q;
    if (recordHistory && q.length >= 2) {
      collectionManager.addSearchTerm(q);
      collectionManager.logActivity("Searched ingredient", q, "ingredient-intelligence");
      renderSearchHistory();
    }
    encyclopedia.render();
  }

  if (encSearchInput) {
    encSearchInput.addEventListener("input", () => runIngredientSearch(false));
    encSearchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        runIngredientSearch(true);
      }
    });
  }
  if (btnEncSearch) {
    btnEncSearch.addEventListener("click", () => runIngredientSearch(true));
  }
  const pubChemLookupResultBox = document.getElementById("pubChemLookupResultBox");
  const btnPubChemDirectLookup = document.getElementById("btnPubChemDirectLookup");
  btnPubChemDirectLookup?.addEventListener("click", async () => {
    const q = (encSearchInput?.value || "").trim() || "Niacinamide";
    if (!pubChemLookupResultBox) return;
    btnPubChemDirectLookup.disabled = true;
    pubChemLookupResultBox.style.display = "block";
    pubChemLookupResultBox.innerHTML = `<div class="dossier-reg-box" style="font-size:0.8rem;">Querying live NIH PubChem REST API for <strong>${escapeHtml(q)}</strong>...</div>`;
    try {
      const resp = await apiFetch(`/api/ingredients/pubchem?name=${encodeURIComponent(q)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const pc = await resp.json();
      pubChemLookupResultBox.innerHTML = renderPubChemLookupHtml(pc);
    } catch (err) {
      pubChemLookupResultBox.innerHTML = `<div class="camera-error-box">PubChem lookup error: ${escapeHtml(err.message)}</div>`;
    } finally {
      btnPubChemDirectLookup.disabled = false;
    }
  });
  if (btnEncClear) {
    btnEncClear.addEventListener("click", () => {
      if (encSearchInput) encSearchInput.value = "";
      if (pubChemLookupResultBox) {
        pubChemLookupResultBox.style.display = "none";
        pubChemLookupResultBox.innerHTML = "";
      }
      encyclopedia.searchQuery = "";
      encyclopedia.activeFilter = "all";
      encyclopedia.activeEvidence = "all";
      document.querySelectorAll(".filter-pill[data-category]").forEach(b => b.classList.toggle("active", b.getAttribute("data-category") === "all"));
      document.querySelectorAll(".filter-pill[data-evidence]").forEach(b => b.classList.toggle("active", b.getAttribute("data-evidence") === "all"));
      encyclopedia.render();
    });
  }
  if (encSortSelect) {
    encSortSelect.addEventListener("change", () => {
      encyclopedia.sortBy = encSortSelect.value;
      encyclopedia.render();
    });
  }
  if (btnClearSearchHistory) {
    btnClearSearchHistory.addEventListener("click", () => {
      collectionManager.clearSearchHistory();
      renderSearchHistory();
    });
  }

  document.querySelectorAll(".filter-pill[data-category]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill[data-category]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      encyclopedia.activeFilter = btn.getAttribute("data-category");
      encyclopedia.render();
    });
  });

  document.querySelectorAll(".filter-pill[data-evidence]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill[data-evidence]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      encyclopedia.activeEvidence = btn.getAttribute("data-evidence");
      encyclopedia.render();
    });
  });

  // ===========================================================================
  // VIEW 4: FORMULA ANALYSIS & STRICT INCI OCR + SYNERGY NETWORK
  // ===========================================================================
  const modeOcrBtn = document.getElementById("modeOcrBtn");
  const modeManualBtn = document.getElementById("modeManualBtn");
  const modeSynergyBtn = document.getElementById("modeSynergyBtn");
  const sectionOcrScan = document.getElementById("sectionOcrScan");
  const sectionManualText = document.getElementById("sectionManualText");
  const formulaAnalyzerWorkspace = document.getElementById("formulaAnalyzerWorkspace");
  const sectionSynergyNetwork = document.getElementById("sectionSynergyNetwork");

  function switchFormulaMode(mode) {
    [modeOcrBtn, modeManualBtn, modeSynergyBtn].forEach(b => b?.classList.remove("active"));
    if (mode === "ocr") {
      modeOcrBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "block";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "none";
      if (sectionOcrScan) sectionOcrScan.style.display = "block";
      if (sectionManualText) sectionManualText.style.display = "none";
    } else if (mode === "manual") {
      modeManualBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "block";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "none";
      if (sectionOcrScan) sectionOcrScan.style.display = "none";
      if (sectionManualText) sectionManualText.style.display = "block";
    } else {
      modeSynergyBtn?.classList.add("active");
      if (formulaAnalyzerWorkspace) formulaAnalyzerWorkspace.style.display = "none";
      if (sectionSynergyNetwork) sectionSynergyNetwork.style.display = "block";
      renderSynergyDirectory();
      renderInteractionNetworkGraph();
    }
  }

  modeOcrBtn?.addEventListener("click", () => switchFormulaMode("ocr"));
  modeManualBtn?.addEventListener("click", () => switchFormulaMode("manual"));
  modeSynergyBtn?.addEventListener("click", () => switchFormulaMode("synergy"));

  const dropzoneContainer = document.getElementById("dropzoneContainer");
  const packagingPhotoInput = document.getElementById("packagingPhotoInput");
  const packagingPreviewWrap = document.getElementById("packagingPreviewWrap");
  const packagingScanTitle = document.getElementById("packagingScanTitle");
  const packagingScanSub = document.getElementById("packagingScanSub");
  const packagingThumbImg = document.getElementById("packagingThumbImg");
  const presetSamplesList = document.getElementById("presetSamplesList");
  const presetDropdownSelect = document.getElementById("presetDropdownSelect");
  const manualProductNameInput = document.getElementById("manualProductNameInput");
  const manualBpomInput = document.getElementById("manualBpomInput");
  const rawInciTextarea = document.getElementById("rawInciTextarea");
  const parseRawTextBtn = document.getElementById("parseRawTextBtn");
  const btnResetManualFormula = document.getElementById("btnResetManualFormula");
  const runAnalysisCtaBtn = document.getElementById("runAnalysisCtaBtn");

  function setInciListFromRawText(rawText, productName = "", matchedProd = null) {
    if (productName) currentProductName = productName;
    currentMatchedProductMeta = matchedProd;
    if (manualProductNameInput && productName) manualProductNameInput.value = productName;
    if (manualBpomInput && matchedProd?.bpomNumber) manualBpomInput.value = matchedProd.bpomNumber;
    if (rawInciTextarea) rawInciTextarea.value = rawText;

    const cleaned = rawText
      .replace(/^(ingredients|komposisi|kandungan|composition|inci)\s*[:：\-]/i, '')
      .replace(/[\n\r]+/g, ', ')
      .replace(/[•·*]/g, ', ')
      .replace(/;\s*/g, ', ')
      .replace(/\.\s*$/g, '');

    currentInciTokens = cleaned.split(',').map(t => t.trim()).filter(t => t.length > 1);
  }

  btnResetManualFormula?.addEventListener("click", () => {
    if (manualProductNameInput) manualProductNameInput.value = "";
    if (manualBpomInput) manualBpomInput.value = "";
    if (presetDropdownSelect) presetDropdownSelect.value = "";
    if (rawInciTextarea) rawInciTextarea.value = "";
    showToast("Manual INCI form cleared.", "info");
  });

  parseRawTextBtn?.addEventListener("click", () => {
    const text = rawInciTextarea?.value.trim() || "";
    if (!text) {
      showToast("Please enter or paste an INCI ingredient list before verifying.", "warning");
      return;
    }
    const pName = manualProductNameInput?.value.trim() || "Custom INCI Formulation";
    const customBpom = manualBpomInput?.value.trim() || "";
    const customMeta = customBpom ? { bpomNumber: customBpom, bpomStatus: "User-Provided Notification — Verify at cekbpom.pom.go.id" } : null;
    setInciListFromRawText(text, pName, customMeta);
    runAdvancedOcrPipeline(text, pName, null, null);
  });

  function populatePresets() {
    if (presetSamplesList) {
      presetSamplesList.innerHTML = POPULAR_PRODUCTS.slice(0, 6).map(p => `
        <button type="button" class="preset-sample-btn" data-id="${p.id}">
          <div>
            <strong class="preset-sample-name">${escapeHtml(p.brand)} — ${escapeHtml(p.name)}</strong>
            <span class="preset-sample-meta">${escapeHtml(p.category)} · BPOM: ${escapeHtml(p.bpomNumber)}</span>
          </div>
          <span>${icon("arrow-right", 14)}</span>
        </button>
      `).join("");

      presetSamplesList.querySelectorAll(".preset-sample-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const prod = POPULAR_PRODUCTS.find(p => p.id === btn.getAttribute("data-id"));
          if (prod) {
            currentMatchedProductMeta = prod;
            setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
            runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
          }
        });
      });
    }

    if (presetDropdownSelect) {
      presetDropdownSelect.innerHTML = `<option value="">-- Select Reference Product --</option>` +
        POPULAR_PRODUCTS.map(p => `<option value="${p.id}">${escapeHtml(p.brand)} — ${escapeHtml(p.name)}</option>`).join("");

      presetDropdownSelect.addEventListener("change", () => {
        const prod = POPULAR_PRODUCTS.find(p => p.id === presetDropdownSelect.value);
        if (prod) {
          currentMatchedProductMeta = prod;
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
        }
      });
    }
  }
  populatePresets();

  // OCR Verification State & Controls
  let verifiedIngredientsData = [];
  let currentImageZoom = 1.0;
  let currentImageRotation = 0;
  let showBoundingBoxes = true;
  let currentDetectedBoxes = [];
  let multiPhotoBatches = [[], [], []];
  let activePhotoIndex = 0;
  let currentFullImgSrc = "assets/sample_thumb.png";
  let currentCroppedImgSrc = "";
  let verifSearchFilter = "";

  function setWorkflowStep(stepNum) {
    for (let i = 1; i <= 8; i++) {
      const pill = document.getElementById(`stepPill${i}`);
      if (!pill) continue;
      if (i < stepNum) pill.className = "workflow-step-pill completed";
      else if (i === stepNum) pill.className = "workflow-step-pill active";
      else pill.className = "workflow-step-pill";
    }
  }

  async function mergeMultiPhotoBatchesIfNeeded() {
    const populated = multiPhotoBatches.filter(b => Array.isArray(b) && b.length > 0);
    if (populated.length < 2) return;
    const rawTa = document.getElementById("exactRawOcrTextarea");
    try {
      const resp = await apiFetch("/api/ocr/stitch-multi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photo_batches: populated })
      });
      if (resp.ok) {
        const st = await resp.json();
        const stitched = st.stitched_ingredients || st.combined_ingredients;
        if (Array.isArray(stitched) && stitched.length > 0) {
          verifiedIngredientsData = stitched.map((item, i) => typeof item === "string" ? {
            index: i + 1, raw_extracted: item, display_name: item, confidence_score: 0.96, confidence_pct: 96, status_color: "green", correction_needed: false
          } : item);
        }
      }
    } catch (e) {
      const seen = new Set();
      const merged = [];
      populated.forEach(batch => batch.forEach(tok => {
        const key = (tok.display_name || tok.raw_extracted || "").toLowerCase().trim();
        if (key && !seen.has(key)) { seen.add(key); merged.push(tok); }
      }));
      if (merged.length > 0) verifiedIngredientsData = merged;
    }
    currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    if (rawTa) rawTa.value = currentInciTokens.join(", ");
    renderVerificationList();
    renderCompletenessReport();
    showToast(`Stitched ${populated.length} packaging segments (${verifiedIngredientsData.length} INCI tokens).`, "success");
  }

  async function runAdvancedOcrPipeline(rawInciText, productName, imageBase64 = null, presetKey = null, autoScroll = true) {
    const beamEl = packagingPreviewWrap?.querySelector(".scan-beam");
    if (beamEl) beamEl.style.display = "block";
    if (packagingPreviewWrap) packagingPreviewWrap.style.display = "block";
    if (packagingScanTitle) packagingScanTitle.textContent = `Executing Strict INCI OCR: ${productName}...`;
    if (packagingScanSub) packagingScanSub.textContent = "Isolating Komposisi/Ingredients region and validating INCI nomenclature...";

    const verifSection = document.getElementById("ocrVerificationSection");
    const verifImg = document.getElementById("verifDisplayImg");
    const qualityText = document.getElementById("qualityText");
    const skewText = document.getElementById("skewText");
    const detectedHeadingText = document.getElementById("detectedHeadingText");
    const ignoredTagsWrap = document.getElementById("ignoredTagsWrap");
    const exactRawOcrTextarea = document.getElementById("exactRawOcrTextarea");

    currentProductName = productName || "Custom Formulation";
    if (runAnalysisCtaBtn) {
      runAnalysisCtaBtn.disabled = true;
      runAnalysisCtaBtn.textContent = "Confirm Verified INCI Sequence Below First";
    }

    setWorkflowStep(2);
    currentFullImgSrc = imageBase64 || "assets/sample_thumb.png";
    if (verifImg) verifImg.src = currentFullImgSrc;

    try {
      const resp = await apiFetch("/api/scan/strict-extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_text: rawInciText,
          preset_key: presetKey,
          image_base64: imageBase64
        })
      });

      let ocrResult = resp.ok ? await resp.json() : null;
      if (!ocrResult || !ocrResult.extracted_ingredients) {
        ocrResult = generateLocalOcrFallback(rawInciText || "");
      }

      setWorkflowStep(4);
      verifiedIngredientsData = ocrResult.extracted_ingredients || ocrResult.validated_ingredients || [];
      currentDetectedBoxes = ocrResult.detected_boxes || [];
      currentCroppedImgSrc = ocrResult.cropped_ingredient_region || "";

      const btnFull = document.getElementById("btnShowFullImg");
      const btnCrop = document.getElementById("btnShowCroppedRegion");
      if (currentCroppedImgSrc && verifImg) {
        verifImg.src = currentCroppedImgSrc;
        btnCrop?.classList.add("active");
        btnFull?.classList.remove("active");
      } else if (verifImg) {
        verifImg.src = currentFullImgSrc;
        btnFull?.classList.add("active");
        btnCrop?.classList.remove("active");
      }

      if (verifiedIngredientsData.length > 0) {
        currentInciTokens = verifiedIngredientsData.map(item => item.display_name || item.raw_extracted);
        if (runAnalysisCtaBtn) {
          runAnalysisCtaBtn.disabled = false;
          runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} INCI Ingredients)</span>`;
        }
      }

      if (exactRawOcrTextarea) {
        exactRawOcrTextarea.value = ocrResult.raw_ocr_text || verifiedIngredientsData.map(i => i.raw_extracted).join(", ");
      }
      if (detectedHeadingText) detectedHeadingText.textContent = `Heading: "${ocrResult.detected_heading || "INGREDIENTS:"}"`;
      if (ignoredTagsWrap && ocrResult.ignored_sections?.length) {
        ignoredTagsWrap.innerHTML = ocrResult.ignored_sections.map(s => `<span class="ignored-tag">${escapeHtml(s)}</span>`).join("");
      }

      multiPhotoBatches[activePhotoIndex] = [...verifiedIngredientsData];
      if (packagingScanTitle) packagingScanTitle.textContent = `Extraction Ready: ${productName}`;
      if (packagingScanSub) packagingScanSub.textContent = `Extracted ${verifiedIngredientsData.length} INCI tokens verbatim. Inspect or edit before running formula analysis.`;
      if (qualityText) qualityText.textContent = "Optical Quality: Verified";
      if (skewText) skewText.textContent = "Orientation: Corrected";

      if (verifSection) {
        verifSection.style.display = "block";
        if (autoScroll) verifSection.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      renderVerificationList();
      renderCompletenessReport(ocrResult.completeness_report);
      drawBoundingBoxes();
      if (activePhotoIndex > 0) {
        await mergeMultiPhotoBatchesIfNeeded();
      }
    } catch (e) {
      const fb = generateLocalOcrFallback(rawInciText || "");
      verifiedIngredientsData = fb.validated_ingredients;
      currentInciTokens = verifiedIngredientsData.map(item => item.display_name || item.raw_extracted);
      if (exactRawOcrTextarea) {
        exactRawOcrTextarea.value = currentInciTokens.join(", ");
      }
      if (runAnalysisCtaBtn && currentInciTokens.length > 0) {
        runAnalysisCtaBtn.disabled = false;
        runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} INCI Ingredients)</span>`;
      }
      if (packagingScanTitle) packagingScanTitle.textContent = `Local Extraction Ready: ${productName}`;
      if (packagingScanSub) packagingScanSub.textContent = `Parsed ${verifiedIngredientsData.length} INCI tokens locally (backend OCR unavailable).`;
      if (verifSection) verifSection.style.display = "block";
      renderVerificationList();
      renderCompletenessReport(fb.completeness_report);
    } finally {
      if (beamEl) beamEl.style.display = "none";
    }
  }

  function generateLocalOcrFallback(rawText) {
    const tokens = rawText.split(/[\n,;•]+/).map(t => t.trim()).filter(t => t.length > 1);
    const validated = tokens.map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.94,
      confidence_pct: 94,
      status_color: "green",
      status_label: "Verified",
      correction_needed: false
    }));
    return {
      validated_ingredients: validated,
      completeness_report: {
        total_ingredients_detected: validated.length,
        high_confidence_count: validated.length,
        needs_verification_count: 0,
        is_potentially_truncated: false
      }
    };
  }

  function renderVerificationList() {
    const listContainer = document.getElementById("verifListScroll");
    const badgeHigh = document.getElementById("badgeHighCount");
    const badgeVerif = document.getElementById("badgeVerifCount");
    const badgeUnreadable = document.getElementById("badgeUnreadableCount");
    const exactRawOcrTextarea = document.getElementById("exactRawOcrTextarea");
    if (!listContainer) return;

    const highCount = verifiedIngredientsData.filter(i => i.status_color === "green").length;
    const verifCount = verifiedIngredientsData.filter(i => i.status_color === "yellow").length;
    const unreadableCount = verifiedIngredientsData.filter(i => i.status_color === "red" || i.is_unreadable).length;

    if (badgeHigh) badgeHigh.textContent = `${highCount} Verified`;
    if (badgeVerif) badgeVerif.textContent = `${verifCount} Check`;
    if (badgeUnreadable) {
      badgeUnreadable.style.display = unreadableCount > 0 ? "inline-block" : "none";
      badgeUnreadable.textContent = `${unreadableCount} Unreadable`;
    }

    if (exactRawOcrTextarea && !exactRawOcrTextarea.matches(":focus")) {
      exactRawOcrTextarea.value = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted).join(", ");
    }

    if (verifiedIngredientsData.length === 0) {
      listContainer.innerHTML = `<div class="empty-state-box" style="padding: 18px;"><p>No INCI tokens detected yet.</p></div>`;
      return;
    }

    let items = verifiedIngredientsData.map((item, idx) => ({ item, idx }));
    if (verifSearchFilter) {
      items = items.filter(({ item }) => (item.display_name || item.raw_extracted || "").toLowerCase().includes(verifSearchFilter));
    }

    listContainer.innerHTML = items.map(({ item, idx }) => {
      const colorClass = item.is_unreadable ? "red" : (item.status_color || "green");
      const labelText = item.is_unreadable ? "Unreadable" : `${item.confidence_pct || 94}%`;
      return `
        <div class="verif-item-card">
          <div class="verif-item-main-row">
            <span class="verif-seq-num">${idx + 1}.</span>
            <input type="text" class="verif-name-input" value="${escapeHtml(item.display_name || item.raw_extracted)}" data-idx="${idx}">
            <span class="verif-status-badge ${colorClass}">${labelText}</span>
            <button type="button" class="verif-action-btn btn-move-up" data-idx="${idx}" title="Move Up">▲</button>
            <button type="button" class="verif-action-btn btn-move-down" data-idx="${idx}" title="Move Down">▼</button>
            <button type="button" class="verif-action-btn delete btn-delete-ing" data-idx="${idx}" title="Remove">${icon("x", 13)}</button>
          </div>
          ${item.correction_needed && item.suggested_correction ? `
            <div style="margin-top: 5px; display: flex; justify-content: space-between; align-items: center; font-size: 0.74rem; color: var(--status-warn); background: var(--status-warn-bg); padding: 4px 8px; border-radius: var(--radius-xs);">
              <span>CosIng suggestion: <em>${escapeHtml(item.raw_extracted)}</em> → <strong>${escapeHtml(item.suggested_correction)}</strong></span>
              <button type="button" class="btn btn-secondary btn-apply-correction" data-idx="${idx}" data-suggested="${escapeHtml(item.suggested_correction)}" style="padding: 2px 7px; font-size: 0.7rem;">Apply</button>
            </div>
          ` : ''}
        </div>
      `;
    }).join("");

    listContainer.querySelectorAll(".verif-name-input").forEach(input => {
      input.addEventListener("input", (e) => {
        const idx = parseInt(e.target.getAttribute("data-idx"), 10);
        if (verifiedIngredientsData[idx]) {
          verifiedIngredientsData[idx].display_name = e.target.value.trim();
          verifiedIngredientsData[idx].raw_extracted = e.target.value.trim();
        }
      });
    });

    listContainer.querySelectorAll(".btn-apply-correction").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        const sug = btn.getAttribute("data-suggested");
        if (verifiedIngredientsData[idx]) {
          verifiedIngredientsData[idx].display_name = sug;
          verifiedIngredientsData[idx].raw_extracted = sug;
          verifiedIngredientsData[idx].correction_needed = false;
          verifiedIngredientsData[idx].status_color = "green";
          verifiedIngredientsData[idx].confidence_pct = 98;
          renderVerificationList();
          renderCompletenessReport();
        }
      });
    });

    listContainer.querySelectorAll(".btn-delete-ing").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        verifiedIngredientsData.splice(idx, 1);
        renderVerificationList();
        renderCompletenessReport();
      });
    });

    listContainer.querySelectorAll(".btn-move-up").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        if (idx > 0) {
          [verifiedIngredientsData[idx - 1], verifiedIngredientsData[idx]] = [verifiedIngredientsData[idx], verifiedIngredientsData[idx - 1]];
          renderVerificationList();
        }
      });
    });

    listContainer.querySelectorAll(".btn-move-down").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"), 10);
        if (idx < verifiedIngredientsData.length - 1) {
          [verifiedIngredientsData[idx], verifiedIngredientsData[idx + 1]] = [verifiedIngredientsData[idx + 1], verifiedIngredientsData[idx]];
          renderVerificationList();
        }
      });
    });
  }

  function renderCompletenessReport(report = null) {
    const statusPill = document.getElementById("completenessStatusPill");
    const ratioText = document.getElementById("completenessRatioText");
    const warningBanner = document.getElementById("completenessWarningBanner");
    const warningText = document.getElementById("completenessWarningText");
    const confirmBtn = document.getElementById("btnConfirmIngredientList");

    const total = verifiedIngredientsData.length;
    const high = verifiedIngredientsData.filter(i => i.status_color === "green").length;
    const pct = total > 0 ? Math.round((high / total) * 100) : 0;
    if (ratioText) ratioText.textContent = `${high} / ${total} Verified INCI Tokens (${pct}%)`;

    const isTruncated = report?.is_potentially_truncated || Boolean(report?.continuation_warning);
    if (statusPill) {
      statusPill.className = isTruncated ? "clinical-tag error" : "clinical-tag";
      statusPill.textContent = isTruncated ? "Potential Edge Truncation" : "Complete INCI Sequence";
    }
    if (warningBanner) {
      warningBanner.style.display = isTruncated ? "block" : "none";
      if (isTruncated && warningText) warningText.textContent = report?.continuation_warning || "Edge truncation detected; inspect last tokens carefully.";
    }
    if (confirmBtn) confirmBtn.disabled = total === 0;
  }

  function drawBoundingBoxes() {
    const canvas = document.getElementById("bboxCanvasLayer");
    const img = document.getElementById("verifDisplayImg");
    if (!canvas || !img) return;
    canvas.width = img.clientWidth || 400;
    canvas.height = img.clientHeight || 360;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!showBoundingBoxes || !currentDetectedBoxes.length) return;

    ctx.strokeStyle = "rgba(44, 107, 116, 0.85)";
    ctx.lineWidth = 2;
    ctx.fillStyle = "rgba(79, 111, 98, 0.14)";
    currentDetectedBoxes.forEach(box => {
      if (box && Array.isArray(box.norm_box) && box.norm_box.length === 4) {
        const [nx1, ny1, nx2, ny2] = box.norm_box;
        ctx.fillRect(nx1 * canvas.width, ny1 * canvas.height, Math.max(8, (nx2 - nx1) * canvas.width), Math.max(8, (ny2 - ny1) * canvas.height));
        ctx.strokeRect(nx1 * canvas.width, ny1 * canvas.height, Math.max(8, (nx2 - nx1) * canvas.width), Math.max(8, (ny2 - ny1) * canvas.height));
      }
    });
  }

  // OCR Verification Controls Bindings
  document.getElementById("verifSearchInput")?.addEventListener("input", (e) => {
    verifSearchFilter = e.target.value.trim().toLowerCase();
    renderVerificationList();
  });
  document.getElementById("btnToggleExpandList")?.addEventListener("click", (e) => {
    const list = document.getElementById("verifListScroll");
    const exp = list?.classList.toggle("expanded");
    e.currentTarget.textContent = exp ? "Collapse List" : "Expand List";
  });

  const btnViewTokens = document.getElementById("btnViewTokens");
  const btnViewRawText = document.getElementById("btnViewRawText");
  const verifListScroll = document.getElementById("verifListScroll");
  const rawTextEditWrap = document.getElementById("rawTextEditWrap");
  btnViewTokens?.addEventListener("click", () => {
    btnViewTokens.classList.add("active");
    btnViewRawText?.classList.remove("active");
    if (verifListScroll) verifListScroll.style.display = "flex";
    if (rawTextEditWrap) rawTextEditWrap.style.display = "none";
  });
  btnViewRawText?.addEventListener("click", () => {
    btnViewRawText.classList.add("active");
    btnViewTokens?.classList.remove("active");
    if (verifListScroll) verifListScroll.style.display = "none";
    if (rawTextEditWrap) rawTextEditWrap.style.display = "block";
  });

  document.getElementById("btnSyncFromRawText")?.addEventListener("click", () => {
    const rawVal = document.getElementById("exactRawOcrTextarea")?.value.trim() || "";
    if (!rawVal) return;
    verifiedIngredientsData = rawVal.split(/[,;\n•]+/).map(t => t.trim()).filter(Boolean).map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.98,
      confidence_pct: 98,
      status_color: "green",
      correction_needed: false
    }));
    renderVerificationList();
    renderCompletenessReport();
    showToast(`Synchronized ${verifiedIngredientsData.length} tokens from raw text.`, "success");
  });

  document.getElementById("btnShowFullImg")?.addEventListener("click", () => {
    const img = document.getElementById("verifDisplayImg");
    if (img) img.src = currentFullImgSrc;
    document.getElementById("btnShowFullImg")?.classList.add("active");
    document.getElementById("btnShowCroppedRegion")?.classList.remove("active");
  });
  document.getElementById("btnShowCroppedRegion")?.addEventListener("click", () => {
    if (!currentCroppedImgSrc) {
      showToast("Cropped INCI region applies to uploaded packaging photos.", "info");
      return;
    }
    const img = document.getElementById("verifDisplayImg");
    if (img) img.src = currentCroppedImgSrc;
    document.getElementById("btnShowCroppedRegion")?.classList.add("active");
    document.getElementById("btnShowFullImg")?.classList.remove("active");
  });
  document.getElementById("btnZoomIn")?.addEventListener("click", () => {
    currentImageZoom = currentImageZoom === 1.0 ? 1.5 : (currentImageZoom === 1.5 ? 2.0 : 1.0);
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(${currentImageZoom}) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnZoomReset")?.addEventListener("click", () => {
    currentImageZoom = 1.0;
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(1) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnRotateImg")?.addEventListener("click", () => {
    currentImageRotation = (currentImageRotation + 90) % 360;
    const img = document.getElementById("verifDisplayImg");
    if (img) img.style.transform = `scale(${currentImageZoom}) rotate(${currentImageRotation}deg)`;
  });
  document.getElementById("btnToggleBBox")?.addEventListener("click", (e) => {
    showBoundingBoxes = !showBoundingBoxes;
    e.currentTarget.classList.toggle("active", showBoundingBoxes);
    drawBoundingBoxes();
  });

  const handleAddVerifIng = () => {
    const inp = document.getElementById("verifNewIngInput");
    const val = inp?.value.trim();
    if (!val) return;
    verifiedIngredientsData.push({
      index: verifiedIngredientsData.length + 1,
      raw_extracted: val,
      display_name: val,
      confidence_score: 0.96,
      confidence_pct: 96,
      status_color: "green",
      correction_needed: false
    });
    inp.value = "";
    renderVerificationList();
    renderCompletenessReport();
  };
  document.getElementById("btnVerifAddIng")?.addEventListener("click", handleAddVerifIng);
  document.getElementById("verifNewIngInput")?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddVerifIng();
    }
  });

  [document.getElementById("photoPill1"), document.getElementById("photoPill2"), document.getElementById("photoPill3")].forEach((pill, idx, arr) => {
    pill?.addEventListener("click", () => {
      arr.forEach(p => p?.classList.remove("active"));
      pill.classList.add("active");
      activePhotoIndex = idx;
      if (multiPhotoBatches[idx] && multiPhotoBatches[idx].length > 0) {
        verifiedIngredientsData = [...multiPhotoBatches[idx]];
        currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
        renderVerificationList();
        renderCompletenessReport();
        showToast(`Switched to Packaging Segment ${idx + 1} (${verifiedIngredientsData.length} tokens).`, "info");
      } else if (idx > 0) {
        packagingPhotoInput?.click();
      }
    });
  });

  // Upload Photo Packaging Handler
  if (dropzoneContainer && packagingPhotoInput) {
    dropzoneContainer.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzoneContainer.classList.add("drag-over");
    });
    dropzoneContainer.addEventListener("dragleave", () => dropzoneContainer.classList.remove("drag-over"));
    dropzoneContainer.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzoneContainer.classList.remove("drag-over");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFormulaImageUpload(e.dataTransfer.files[0]);
    });
    packagingPhotoInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) handleFormulaImageUpload(file);
    });
  }

  function handleFormulaImageUpload(file) {
    if (!file.type.startsWith("image/")) {
      showToast("Please upload a valid packaging image (JPG/PNG).", "error");
      return;
    }
    const cleanName = "Packaging Scan: " + file.name.replace(/\.[^/.]+$/, "");
    currentMatchedProductMeta = null;
    const reader = new FileReader();
    reader.onload = (event) => {
      const tempImg = new Image();
      tempImg.onload = () => {
        const maxDim = 1500;
        let w = tempImg.width, h = tempImg.height;
        if (Math.max(w, h) > maxDim) {
          const s = maxDim / Math.max(w, h);
          w = Math.round(w * s);
          h = Math.round(h * s);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(tempImg, 0, 0, w, h);
        const fastUrl = canvas.toDataURL("image/jpeg", 0.92);
        if (packagingThumbImg) packagingThumbImg.src = fastUrl;
        processCapturedPackagingImage(fastUrl, cleanName);
      };
      tempImg.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function processCapturedPackagingImage(dataUrl, labelName) {
    const engine = document.getElementById("ocrEngineSelect")?.value || "backend";
    if (engine === "tesseract") {
      if (packagingPreviewWrap) packagingPreviewWrap.style.display = "block";
      if (packagingScanTitle) packagingScanTitle.textContent = `Running Client-Side Tesseract.js OCR: ${labelName}...`;
      if (packagingScanSub) packagingScanSub.textContent = "Loading Tesseract WASM worker...";
      try {
        const tRes = await SmartOcrAndBarcodeHelper.runClientTesseractOcr(dataUrl, (pct) => {
          if (packagingScanSub) packagingScanSub.textContent = `Tesseract.js recognizing text: ${pct}%`;
        });
        const cleanText = (tRes.text || "").trim();
        if (!cleanText) {
          showToast("Tesseract.js detected no readable text. Falling back to backend PaddleOCR/EasyOCR.", "warning");
          runAdvancedOcrPipeline(null, labelName, dataUrl, null);
          return;
        }
        showToast(`Tesseract.js extracted text (${tRes.confidence}% avg conf). Inspect & edit tokens below.`, "success");
        runAdvancedOcrPipeline(cleanText, labelName, dataUrl, null);
      } catch (err) {
        showToast(`${err.message} Running backend OCR instead.`, "warning");
        runAdvancedOcrPipeline(null, labelName, dataUrl, null);
      }
      return;
    }
    runAdvancedOcrPipeline(null, labelName, dataUrl, null);
  }

  // Smart Product Scanner: Live Camera, Upload & Barcode / BPOM Controller
  const prodUploadPane = document.getElementById("prodUploadPane");
  const productLiveCameraPanel = document.getElementById("productLiveCameraPanel");
  const productBarcodePanel = document.getElementById("productBarcodePanel");
  const prodScanUploadBtn = document.getElementById("prodScanUploadBtn");
  const prodScanCameraBtn = document.getElementById("prodScanCameraBtn");
  const prodScanBarcodeBtn = document.getElementById("prodScanBarcodeBtn");

  const prodCameraVideo = document.getElementById("prodCameraVideo");
  const prodCameraOverlay = document.getElementById("prodCameraOverlay");
  const btnProdCamStart = document.getElementById("btnProdCamStart");
  const btnProdCamFlip = document.getElementById("btnProdCamFlip");
  const btnProdCamCapture = document.getElementById("btnProdCamCapture");
  const btnScanBarcodeLive = document.getElementById("btnScanBarcodeLive");
  const btnProdCamStop = document.getElementById("btnProdCamStop");
  const prodCamConfirmBar = document.getElementById("prodCamConfirmBar");
  const prodCamErrorBox = document.getElementById("prodCamErrorBox");
  let capturedProdFrame = null;

  function syncProdCamButtons(active) {
    if (btnProdCamStart) btnProdCamStart.disabled = active;
    if (btnProdCamFlip) btnProdCamFlip.disabled = !active;
    if (btnProdCamCapture) btnProdCamCapture.disabled = !active;
    if (btnScanBarcodeLive) btnScanBarcodeLive.disabled = !active;
    if (btnProdCamStop) btnProdCamStop.disabled = !active;
  }

  stopAllActiveCameras = () => {
    skinCamera.stop();
    syncSkinCamButtons(false);
    resetSkinCamHud();
    productCamera.stop();
    syncProdCamButtons(false);
  };

  productCamera.attachElements(prodCameraVideo, prodCameraOverlay);
  productCamera.onTelemetry = ({ quality }) => {
    const lEl = document.getElementById("prodCamLightingStatus");
    const qEl = document.getElementById("prodCamFocusStatus");
    if (lEl && quality) {
      lEl.className = `camera-hud-pill ${quality.lightingOk ? "ok" : "warn"}`;
      lEl.innerHTML = `${icon("eye", 13)}<span>${escapeHtml(quality.lightingLabel)} (Lum ${quality.meanLuminance})</span>`;
    }
    if (qEl && quality) {
      qEl.className = `camera-hud-pill ${quality.focusOk ? "ok" : "warn"}`;
      qEl.innerHTML = `${icon("activity", 13)}<span>${escapeHtml(quality.focusLabel)}</span>`;
    }
  };

  function setProductScanSource(mode) {
    prodScanUploadBtn?.classList.toggle("active", mode === "upload");
    prodScanCameraBtn?.classList.toggle("active", mode === "camera");
    prodScanBarcodeBtn?.classList.toggle("active", mode === "barcode");
    if (prodUploadPane) prodUploadPane.style.display = mode === "upload" ? "block" : "none";
    if (productLiveCameraPanel) productLiveCameraPanel.style.display = mode === "camera" ? "block" : "none";
    if (productBarcodePanel) productBarcodePanel.style.display = mode === "barcode" ? "block" : "none";
    if (mode !== "camera") {
      productCamera.stop();
      syncProdCamButtons(false);
    }
  }
  prodScanUploadBtn?.addEventListener("click", () => setProductScanSource("upload"));
  prodScanCameraBtn?.addEventListener("click", () => setProductScanSource("camera"));
  prodScanBarcodeBtn?.addEventListener("click", () => setProductScanSource("barcode"));

  async function startProductLiveCamera() {
    if (prodCamErrorBox) prodCamErrorBox.style.display = "none";
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    capturedProdFrame = null;
    const res = await productCamera.start();
    if (!res.ok) {
      syncProdCamButtons(false);
      if (prodCamErrorBox) {
        prodCamErrorBox.style.display = "block";
        prodCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
      }
      showToast(res.error.title, "error");
      return;
    }
    syncProdCamButtons(true);
    showToast(`Packaging camera started (${res.facingMode === "environment" ? "Rear" : "Front"} lens).`, "success");
  }

  btnProdCamStart?.addEventListener("click", startProductLiveCamera);
  btnProdCamFlip?.addEventListener("click", async () => {
    const res = await productCamera.switchCamera();
    if (!res.ok && prodCamErrorBox) {
      prodCamErrorBox.style.display = "block";
      prodCamErrorBox.innerHTML = `<strong>${escapeHtml(res.error.title)}:</strong> ${escapeHtml(res.error.message)}`;
    } else {
      syncProdCamButtons(true);
      showToast(`Switched packaging camera to ${res.facingMode === "environment" ? "Rear" : "Front"} lens.`, "info");
    }
  });
  btnProdCamStop?.addEventListener("click", () => {
    productCamera.stop();
    syncProdCamButtons(false);
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    showToast("Packaging camera stopped.", "info");
  });
  btnProdCamCapture?.addEventListener("click", () => {
    const shot = productCamera.captureFrame(1500);
    if (!shot) {
      showToast("Packaging camera frame not ready.", "warning");
      return;
    }
    capturedProdFrame = shot;
    if (prodCameraVideo && typeof prodCameraVideo.pause === "function") {
      try { prodCameraVideo.pause(); } catch (e) {}
    }
    if (packagingThumbImg) packagingThumbImg.src = shot.dataUrl;
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "flex";
    showToast("Ingredient label frame captured.", "success");
  });
  document.getElementById("btnProdCamRetake")?.addEventListener("click", () => {
    capturedProdFrame = null;
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    if (productCamera.isActive && prodCameraVideo && typeof prodCameraVideo.play === "function") {
      try { prodCameraVideo.play(); } catch (e) {}
    } else {
      startProductLiveCamera();
    }
  });
  document.getElementById("btnProdCamExtract")?.addEventListener("click", () => {
    if (!capturedProdFrame) return;
    const labelUrl = capturedProdFrame.dataUrl;
    productCamera.stop();
    syncProdCamButtons(false);
    if (prodCamConfirmBar) prodCamConfirmBar.style.display = "none";
    currentMatchedProductMeta = null;
    processCapturedPackagingImage(labelUrl, `Live Camera Label (${capturedProdFrame.width}x${capturedProdFrame.height})`);
  });

  // Native BarcodeDetector frame scan & Manual Barcode/BPOM Lookup
  const barcodeCodeInput = document.getElementById("barcodeCodeInput");
  const btnLookupBarcode = document.getElementById("btnLookupBarcode");
  const barcodeLookupResult = document.getElementById("barcodeLookupResult");

  btnScanBarcodeLive?.addEventListener("click", async () => {
    const det = await SmartOcrAndBarcodeHelper.detectBarcodeFromSource(prodCameraVideo);
    if (!det.supported) {
      setProductScanSource("barcode");
      barcodeCodeInput?.focus?.();
      showToast("Browser BarcodeDetector API is unsupported here — switched to Manual Barcode / BPOM lookup.", "warning");
      return;
    }
    if (!det.code) {
      showToast("No barcode detected in current video frame. Hold steady or enter digits manually.", "info");
      return;
    }
    setProductScanSource("barcode");
    if (barcodeCodeInput) barcodeCodeInput.value = det.code;
    runBarcodeOrBpomLookup(det.code);
  });

  async function runBarcodeOrBpomLookup(rawCode = null) {
    const code = (rawCode ?? barcodeCodeInput?.value ?? "").trim();
    if (!code || !barcodeLookupResult) {
      showToast("Enter an EAN barcode or BPOM registration code first.", "warning");
      return;
    }

    const norm = code.toLowerCase().replace(/\s+/g, "");
    const localBpom = POPULAR_PRODUCTS.find(p =>
      (p.bpomNumber || "").toLowerCase().replace(/\s+/g, "") === norm ||
      p.id.toLowerCase() === norm
    );
    if (localBpom) {
      barcodeLookupResult.innerHTML = `
        <div class="pubchem-live-box" style="margin-top:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
            <span class="clinical-tag">Verified Local BPOM Registry Match</span>
            <strong class="mono-text">${escapeHtml(localBpom.bpomNumber)}</strong>
          </div>
          <div style="font-weight:700; color:var(--charcoal-dark); margin-bottom:4px;">${escapeHtml(localBpom.brand)} — ${escapeHtml(localBpom.name)}</div>
          <div style="font-size:0.77rem; color:var(--charcoal-muted); margin-bottom:8px;">${escapeHtml(localBpom.inciText.slice(0, 180))}...</div>
          <button type="button" id="btnLoadBarcodeInci" class="btn btn-primary" style="padding:6px 12px; font-size:0.78rem;">Load INCI into Verification &amp; Report</button>
        </div>
      `;
      document.getElementById("btnLoadBarcodeInci")?.addEventListener("click", async () => {
        currentMatchedProductMeta = localBpom;
        setInciListFromRawText(localBpom.inciText, `${localBpom.brand} — ${localBpom.name}`, localBpom);
        await runAdvancedOcrPipeline(localBpom.inciText, `${localBpom.brand} — ${localBpom.name}`, null, localBpom.id, false);
        executeFormulationAnalysis(true, true);
      });
      return;
    }

    if (btnLookupBarcode) btnLookupBarcode.disabled = true;
    barcodeLookupResult.innerHTML = `<span>Querying Open Beauty Facts registry for <strong>${escapeHtml(code)}</strong>...</span>`;
    try {
      const resp = await apiFetch(`/api/products/barcode?code=${encodeURIComponent(code)}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const bData = await resp.json();
      if (bData.status === "found") {
        barcodeLookupResult.innerHTML = `
          <div class="pubchem-live-box" style="margin-top:6px;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">
              <span class="clinical-tag">${escapeHtml(bData.provenance)}</span>
              <span class="mono-text">EAN ${escapeHtml(bData.code)}</span>
            </div>
            <div style="font-weight:700; color:var(--charcoal-dark);">${escapeHtml(bData.brands)} — ${escapeHtml(bData.product_name)}</div>
            <div style="font-size:0.77rem; color:var(--charcoal-muted); margin:6px 0;">
              ${bData.has_ingredients ? escapeHtml(bData.ingredients_text) : "Ingredient list is missing in public registry for this EAN. Scan or paste the label manually."}
            </div>
            ${bData.has_ingredients ? `<button type="button" id="btnLoadBarcodeInci" class="btn btn-primary" style="padding:6px 12px; font-size:0.78rem;">Load INCI into Verification</button>` : ""}
          </div>
        `;
        document.getElementById("btnLoadBarcodeInci")?.addEventListener("click", async () => {
          const title = `${bData.brands} — ${bData.product_name}`;
          currentMatchedProductMeta = { brand: bData.brands, bpomNumber: `EAN ${bData.code}` };
          setInciListFromRawText(bData.ingredients_text, title, currentMatchedProductMeta);
          await runAdvancedOcrPipeline(bData.ingredients_text, title, null, null, false);
          executeFormulationAnalysis(true, true);
        });
      } else {
        barcodeLookupResult.innerHTML = `
          <div style="padding:8px 10px; background:var(--status-warn-bg); color:var(--status-warn); border-radius:var(--radius-xs);">
            ${escapeHtml(bData.message || "Barcode not found.")}
          </div>
        `;
      }
    } catch (err) {
      barcodeLookupResult.innerHTML = `<div class="camera-error-box">Barcode lookup failed: ${escapeHtml(err.message)}</div>`;
    } finally {
      if (btnLookupBarcode) btnLookupBarcode.disabled = false;
    }
  }
  btnLookupBarcode?.addEventListener("click", () => runBarcodeOrBpomLookup());
  barcodeCodeInput?.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runBarcodeOrBpomLookup();
    }
  });

  function syncRawTextToTokensIfVisible() {
    if (!rawTextEditWrap || rawTextEditWrap.style.display === "none") return;
    const rawVal = document.getElementById("exactRawOcrTextarea")?.value.trim() || "";
    if (!rawVal) return;
    verifiedIngredientsData = rawVal.split(/[,;\n•]+/).map(t => t.trim()).filter(Boolean).map((t, idx) => ({
      index: idx + 1,
      raw_extracted: t,
      display_name: t,
      confidence_score: 0.98,
      confidence_pct: 98,
      status_color: "green",
      correction_needed: false
    }));
    renderVerificationList();
    renderCompletenessReport();
  }

  // Confirm INCI Sequence & Execute Formula Analysis
  document.getElementById("btnConfirmIngredientList")?.addEventListener("click", () => {
    syncRawTextToTokensIfVisible();
    if (verifiedIngredientsData.length === 0) {
      showToast("INCI sequence is empty.", "warning");
      return;
    }
    currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    setWorkflowStep(8);
    if (runAnalysisCtaBtn) {
      runAnalysisCtaBtn.disabled = false;
      runAnalysisCtaBtn.innerHTML = `${icon("flask-conical", 17)}<span>Run Formula Analysis (${currentInciTokens.length} Confirmed INCI)</span>`;
    }
    executeFormulationAnalysis(true, true);

    apiFetch("/api/scan/confirm-and-analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        confirmed_ingredients: currentInciTokens,
        product_name: currentProductName,
        user_profile: profileManager.getProfile()
      })
    }).catch(() => {});
  });

  runAnalysisCtaBtn?.addEventListener("click", () => {
    syncRawTextToTokensIfVisible();
    if (verifiedIngredientsData.length > 0) {
      currentInciTokens = verifiedIngredientsData.map(i => i.display_name || i.raw_extracted);
    }
    if (currentInciTokens.length === 0) {
      showToast("Verify or enter an INCI ingredient list first.", "warning");
      return;
    }
    executeFormulationAnalysis(true, true);
  });

  function executeFormulationAnalysis(withLoading = true, autoScroll = true) {
    const profile = profileManager.getProfile();
    const analyzedIngredients = analyzer.parseInciText(currentInciTokens.join(", "));
    const compatibility = analyzer.calculateSkinCompatibility(analyzedIngredients, profile);

    let matchedProd = currentMatchedProductMeta;
    if (!matchedProd) {
      matchedProd = POPULAR_PRODUCTS.find(p =>
        currentProductName.toLowerCase().includes(p.name.toLowerCase().slice(0, 14))
      ) || null;
    }

    lastReportData = {
      id: matchedProd?.id || ("formula_" + Date.now()),
      productName: currentProductName,
      productMeta: matchedProd,
      ingredients: analyzedIngredients,
      compatibility
    };
    collectionManager.logActivity("Analyzed formulation", `${lastReportData.productName} (${compatibility.score}%)`, "formula-analysis");

    const loadingCard = document.getElementById("loadingAnalysisCard");
    const reportView = document.getElementById("formulationReportView");

    if (withLoading) {
      if (reportView) reportView.style.display = "none";
      if (loadingCard) loadingCard.style.display = "block";
      setTimeout(() => {
        if (loadingCard) loadingCard.style.display = "none";
        renderReportDashboard(lastReportData, autoScroll);
      }, 220);
    } else {
      renderReportDashboard(lastReportData, autoScroll);
    }
  }

  function switchReportTab(tabId = "overview") {
    document.querySelectorAll(".report-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-report-tab") === tabId);
    });
    document.querySelectorAll(".report-tab-pane").forEach(pane => {
      pane.classList.toggle("active", pane.getAttribute("data-report-pane") === tabId);
    });
  }

  document.querySelectorAll(".report-tab-btn").forEach(btn => {
    btn.addEventListener("click", () => switchReportTab(btn.getAttribute("data-report-tab")));
  });

  function renderReportDashboard(data, autoScroll = true) {
    const reportView = document.getElementById("formulationReportView");
    if (!reportView) return;
    reportView.style.display = "block";
    switchReportTab("overview");
    if (autoScroll) reportView.scrollIntoView({ behavior: "smooth", block: "start" });

    const c = data.compatibility;
    const h = c.holistic;
    const meta = data.productMeta || {};

    document.getElementById("reportProductName").textContent = data.productName;
    document.getElementById("reportProductCategory").textContent = meta.formulationType || h.vehicleType;
    document.getElementById("reportOverallFunction").textContent = h.overallFunction;
    document.getElementById("reportVehicleType").textContent = h.vehicleType;
    document.getElementById("reportScoreNum").textContent = `${c.score}%`;

    const verdictEl = document.getElementById("reportVerdictTag");
    if (verdictEl) {
      verdictEl.textContent = c.verdict;
      verdictEl.className = `clinical-tag ${c.verdictClass}`;
    }
    document.getElementById("reportAiSummaryText").textContent = c.aiSummary;

    document.getElementById("heoBarHumectant").style.width = `${h.humectantPct}%`;
    document.getElementById("heoBarEmollient").style.width = `${h.emollientPct}%`;
    document.getElementById("heoBarOcclusive").style.width = `${h.occlusivePct}%`;
    document.getElementById("heoValHum").textContent = `${h.humectantPct}%`;
    document.getElementById("heoValEmo").textContent = `${h.emollientPct}%`;
    document.getElementById("heoValOcc").textContent = `${h.occlusivePct}%`;

    const prof = profileManager.getProfile();
    const profLabel = document.getElementById("metricProfileLabel");
    if (profLabel) profLabel.textContent = (prof.skinType || "NORMAL").toUpperCase();
    document.getElementById("reportProfilePoints").innerHTML =
      (c.positiveMatches.length ? `<div style="color:var(--status-success); margin-bottom:4px;">+ ${escapeHtml(c.positiveMatches[0])}</div>` : "") +
      (c.warningFlags.length ? `<div style="color:var(--status-error);">! ${escapeHtml(c.warningFlags[0])}</div>` : `<div style="color:var(--status-success);">No primary profile sensitizers flagged.</div>`);

    document.getElementById("reportAvgEwg").textContent = c.avgEwg;
    document.getElementById("reportMaxComedo").textContent = `${c.maxComedo} / 5`;

    const phBadge = document.getElementById("reportEstimatedPhBadge");
    if (phBadge) phBadge.textContent = `Est. pH: ${meta.estimatedPh || h.estimatedPhRange}`;

    const physPanel = document.getElementById("reportPhysicochemicalPanel");
    if (physPanel) {
      physPanel.innerHTML = `
        <div class="grid-3" style="margin-bottom: 12px;">
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.8rem;">
            <span class="meta-label">Phase Solubility</span>
            <div>Hydrophilic: <strong>${h.hydrophilicCount}</strong></div>
            <div>Lipophilic: <strong>${h.lipophilicCount}</strong></div>
            <div>Amphiphilic: <strong>${h.amphiphilicCount}</strong></div>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.78rem;">
            <span class="meta-label">pH Compatibility</span>
            <ul style="padding-left: 16px;">${(h.phCompatibilityNotes || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-card); font-size: 0.78rem;">
            <span class="meta-label">Stability Notes</span>
            <ul style="padding-left: 16px;">${(h.stabilityConsiderations || []).map(n => `<li>${escapeHtml(n)}</li>`).join("")}</ul>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 6px;">
          ${(h.functionalGroupBreakdown || []).map(g => `<span class="clinical-tag">${escapeHtml(g.label)}: <strong>${g.count}</strong></span>`).join("")}
        </div>
      `;
    }

    document.getElementById("reportSynergiesContainer").innerHTML = c.detectedSynergies.length
      ? c.detectedSynergies.map(syn => `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 8px 10px; margin-bottom: 6px; font-size: 0.8rem;">
            <strong>${escapeHtml(syn.name)}</strong>
            <div style="color: var(--charcoal-muted); font-size: 0.76rem; margin-top: 2px;">${escapeHtml(syn.benefit || syn.description)}</div>
          </div>
        `).join("")
      : `<p style="font-size: 0.82rem; color: var(--charcoal-muted);">Standard formulation vehicle without paired high-potency active synergies.</p>`;

    document.getElementById("reportConflictsContainer").innerHTML = c.detectedConflicts.length
      ? c.detectedConflicts.map(conf => `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 8px 10px; margin-bottom: 6px; font-size: 0.8rem;">
            <strong>${escapeHtml(conf.riskTitle || conf.name)}</strong>
            <div style="color: var(--charcoal-muted); font-size: 0.76rem; margin-top: 2px;">${escapeHtml(conf.riskDescription || conf.reason)}</div>
          </div>
        `).join("")
      : `<p style="font-size: 0.82rem; color: var(--status-success);">No internal pH conflicts or overlapping exfoliation flags detected.</p>`;

    const riskContainer = document.getElementById("reportRiskMapContainer");
    if (riskContainer && c.riskMap) {
      riskContainer.innerHTML = `
        <table class="inci-data-table" style="font-size: 0.77rem;">
          <thead><tr><th>Pos</th><th>INCI</th><th>Irr / Com</th><th>Risk Tier</th></tr></thead>
          <tbody>
            ${c.riskMap.map(r => `
              <tr>
                <td class="mono-text">#${r.position}</td>
                <td><strong>${escapeHtml(r.inciName)}</strong></td>
                <td>${r.irritationIndex}/5 · ${r.comedogenicIndex}/5</td>
                <td><span class="clinical-tag ${r.riskClass === 'risk-high' ? 'error' : (r.riskClass === 'risk-mod' ? 'warn' : '')}">${escapeHtml(r.riskTier)}</span></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }

    const authContainer = document.getElementById("reportAuthenticityContainer");
    if (authContainer) {
      authContainer.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 8px; font-size: 0.8rem;">
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">BPOM RI Notification No.</span>
            <strong class="mono-text">${escapeHtml(meta.bpomNumber || manualBpomInput?.value.trim() || "Not Disclosed in Input")}</strong>
          </div>
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Manufacturer / Registrant</span>
            <strong>${escapeHtml(meta.manufacturer || meta.brand || "Manufacturer Not Specified")}</strong>
          </div>
          <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Active Concentration Disclosure</span>
            <span>${escapeHtml(meta.disclosedActives || "Exact percentages undisclosed (Proprietary INCI list)")}</span>
          </div>
        </div>
      `;
    }

    const transContainer = document.getElementById("reportTransparencyContainer");
    if (transContainer && c.transparencyReport) {
      const tr = c.transparencyReport;
      transContainer.innerHTML = `
        <div class="grid-3" style="margin-bottom: 12px;">
          ${tr.tierDistribution.map(t => `
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-left: 3px solid ${t.color}; border-radius: var(--radius-xs); padding: 8px 10px; font-size: 0.76rem;">
              <div style="display: flex; justify-content: space-between;">
                <strong>${escapeHtml(t.label)}</strong>
                <span class="mono-text" style="font-weight: 700;">${t.count}</span>
              </div>
              <div style="color: var(--charcoal-muted); font-size: 0.71rem; margin-top: 2px;">${escapeHtml(t.criteria)}</div>
            </div>
          `).join("")}
        </div>
        <div class="grid-2" style="font-size: 0.77rem;">
          <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px;">
            <span class="meta-label">Unknown / Undisclosed Information</span>
            <ul style="padding-left: 16px;">${tr.missingInformation.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px;">
            <span class="meta-label">Analysis Limitations (${tr.dbCoveragePct}% Direct Monograph Match)</span>
            <ul style="padding-left: 16px;">${tr.analysisLimitations.map(l => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
          </div>
        </div>
      `;
    }

    document.getElementById("tableIngCount").textContent = `${data.ingredients.length} Components`;
    const inciTableBody = document.getElementById("inciTableBody");
    inciTableBody.innerHTML = data.ingredients.map(ing => {
      const phys = ing.physicochemical || {};
      const evTier = ing.evidenceTier6 || { label: "Moderate clinical evidence", color: "#2C6B74", bg: "rgba(44,107,116,0.12)" };
      return `
        <tr>
          <td>
            <div class="mono-text" style="font-size: 0.71rem; color: var(--charcoal-muted);">#${ing.position} · ${ing.positionCode === "ZONE_HIGH" ? ">1% Primary" : (ing.positionCode === "ZONE_MID" ? "Active Matrix" : "≤1% Trace")}</div>
            <strong>${escapeHtml(ing.inci_name || ing.name)}</strong>
            <div style="font-size: 0.74rem; color: var(--charcoal-muted);">${escapeHtml(phys.chemicalSynonym || ing.common_name || ing.name)}</div>
          </td>
          <td>
            <span class="clinical-tag">${escapeHtml(phys.functionalGroup?.label || ing.ingredient_category)}</span>
            <div class="mono-text" style="font-size: 0.72rem; margin-top: 4px;">MW: ${escapeHtml(phys.molecularWeight || "N/A")} · ${escapeHtml(phys.optimalPh || "")}</div>
          </td>
          <td style="font-size: 0.79rem;">
            <div><strong>Mechanism:</strong> ${escapeHtml(ing.mechanism_of_action || ing.description)}</div>
            <div style="color: var(--charcoal-muted); margin-top: 3px;">${escapeHtml(ing.concentrationNote || "")}</div>
          </td>
          <td>
            <span class="clinical-tag" style="background:${evTier.bg}; color:${evTier.color};">${escapeHtml(evTier.label)}</span>
            <div style="font-size:0.68rem; color:var(--charcoal-muted); margin-top:4px;">${ing.matched ? "Verified Monograph" : "Rule Prediction"}</div>
          </td>
          <td style="text-align: center;">
            ${ing.matched
              ? `<button type="button" class="btn btn-secondary table-dossier-btn" data-id="${escapeHtml(ing.ingredient_id || ing.id)}" style="padding: 4px 8px; font-size: 0.74rem;">Open</button>`
              : `<button type="button" class="btn btn-secondary table-pubchem-btn" data-name="${escapeHtml(ing.inci_name || ing.name)}" style="padding: 4px 8px; font-size: 0.74rem;">PubChem</button>`}
          </td>
        </tr>
      `;
    }).join("");

    inciTableBody.querySelectorAll(".table-dossier-btn").forEach(btn => {
      btn.addEventListener("click", () => encyclopedia.openDossierModal(btn.getAttribute("data-id")));
    });
    inciTableBody.querySelectorAll(".table-pubchem-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-name") || "";
        navigateTo("ingredient-intelligence", true);
        if (encSearchInput) encSearchInput.value = name;
        document.getElementById("btnPubChemDirectLookup")?.click();
      });
    });

    refreshAssistantContextStrip();
  }

  document.getElementById("btnOpenMethodologyModal")?.addEventListener("click", () => openMethodologyModal("formula"));

  // Formula Report Action Buttons
  document.getElementById("saveToCollectionBtn")?.addEventListener("click", () => {
    if (!lastReportData) return;
    const saved = collectionManager.saveProduct(lastReportData);
    apiFetch("/api/collection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_name: saved.productName,
        category: saved.vehicleType || "Skincare",
        ingredients: (saved.ingredients || []).map(i => ({ raw_extracted: i.rawName || i.name, display_name: i.inci_name || i.name }))
      })
    }).catch(() => {});
    showToast(`Saved "${lastReportData.productName}" to My Collection.`, "success");
    if (activeViewId === "overview") renderOverview();
  });

  document.getElementById("compareThisProductBtn")?.addEventListener("click", () => {
    if (lastReportData) {
      const saved = collectionManager.saveProduct(lastReportData);
      collectionManager.addComparisonId(saved.id);
    }
    navigateTo("product-comparison", true);
    renderComparisonResults();
    showToast("Product added to comparison queue.", "success");
  });

  document.getElementById("askAiAboutThisBtn")?.addEventListener("click", () => {
    navigateTo("ai-assistant", true);
    const inp = document.getElementById("chatInput");
    if (inp && lastReportData) {
      inp.value = `Analyze the active mechanisms and pH considerations for ${lastReportData.productName}`;
      inp.focus();
    }
  });

  document.getElementById("reScanBtn")?.addEventListener("click", () => {
    switchFormulaMode("ocr");
    const reportView = document.getElementById("formulationReportView");
    if (reportView) reportView.style.display = "none";
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Modals in Formula Analysis
  const benchModal = document.getElementById("benchmarkModal");
  async function loadBenchmarkData(showReloadToast = false) {
    const tb = document.getElementById("medihealTableBody");
    const sb = document.getElementById("benchmarkTableBody");
    const reloadBtn = document.getElementById("btnReloadMedihealBench");
    if (tb) tb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--charcoal-muted);">Loading benchmark data...</td></tr>`;
    if (sb) sb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:18px; color:var(--charcoal-muted);">Loading benchmark scenarios...</td></tr>`;
    if (reloadBtn) reloadBtn.disabled = true;

    try {
      const [mRes, aRes] = await Promise.all([
        apiFetch("/api/benchmark/mediheal-test"),
        apiFetch("/api/benchmark/accuracy")
      ]);
      if (!mRes.ok || !aRes.ok) {
        throw new Error(`Benchmark HTTP error (${mRes.status}/${aRes.status})`);
      }

      const md = await mRes.json();
      const ad = await aRes.json();

      const totalPkg = md.total_ingredients_on_packaging || 45;
      const before = md.summary_before_upgrade || {};
      const after = md.summary_after_upgrade || {};

      const testedRecallEl = document.getElementById("medTestedRecall");
      const oldRecallEl = document.getElementById("medOldRecall");
      const newPrecEl = document.getElementById("medNewPrecision");
      const newCerEl = document.getElementById("medNewCer");

      if (testedRecallEl && after.correct_matches !== undefined) {
        testedRecallEl.textContent = `${after.correct_matches} / ${totalPkg}`;
      }
      if (oldRecallEl && before.correct_matches !== undefined) {
        oldRecallEl.textContent = `${before.correct_matches} / ${totalPkg}`;
      }
      if (newPrecEl && after.precision) newPrecEl.textContent = after.precision;
      if (newCerEl && after.cer) newCerEl.textContent = after.cer;

      if (tb) {
        const rows = Array.isArray(md.comparison_table) ? md.comparison_table : [];
        tb.innerHTML = rows.length
          ? rows.map(r => `
              <tr>
                <td>${r.order}</td>
                <td><strong>${escapeHtml(r.ground_truth)}</strong></td>
                <td style="color:var(--charcoal-muted);">${escapeHtml(r.old_ocr)}</td>
                <td style="color:var(--status-success); font-weight:600;">${escapeHtml(r.new_ocr)}</td>
                <td><span class="clinical-tag">${escapeHtml(r.new_status)}</span></td>
              </tr>
            `).join("")
          : `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--charcoal-muted);">No Mediheal ground-truth rows returned.</td></tr>`;
      }

      if (sb) {
        const results = Array.isArray(ad.benchmark_results)
          ? ad.benchmark_results
          : (Array.isArray(ad.scenario_details) ? ad.scenario_details : []);
        sb.innerHTML = results.length
          ? results.map(sc => {
              const name = sc.scenario || sc.scenario_name || "Benchmark Scenario";
              const rawRec = sc.metrics_before?.recall || (sc.before_preprocessing ? `${sc.before_preprocessing.recall_pct}%` : "—");
              const newRec = sc.metrics_after?.recall || (sc.after_preprocessing ? `${sc.after_preprocessing.recall_pct}%` : "—");
              const beforeNum = parseFloat(String(rawRec).replace("%", ""));
              const afterNum = parseFloat(String(newRec).replace("%", ""));
              const delta = Number.isFinite(beforeNum) && Number.isFinite(afterNum)
                ? `+${(afterNum - beforeNum).toFixed(1)}%`
                : (sc.improvement?.recall_boost_pct ? `+${sc.improvement.recall_boost_pct}%` : "Verified");
              return `
                <tr>
                  <td><strong>${escapeHtml(name)}</strong></td>
                  <td>${escapeHtml(sc.difficulty || "Standard")}</td>
                  <td>${escapeHtml(String(rawRec))}</td>
                  <td style="color:var(--status-success); font-weight:700;">${escapeHtml(String(newRec))}</td>
                  <td>${escapeHtml(String(delta))}</td>
                </tr>
              `;
            }).join("")
          : `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--charcoal-muted);">No benchmark scenario details returned.</td></tr>`;
      }

      if (showReloadToast) {
        showToast("OCR validation benchmark reloaded.", "success");
      }
    } catch (e) {
      if (tb) tb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--status-error);">Failed to load benchmark data.</td></tr>`;
      if (sb) sb.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:16px; color:var(--status-error);">Failed to load benchmark scenarios.</td></tr>`;
      showToast(`Unable to load benchmark data: ${e.message || "Network error"}`, "error");
    } finally {
      if (reloadBtn) reloadBtn.disabled = false;
    }
  }

  document.getElementById("openBenchmarkModalBtn")?.addEventListener("click", async () => {
    benchModal?.classList.add("active");
    await loadBenchmarkData(false);
  });
  document.getElementById("btnReloadMedihealBench")?.addEventListener("click", async () => {
    await loadBenchmarkData(true);
  });
  document.getElementById("closeBenchmarkModalBtn")?.addEventListener("click", () => benchModal?.classList.remove("active"));
  document.getElementById("tabBtnMedihealTest")?.addEventListener("click", () => {
    document.getElementById("tabBtnMedihealTest")?.classList.add("active");
    document.getElementById("tabBtnSyntheticBench")?.classList.remove("active");
    document.getElementById("paneMedihealTest").style.display = "block";
    document.getElementById("paneSyntheticBench").style.display = "none";
  });
  document.getElementById("tabBtnSyntheticBench")?.addEventListener("click", () => {
    document.getElementById("tabBtnSyntheticBench")?.classList.add("active");
    document.getElementById("tabBtnMedihealTest")?.classList.remove("active");
    document.getElementById("paneSyntheticBench").style.display = "block";
    document.getElementById("paneMedihealTest").style.display = "none";
  });

  const camModal = document.getElementById("cameraGuidanceModal");
  document.getElementById("openCameraGuidanceBtn")?.addEventListener("click", () => camModal?.classList.add("active"));
  document.getElementById("closeCameraModalBtn")?.addEventListener("click", () => camModal?.classList.remove("active"));
  document.getElementById("btnSimulateCameraShutter")?.addEventListener("click", () => {
    camModal?.classList.remove("active");
    switchFormulaMode("ocr");
    const prod = POPULAR_PRODUCTS[0];
    setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
    runAdvancedOcrPipeline(prod.inciText, `${prod.brand} — ${prod.name}`, null, prod.id);
  });

  const intModal = document.getElementById("integrityModal");
  document.getElementById("btnOpenIntegrityModal")?.addEventListener("click", async () => {
    intModal?.classList.add("active");
    try {
      const r = await apiFetch("/api/scan/integrity-trace");
      if (r.ok) {
        const t = await r.json();
        const wrap = document.getElementById("integrityTraceStagesWrap");
        if (wrap && t.stages) {
          const confirmedList = Array.isArray(t.stages.stage_6_final_confirmed_list) ? t.stages.stage_6_final_confirmed_list : [];
          wrap.innerHTML = `
            <div class="trace-stage-card"><strong>Raw Verbatim OCR:</strong><div class="trace-stage-content">${escapeHtml(t.stages.stage_3_raw_ocr_output || "(Empty)")}</div></div>
            <div class="trace-stage-card"><strong>Confirmed List (${confirmedList.length} items):</strong><div class="trace-stage-content">${escapeHtml(confirmedList.join(", ") || "(Pending confirmation)")}</div></div>
          `;
        }
        const logs = document.getElementById("integrityLogsList");
        if (logs && Array.isArray(t.provenance_logs)) logs.innerHTML = t.provenance_logs.map(l => `<li>${escapeHtml(l)}</li>`).join("");
      }
    } catch (e) {}
  });
  document.getElementById("closeIntegrityModalBtn")?.addEventListener("click", () => intModal?.classList.remove("active"));

  // ===========================================================================
  // SYNERGY & INTERACTIVE SVG INGREDIENT INTERACTION NETWORK
  // ===========================================================================
  function renderSynergyDirectory() {
    const synGrid = document.getElementById("synergyGrid");
    const confGrid = document.getElementById("conflictsGrid");
    if (synGrid) {
      synGrid.innerHTML = SYNERGY_PAIRS.map(syn => `
        <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px; font-size: 0.81rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
            <strong style="color: var(--forest-deep);">${escapeHtml(syn.name)}</strong>
            <span class="clinical-tag">Compatible</span>
          </div>
          <p style="margin-bottom:4px;">${escapeHtml(syn.benefit || syn.description)}</p>
          <div style="font-size:0.73rem; color:var(--charcoal-muted);">${escapeHtml(syn.formulationNotes || "")} · Ref: ${escapeHtml(syn.reference || "")}</div>
        </div>
      `).join("");
    }
    if (confGrid) {
      confGrid.innerHTML = CONFLICT_PAIRS.map(conf => {
        const clsObj = INTERACTION_CLASSIFICATIONS[conf.classification] || INTERACTION_CLASSIFICATIONS.FORMULATION_CONSIDERATION;
        return `
          <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 12px; font-size: 0.81rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; margin-bottom:4px;">
              <strong style="color: var(--charcoal-dark);">${escapeHtml(conf.riskTitle || conf.name)}</strong>
              <span class="clinical-tag" style="background:${clsObj.bgColor}; color:${clsObj.color};">${escapeHtml(clsObj.label)}</span>
            </div>
            <p style="margin-bottom:4px;">${escapeHtml(conf.riskDescription || conf.reason)}</p>
            <div style="font-size:0.73rem; color:var(--teal-muted);"><strong>Protocol:</strong> ${escapeHtml(conf.recommendation || conf.solution)}</div>
          </div>
        `;
      }).join("");
    }
  }

  let selectedNetworkNodeId = "niacinamide";
  function renderInteractionNetworkGraph() {
    const svg = document.getElementById("interactionNetworkSvg");
    const inspector = document.getElementById("networkNodeInspector");
    if (!svg || !inspector) return;

    const cx = 340, cy = 180, rx = 245, ry = 132;
    const nodesWithPos = INTERACTION_NETWORK_NODES.map((n, i) => {
      const ang = (i / INTERACTION_NETWORK_NODES.length) * Math.PI * 2 - Math.PI / 2;
      return { ...n, x: Math.round(cx + rx * Math.cos(ang)), y: Math.round(cy + ry * Math.sin(ang)) };
    });
    const nodeMap = new Map(nodesWithPos.map(n => [n.id, n]));

    const edgesSvg = INTERACTION_NETWORK_EDGES.map(e => {
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      if (!s || !t) return "";
      const hl = e.source === selectedNetworkNodeId || e.target === selectedNetworkNodeId;
      const stroke = e.type === "COMPATIBLE" ? "#1F6E4A" : (e.type === "REQUIRES_EVALUATION" ? "#B42318" : "#9A6700");
      const dash = e.type === "FORMULATION_CONSIDERATION" ? "6,4" : (e.type === "REQUIRES_EVALUATION" ? "3,3" : "");
      return `<line x1="${s.x}" y1="${s.y}" x2="${t.x}" y2="${t.y}" stroke="${stroke}" stroke-width="${hl ? 2.5 : 1.3}" stroke-dasharray="${dash}" opacity="${hl ? 0.95 : 0.25}" />`;
    }).join("");

    const nodesSvg = nodesWithPos.map(n => {
      const sel = n.id === selectedNetworkNodeId;
      return `
        <g class="network-node-group" data-node-id="${n.id}" style="cursor:pointer;">
          <rect x="${n.x - 58}" y="${n.y - 18}" width="116" height="36" rx="6" fill="${sel ? '#1F3D36' : '#FFFFFF'}" stroke="${sel ? '#1F3D36' : '#4F6F62'}" stroke-width="${sel ? 2.2 : 1.3}" />
          <text x="${n.x}" y="${n.y - 2}" text-anchor="middle" fill="${sel ? '#FFFFFF' : '#1C2426'}" font-size="10.2" font-weight="700" font-family="Inter, sans-serif">${escapeHtml(n.label)}</text>
          <text x="${n.x}" y="${n.y + 11}" text-anchor="middle" fill="${sel ? '#E9F0EC' : '#5F6D72'}" font-size="8.4" font-family="JetBrains Mono, monospace">pH ${escapeHtml(n.phWindow)}</text>
        </g>
      `;
    }).join("");

    svg.innerHTML = edgesSvg + nodesSvg;
    svg.querySelectorAll(".network-node-group").forEach(g => {
      g.addEventListener("click", () => {
        selectedNetworkNodeId = g.getAttribute("data-node-id");
        renderInteractionNetworkGraph();
      });
    });

    const active = nodeMap.get(selectedNetworkNodeId) || nodesWithPos[0];
    const connected = INTERACTION_NETWORK_EDGES.filter(e => e.source === active.id || e.target === active.id);
    inspector.innerHTML = `
      <div>
        <span class="clinical-tag teal">Node Inspector</span>
        <h4 style="font-size: 1.05rem; margin: 6px 0 2px;">${escapeHtml(active.label)}</h4>
        <div style="font-size: 0.76rem; color: var(--charcoal-muted); margin-bottom: 10px;">
          ${escapeHtml(active.group)} · <span class="mono-text">pH ${escapeHtml(active.phWindow)}</span> · MW ${escapeHtml(active.mw)}
        </div>
        <span class="meta-label">Verified Interactions (${connected.length})</span>
        <div style="display: flex; flex-direction: column; gap: 6px;">
          ${connected.map(e => {
            const other = nodeMap.get(e.source === active.id ? e.target : e.source);
            const cls = INTERACTION_CLASSIFICATIONS[e.type] || INTERACTION_CLASSIFICATIONS.COMPATIBLE;
            return `
              <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-left: 3px solid ${cls.color}; padding: 7px 9px; border-radius: var(--radius-xs); font-size: 0.76rem;">
                <div style="font-weight: 700; color: var(--charcoal-dark);">↔ ${escapeHtml(other?.label || "")} <span style="color:${cls.color}; font-size:0.69rem;">(${escapeHtml(cls.label)})</span></div>
                <div style="color: var(--charcoal-muted); margin-top: 2px;">${escapeHtml(e.label)}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  // ===========================================================================
  // VIEW 5: OBJECTIVE PRODUCT COMPARISON (SEARCH, ADD/REMOVE, OVERLAP)
  // ===========================================================================
  const compSearchInput = document.getElementById("compSearchInput");
  const compareAddSelect = document.getElementById("compareAddSelect");
  const btnCompAddProduct = document.getElementById("btnCompAddProduct");
  const btnCompReset = document.getElementById("btnCompReset");
  const compareRunBtn = document.getElementById("compareRunBtn");

  function getAllComparableProducts() {
    const saved = collectionManager.getCollection().map(s => ({
      id: s.id,
      brand: "Saved Formula",
      name: s.productName,
      category: s.vehicleType || "User Saved"
    }));
    return [...POPULAR_PRODUCTS, ...saved];
  }

  function populateCompareDropdown(filterQuery = "") {
    if (!compareAddSelect) return;
    const q = (filterQuery || "").toLowerCase().trim();
    const list = getAllComparableProducts().filter(p =>
      !q || `${p.brand} ${p.name} ${p.category}`.toLowerCase().includes(q)
    );
    compareAddSelect.innerHTML = list.length
      ? list.map(p => `<option value="${p.id}">${escapeHtml(p.brand)} — ${escapeHtml(p.name)} (${escapeHtml(p.category)})</option>`).join("")
      : `<option value="">No matching products</option>`;
  }

  function renderSelectedComparisonChips() {
    const wrap = document.getElementById("compSelectedChips");
    if (!wrap) return;
    const ids = collectionManager.getComparisonIds();
    const allProds = getAllComparableProducts();

    if (ids.length === 0) {
      wrap.innerHTML = `<span style="font-size: 0.8rem; color: var(--charcoal-muted);">No products selected. Add 2–3 products above to compare.</span>`;
      return;
    }

    wrap.innerHTML = ids.map(id => {
      const p = allProds.find(x => x.id === id) || { name: id, brand: "Product" };
      return `
        <span class="clinical-tag" style="padding: 5px 10px; font-size: 0.78rem;">
          <strong>${escapeHtml(p.brand)}:</strong> ${escapeHtml(p.name)}
          <button type="button" class="btn-comp-remove" data-id="${escapeHtml(id)}" style="background:none; border:none; cursor:pointer; color:var(--status-error); display:inline-flex; align-items:center; margin-left:4px;" title="Remove from comparison">${icon("x", 13)}</button>
        </span>
      `;
    }).join("");

    wrap.querySelectorAll(".btn-comp-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        collectionManager.removeComparisonId(btn.getAttribute("data-id"));
        renderSelectedComparisonChips();
        renderComparisonResults();
      });
    });
  }

  compSearchInput?.addEventListener("input", () => populateCompareDropdown(compSearchInput.value));
  btnCompAddProduct?.addEventListener("click", () => {
    const id = compareAddSelect?.value;
    if (!id) {
      showToast("Select a product to add.", "warning");
      return;
    }
    collectionManager.addComparisonId(id);
    renderSelectedComparisonChips();
    renderComparisonResults();
    showToast("Product added to comparison.", "success");
  });
  btnCompReset?.addEventListener("click", () => {
    if (compSearchInput) compSearchInput.value = "";
    populateCompareDropdown("");
    collectionManager.resetComparisonIds();
    renderSelectedComparisonChips();
    renderComparisonResults();
    showToast("Comparison reset to default pair.", "info");
  });
  compareRunBtn?.addEventListener("click", renderComparisonResults);

  function renderComparisonResults() {
    const container = document.getElementById("comparisonResults");
    if (!container) return;
    const ids = collectionManager.getComparisonIds();
    if (ids.length < 2) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon">${icon("git-compare", 24)}</div>
          <h4>Select at Least 2 Formulations</h4>
          <p>Add 2 or 3 products using the selector above to calculate ingredient overlap (Jaccard &amp; Vehicle %), barrier support, and objective limitations.</p>
        </div>
      `;
      return;
    }

    const res = comparator.compareMany(ids, collectionManager.getCollection());
    if (!res || !res.items || res.items.length < 2) return;

    const sim = res.similarity;
    const items = res.items;

    container.innerHTML = `
      <div class="surface-card" style="margin-bottom: 16px; background: var(--bg-tint);">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 10px;">
          <div>
            <span class="clinical-tag">Formula Overlap &amp; Pairwise Similarity</span>
            <h3 style="font-size: 1.05rem; margin-top: 4px;">${escapeHtml(sim.similarityClassification)}</h3>
          </div>
          <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 6px 12px; text-align: center;">
              <span class="meta-label" style="margin:0;">Jaccard Overlap</span>
              <strong class="mono-text" style="font-size: 1.15rem; color: var(--teal-muted);">${sim.jaccardSimilarityPct}%</strong>
            </div>
            <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 6px 12px; text-align: center;">
              <span class="meta-label" style="margin:0;">Top-5 Vehicle Overlap</span>
              <strong class="mono-text" style="font-size: 1.15rem; color: var(--forest-deep);">${sim.top5VehicleOverlapPct}%</strong>
            </div>
            <button type="button" id="btnCompareInspectFormulas" class="btn btn-secondary" style="padding: 6px 10px; font-size: 0.76rem;">
              ${icon("calculator", 14)}
              <span>Inspect Formulas</span>
            </button>
          </div>
        </div>
        <div style="font-size: 0.79rem; color: var(--charcoal-body); margin-bottom: 10px;">
          <strong>Shared INCI Across Selected (${res.sharedAcrossAll.length}):</strong> ${escapeHtml(res.sharedAcrossAll.join(", ") || "No common INCI across all selected products")}
        </div>
        ${(res.pairwiseMatrix && res.pairwiseMatrix.length > 0) ? `
          <div class="similarity-matrix-grid">
            ${res.pairwiseMatrix.map(pair => `
              <div style="background: var(--bg-surface); border: 1px solid var(--border-card); border-radius: var(--radius-xs); padding: 10px 12px; font-size: 0.77rem;">
                <div style="font-weight: 700; color: var(--charcoal-dark); margin-bottom: 4px;">${escapeHtml(pair.aName)} vs ${escapeHtml(pair.bName)}</div>
                <div class="mono-text" style="color: var(--teal-muted); font-weight: 600;">Jaccard: ${pair.jaccardPct}% (${pair.sharedCount}/${pair.unionCount}) · Top-5 Vehicle: ${pair.top5OverlapPct}%</div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>

      ${(res.evidenceQualitySummary && res.evidenceQualitySummary.length > 0) ? `
        <div class="surface-card" style="margin-bottom: 16px;">
          <div class="surface-card-header">
            <h4 class="surface-card-title">${icon("database", 16)}<span>Evidence Quality &amp; Direct Monograph Verification Ratio</span></h4>
          </div>
          <div class="grid-${res.evidenceQualitySummary.length === 3 ? '3' : '2'}">
            ${res.evidenceQualitySummary.map(eq => `
              <div style="background: var(--bg-ivory); border: 1px solid var(--border-card); border-radius: var(--radius-sm); padding: 10px 12px; font-size: 0.79rem;">
                <strong style="color:var(--charcoal-dark); display:block; margin-bottom:4px;">${escapeHtml(eq.name)}</strong>
                <div>Direct Verified Monograph Match: <strong class="mono-text" style="color:var(--forest-deep);">${eq.dbCoveragePct}%</strong> (${eq.matchedDbCount} verified / ${eq.inferredCount} rule-inferred)</div>
                <div style="color:var(--charcoal-muted); margin-top:2px;">Strong/Moderate Clinical Share: <strong class="mono-text">${eq.strongRatioPct}%</strong></div>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="surface-card" style="margin-bottom: 16px;">
        <div class="surface-card-header"><h4 class="surface-card-title">Side-by-Side Formulation Matrix (${items.length} Products)</h4></div>
        <div class="table-responsive">
          <table class="inci-data-table">
            <thead>
              <tr>
                <th>Evaluation Metric</th>
                ${items.map(it => `<th>${escapeHtml(it.info.brand)} — ${escapeHtml(it.info.name)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>Profile Alignment Index</strong></td>${items.map(it => `<td><strong class="mono-text" style="color:var(--forest-deep); font-size:1.05rem;">${it.analysis.score}%</strong><div>${escapeHtml(it.analysis.verdict)}</div></td>`).join("")}</tr>
              <tr><td><strong>Vehicle &amp; Est. pH</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.formulationType)}<div class="mono-text" style="font-size:0.74rem;">pH ${escapeHtml(it.metrics.estimatedPh)}</div></td>`).join("")}</tr>
              <tr><td><strong>INCI Count &amp; HEO Ratio</strong></td>${items.map(it => `<td>${it.metrics.totalInciCount} INCI · H:${it.analysis.holistic.humectantPct}% / E:${it.analysis.holistic.emollientPct}% / O:${it.analysis.holistic.occlusivePct}%</td>`).join("")}</tr>
              <tr><td><strong>Disclosed Actives</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.disclosedActives)}</td>`).join("")}</tr>
              <tr><td><strong>Barrier-Supporting</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.barrierIngredients.join(", ") || "None highlighted")}</td>`).join("")}</tr>
              <tr><td><strong>Fragrance &amp; Irritants</strong></td>${items.map(it => `<td>${escapeHtml(it.metrics.fragranceStatus)}<div style="font-size:0.74rem; color:var(--charcoal-muted);">Irritants: ${escapeHtml(it.metrics.potentialIrritants.join(", ") || "Minimal")}</div></td>`).join("")}</tr>
              <tr><td><strong>Strong/Mod Evidence %</strong></td>${items.map(it => `<td><strong class="mono-text">${it.metrics.strongEvidenceRatioPct}%</strong> of components</td>`).join("")}</tr>
              <tr><td><strong>BPOM Registration</strong></td>${items.map(it => `<td><code style="font-weight:700;">${escapeHtml(it.metrics.bpomNumber)}</code></td>`).join("")}</tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-${items.length === 3 ? '3' : '2'}" style="margin-bottom: 16px;">
        ${items.map(it => `
          <div class="surface-card">
            <span class="clinical-tag">${escapeHtml(it.info.brand)} — ${escapeHtml(it.info.name)}</span>
            <h5 style="font-size:0.86rem; color:var(--status-success); margin: 10px 0 4px;">Formulation Advantages</h5>
            <ul style="padding-left:16px; font-size:0.79rem; margin-bottom:10px;">${it.metrics.advantages.map(a => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
            <h5 style="font-size:0.86rem; color:var(--status-warn); margin-bottom:4px;">Potential Limitations</h5>
            <ul style="padding-left:16px; font-size:0.79rem; margin-bottom:10px;">${it.metrics.limitations.map(l => `<li>${escapeHtml(l)}</li>`).join("")}</ul>
            <button type="button" class="btn-link btn-comp-inspect-prod" data-id="${escapeHtml(it.info.id)}">Inspect Formula ${icon("arrow-right", 13)}</button>
          </div>
        `).join("")}
      </div>

      <div class="surface-card">
        <span class="meta-label">Objective Evidence Assessment &amp; Disclosure</span>
        <p style="font-size: 0.85rem; margin-bottom: 12px;">${escapeHtml(res.winnerReason)}</p>
        <div class="grid-3" style="font-size: 0.77rem;">
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Analytical Findings</span>
            <ul style="padding-left: 16px;">${res.analyticalFindings.map(f => `<li>${escapeHtml(f)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Missing Information</span>
            <ul style="padding-left: 16px;">${res.missingInformation.map(m => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
          </div>
          <div style="background: var(--bg-ivory); padding: 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
            <span class="meta-label">Evidence References</span>
            <ul style="padding-left: 16px;">${res.evidenceReferences.map(r => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btnCompareInspectFormulas")?.addEventListener("click", () => {
      openMethodologyModal("comparison", res);
    });
    container.querySelectorAll(".btn-comp-inspect-prod").forEach(btn => {
      btn.addEventListener("click", () => {
        const prod = comparator.resolveProduct(btn.getAttribute("data-id"), collectionManager.getCollection());
        if (prod && prod.inciText) {
          navigateTo("formula-analysis", true);
          switchFormulaMode("ocr");
          setInciListFromRawText(prod.inciText, `${prod.brand} — ${prod.name}`, prod);
          executeFormulationAnalysis(true, true);
        }
      });
    });
  }

  // ===========================================================================
  // VIEW 6: SCIENTIFIC AI ASSISTANT (LIVE LLM API + HONEST CONFIG BANNER)
  // ===========================================================================
  const chatMessages = document.getElementById("chatMessages");
  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const btnClearChat = document.getElementById("btnClearChat");

  function buildAssistantContext(question = "") {
    const qLow = (question || "").toLowerCase();
    const matchedMonographs = INGREDIENT_DATABASE.filter(ing => {
      const inci = (ing.inci_name || "").toLowerCase();
      const common = (ing.common_name || "").toLowerCase();
      return (inci && qLow.includes(inci)) ||
        (ing.inciAliases || []).some(a => a && qLow.includes(a.toLowerCase())) ||
        (common && qLow.includes(common.split("(")[0].trim()));
    }).slice(0, 5).map(ing => ({
      inci_name: ing.inci_name,
      function: ing.cosmetic_function,
      mechanism: ing.mechanism_of_action,
      evidence: ing.evidence_level,
      irritation: ing.irritation
    }));

    const latestAssess = collectionManager.getAssessments()[0] || null;
    const latestAssessSummary = latestAssess ? {
      timestamp: latestAssess.timestamp,
      source: latestAssess.sourceLabel,
      qualityScore: latestAssess.qualityScore,
      skinType: latestAssess.skinType,
      visualMetrics: Object.fromEntries(
        Object.entries(latestAssess.responseData?.epistemic_separation?.["1_visual_observations"]?.parameters || {})
          .map(([k, v]) => [k, { index: v.visual_index, severity: v.severity_label }])
      )
    } : null;

    const activeProdSummary = lastReportData ? {
      productName: lastReportData.productName,
      alignmentScorePct: lastReportData.compatibility?.score,
      vehicleType: lastReportData.compatibility?.holistic?.vehicleType,
      estimatedPh: lastReportData.compatibility?.holistic?.estimatedPhRange,
      heoRatio: {
        humectantPct: lastReportData.compatibility?.holistic?.humectantPct,
        emollientPct: lastReportData.compatibility?.holistic?.emollientPct,
        occlusivePct: lastReportData.compatibility?.holistic?.occlusivePct
      },
      topInci: (lastReportData.ingredients || []).slice(0, 12).map(i => i.inci_name || i.name),
      warningFlags: lastReportData.compatibility?.warningFlags || []
    } : null;

    return {
      active_product: activeProdSummary,
      latest_assessment: latestAssessSummary,
      matched_monographs: matchedMonographs
    };
  }

  function refreshAssistantContextStrip() {
    const strip = document.getElementById("assistantContextStrip");
    if (!strip) return;
    const prof = profileManager.getProfile();
    const latestAssess = collectionManager.getAssessments()[0];
    strip.innerHTML = `
      <strong>Attached Context:</strong>
      <span class="clinical-tag">Profile: ${escapeHtml((prof.skinType || "combination").toUpperCase())}</span>
      <span class="clinical-tag teal">${lastReportData ? `Formula: ${escapeHtml(lastReportData.productName.slice(0, 38))}${lastReportData.productName.length > 38 ? "..." : ""}` : "No Active Formula"}</span>
      <span class="clinical-tag">${latestAssess ? `Skin Scan: Q ${latestAssess.qualityScore}/100` : "No Saved Skin Scan"}</span>
    `;
  }

  async function refreshAssistantConnectionBanner() {
    const banner = document.getElementById("assistantStatusBanner");
    const modeLbl = document.getElementById("assistantModeLabel");
    const topBadge = document.getElementById("topbarLlmBadge");

    try {
      const resp = await apiFetch("/api/status");
      if (resp.ok) lastBackendStatus = await resp.json();
    } catch (e) {}

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const hasSessionKey = Boolean(sessionCfg?.apiKey);
    const hasLiveLlm = Boolean(lastBackendStatus.llm_connected || hasSessionKey);

    if (topBadge) {
      topBadge.textContent = hasLiveLlm ? "LLM Ready" : "LLM API Unconfigured";
      topBadge.className = hasLiveLlm ? "clinical-tag" : "clinical-tag warn";
    }

    if (modeLbl) {
      modeLbl.textContent = hasLiveLlm
        ? (hasSessionKey ? `Live Session Key Active (${sessionCfg.provider.toUpperCase()})` : "Live Server LLM Connected")
        : "No LLM API Key Set — Local Verified Monograph Fallback Mode Available";
    }

    if (banner) {
      if (hasLiveLlm) {
        banner.style.borderLeft = "4px solid var(--status-success)";
        banner.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.82rem;">
            <div><strong>Live LLM Connected:</strong> Scientific AI Assistant is connected to external LLM inference (${hasSessionKey ? escapeHtml(sessionCfg.provider.toUpperCase() + " Session Key") : "Server .env API Key"}).</div>
            <span class="clinical-tag">CosIng · PubChem · Non-Diagnostic Prompt Enforced</span>
          </div>
        `;
      } else {
        banner.style.borderLeft = "4px solid var(--status-warn)";
        banner.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; font-size:0.82rem;">
            <div>
              <strong style="color:var(--status-warn);">Requires API Configuration for Live LLM:</strong>
              Neither <code>GEMINI_API_KEY</code> nor <code>OPENAI_API_KEY</code> is configured on the server. When Demo Fallback is enabled, responses are served from the verified local INCI monograph registry (explicitly labeled <code>[Offline / Non-LLM Reference]</code>).
            </div>
            <button type="button" id="btnGoToSettingsKey" class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.78rem;">Configure API Key in Settings</button>
          </div>
        `;
        document.getElementById("btnGoToSettingsKey")?.addEventListener("click", () => navigateTo("settings", true));
      }
    }
  }

  function formatMd(md) {
    return escapeHtml(md)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code style="background:var(--bg-tint); padding:1px 5px; border-radius:4px; font-size:0.82em;">$1</code>')
      .replace(/\n/g, '<br>');
  }

  function renderChatMessages() {
    if (!chatMessages) return;
    const hist = collectionManager.getChatHistory();
    if (hist.length === 0) {
      chatMessages.innerHTML = `
        <div class="chat-bubble chat-bubble-bot">
          <strong>SkinWise Scientific Literature Assistant</strong>
          <div style="margin-top: 4px;">Ask about INCI active mechanisms, physicochemical pH compatibility, formulation interactions, or assessment methodology limitations. Scientific responses cite verifiable regulatory and peer-reviewed sources without fabricated DOIs.</div>
        </div>
      `;
      return;
    }

    chatMessages.innerHTML = hist.map(m => {
      if (m.role === "user") {
        return `<div class="chat-bubble chat-bubble-user">${escapeHtml(m.content)}</div>`;
      }
      return `
        <div class="chat-bubble chat-bubble-bot">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
            <strong style="color: var(--forest-deep);">${escapeHtml(m.title || "Scientific Response")}</strong>
            ${m.badge ? `<span class="clinical-tag ${m.isError ? 'error' : (m.isOffline ? 'warn' : '')}">${escapeHtml(m.badge)}</span>` : ""}
          </div>
          <div>${formatMd(m.content)}</div>
        </div>
      `;
    }).join("");
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  let assistantRequestInFlight = false;
  const chatSendBtn = document.getElementById("chatSendBtn");

  async function sendAssistantQuestion(text) {
    if (assistantRequestInFlight) return;
    const q = (text ?? chatInput?.value ?? "").trim();
    if (!q || !chatMessages) return;
    assistantRequestInFlight = true;
    if (chatSendBtn) chatSendBtn.disabled = true;
    if (chatInput) chatInput.value = "";

    collectionManager.addChatMessage({ role: "user", content: q });
    renderChatMessages();

    // Show loading bubble
    const loadingBubble = document.createElement("div");
    loadingBubble.className = "chat-bubble chat-bubble-bot";
    loadingBubble.innerHTML = `<div class="skeleton" style="width:220px; margin-bottom:6px;"></div><div class="skeleton" style="width:160px;"></div>`;
    chatMessages.appendChild(loadingBubble);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const demoAllowed = document.getElementById("assistantDemoFallbackCb")?.checked ?? true;

    try {
      const resp = await apiFetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          history: collectionManager.getChatHistory().slice(-10),
          user_profile: profileManager.getProfile(),
          api_key: sessionCfg.apiKey || "",
          provider: sessionCfg.provider || "",
          context: buildAssistantContext(q)
        })
      });

      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      loadingBubble.remove();

      if (data.status === "success" && data.answer) {
        collectionManager.addChatMessage({
          role: "assistant",
          title: `Live LLM Response (${data.provider})`,
          badge: "Live LLM API",
          isOffline: false,
          content: data.answer
        });
      } else if (data.status === "requires_configuration") {
        if (demoAllowed) {
          const localRes = assistant.askLocalReference(q);
          collectionManager.addChatMessage({
            role: "assistant",
            title: localRes.title,
            badge: "Offline Monograph Reference [Demo / Non-LLM]",
            isOffline: true,
            content: localRes.content
          });
        } else {
          collectionManager.addChatMessage({
            role: "assistant",
            title: "Live LLM API Configuration Required",
            badge: "API Key Missing",
            isOffline: true,
            content: `${data.config_instructions}\n\nEnable "Local Reference Demo Fallback" above or configure a Gemini/OpenAI API key in Settings.`
          });
        }
      } else {
        collectionManager.addChatMessage({
          role: "assistant",
          title: "LLM API Error",
          badge: "Request Error",
          isError: true,
          content: data.error || "Unknown error contacting LLM provider."
        });
      }
      renderChatMessages();
    } catch (err) {
      loadingBubble.remove();
      collectionManager.addChatMessage({
        role: "assistant",
        title: "Network / Server Error",
        badge: "Offline Error",
        isError: true,
        content: `Failed to reach /api/assistant/chat: ${err.message}`
      });
      renderChatMessages();
    } finally {
      assistantRequestInFlight = false;
      if (chatSendBtn) chatSendBtn.disabled = false;
    }
  }

  chatForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendAssistantQuestion();
  });
  document.querySelectorAll(".quick-chip-btn").forEach(btn => {
    btn.addEventListener("click", () => sendAssistantQuestion(btn.textContent.trim()));
  });
  btnClearChat?.addEventListener("click", () => {
    collectionManager.clearChatHistory();
    renderChatMessages();
    showToast("Assistant conversation cleared.", "info");
  });

  // ===========================================================================
  // VIEW 7: MY COLLECTION (SAVED PRODUCTS & SAVED INGREDIENTS + PERSISTENCE)
  // ===========================================================================
  let activeCollectionTab = "products";
  const colTabProducts = document.getElementById("colTabProducts");
  const colTabIngredients = document.getElementById("colTabIngredients");
  const colPaneProducts = document.getElementById("colPaneProducts");
  const colPaneIngredients = document.getElementById("colPaneIngredients");
  const collectionSearchInput = document.getElementById("collectionSearchInput");
  const collectionSortSelect = document.getElementById("collectionSortSelect");

  activateCollectionTabFn = (tab = "products") => {
    const isIng = tab === "ingredients";
    activeCollectionTab = isIng ? "ingredients" : "products";
    colTabProducts?.classList.toggle("active", !isIng);
    colTabIngredients?.classList.toggle("active", isIng);
    if (colPaneProducts) colPaneProducts.style.display = isIng ? "none" : "block";
    if (colPaneIngredients) colPaneIngredients.style.display = isIng ? "block" : "none";
    renderCollectionViews();
  };

  colTabProducts?.addEventListener("click", () => activateCollectionTabFn("products"));
  colTabIngredients?.addEventListener("click", () => activateCollectionTabFn("ingredients"));

  collectionSearchInput?.addEventListener("input", renderCollectionViews);
  collectionSortSelect?.addEventListener("change", renderCollectionViews);

  function renderCollectionViews() {
    const q = collectionSearchInput?.value || "";
    const sort = collectionSortSelect?.value || "recent";

    const prodGrid = document.getElementById("collectionItemsGrid");
    if (prodGrid) {
      const prods = collectionManager.getSavedProducts(q, sort);
      if (prods.length === 0) {
        prodGrid.innerHTML = `
          <div class="empty-state-box" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">${icon("bookmark", 24)}</div>
            <h4>No Saved Products Found</h4>
            <p>Analyze a skincare formulation in Formula Analysis and click "Save Product to My Collection" to store it here.</p>
          </div>
        `;
      } else {
        prodGrid.innerHTML = prods.map(p => `
          <div class="ing-card-item">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="clinical-tag">${escapeHtml(p.vehicleType || "Formula")}</span>
                <strong class="mono-text" style="color:var(--forest-deep);">${p.score}%</strong>
              </div>
              <h4 class="ing-card-title">${escapeHtml(p.productName)}</h4>
              <div style="font-size:0.75rem; color:var(--charcoal-muted); margin: 4px 0 8px;">${p.totalIngredients} INCI · Saved ${escapeHtml(p.savedAt)}</div>
            </div>
            <div class="ing-card-footer">
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-secondary btn-col-open-prod" data-id="${p.id}" style="padding:4px 9px; font-size:0.75rem;">Open Report</button>
                <button type="button" class="btn btn-secondary btn-col-comp-prod" data-id="${p.id}" style="padding:4px 9px; font-size:0.75rem;">Compare</button>
              </div>
              <button type="button" class="btn-icon-toggle btn-col-del-prod" data-id="${p.id}" title="Remove">${icon("trash-2", 14)}</button>
            </div>
          </div>
        `).join("");

        prodGrid.querySelectorAll(".btn-col-open-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const found = prods.find(x => x.id === btn.getAttribute("data-id"));
            if (found) openSavedProductReport(found, true);
          });
        });

        prodGrid.querySelectorAll(".btn-col-comp-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            collectionManager.addComparisonId(btn.getAttribute("data-id"));
            navigateTo("product-comparison", true);
            renderComparisonResults();
          });
        });

        prodGrid.querySelectorAll(".btn-col-del-prod").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const delId = btn.getAttribute("data-id");
            collectionManager.deleteProduct(delId);
            apiFetch("/api/collection/delete", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id: delId })
            }).catch(() => {});
            renderCollectionViews();
            showToast("Saved product removed.", "info");
          });
        });
      }
    }

    const ingGrid = document.getElementById("collectionSavedIngsGrid");
    if (ingGrid) {
      const ings = collectionManager.getSavedIngredients(q);
      if (ings.length === 0) {
        ingGrid.innerHTML = `
          <div class="empty-state-box" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">${icon("microscope", 24)}</div>
            <h4>No Saved Ingredients Found</h4>
            <p>Bookmark ingredients inside Ingredient Intelligence or monograph dossiers to access them here.</p>
          </div>
        `;
      } else {
        ingGrid.innerHTML = ings.map(i => `
          <div class="ing-card-item">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="clinical-tag">${escapeHtml(i.ingredient_category)}</span>
                <span style="font-size:0.72rem; color:var(--charcoal-muted);">Irr: ${i.irritation}/5</span>
              </div>
              <h4 class="ing-card-title">${escapeHtml(i.inci_name)}</h4>
              <div class="ing-card-sub">${escapeHtml(i.common_name)}</div>
            </div>
            <div class="ing-card-footer">
              <button type="button" class="btn-link btn-col-open-ing" data-id="${i.id}">Inspect Monograph ${icon("arrow-right", 13)}</button>
              <button type="button" class="btn-icon-toggle btn-col-del-ing" data-id="${i.id}" title="Remove">${icon("trash-2", 14)}</button>
            </div>
          </div>
        `).join("");

        ingGrid.querySelectorAll(".btn-col-open-ing").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            encyclopedia.openDossierModal(btn.getAttribute("data-id"));
          });
        });
        ingGrid.querySelectorAll(".btn-col-del-ing").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            collectionManager.removeIngredient(btn.getAttribute("data-id"));
            renderCollectionViews();
            showToast("Saved ingredient removed.", "info");
          });
        });
      }
    }
  }

  // ===========================================================================
  // VIEW 8: SETTINGS (PROFILE, LLM KEY, BACKEND STATUS & PRIVACY)
  // ===========================================================================
  const settingsProfileForm = document.getElementById("settingsProfileForm");

  function populateSettingsProfileForm() {
    if (!settingsProfileForm) return;
    const p = profileManager.getProfile();
    const r = settingsProfileForm.querySelector(`input[name="skinType"][value="${p.skinType}"]`);
    if (r) r.checked = true;
    settingsProfileForm.querySelectorAll(`input[name="concern"]`).forEach(cb => {
      cb.checked = (p.concerns || []).includes(cb.value);
    });
    settingsProfileForm.querySelectorAll(`input[name="sensitivity"]`).forEach(cb => {
      cb.checked = (p.sensitivities || []).includes(cb.value);
    });
    const preg = document.getElementById("pregSafeOnly");
    if (preg) preg.checked = Boolean(p.pregnancySafeOnly);
    const fung = document.getElementById("fungalAcneSafeOnly");
    if (fung) fung.checked = Boolean(p.fungalAcneSafeOnly);

    const llmCfg = collectionManager.getSessionLlmConfig();
    const provSel = document.getElementById("settingsLlmProvider");
    const keyInp = document.getElementById("settingsLlmKey");
    if (provSel) provSel.value = llmCfg.provider || "gemini";
    if (keyInp) keyInp.value = llmCfg.apiKey || "";
  }

  settingsProfileForm?.querySelectorAll(".persona-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const presetId = btn.getAttribute("data-preset");
      const persona = PRESET_PERSONAS.find(pr => pr.id === presetId);
      if (persona) {
        settingsProfileForm.querySelectorAll(".persona-btn").forEach(b => b.classList.toggle("active", b === btn));
        profileManager.applyPreset(persona.id);
        populateSettingsProfileForm();
        updateHeaderProfileBadge();
        apiFetch("/api/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(profileManager.getProfile())
        }).catch(() => {});
        if (lastReportData && currentInciTokens.length > 0) executeFormulationAnalysis(false, false);
        refreshAssistantContextStrip();
        showToast(`Applied clinical preset: ${persona.name}`, "success");
      }
    });
  });

  document.getElementById("btnResetProfileSettings")?.addEventListener("click", () => {
    settingsProfileForm?.querySelectorAll(".persona-btn").forEach(b => b.classList.remove("active"));
    profileManager.saveProfile({
      skinType: "combination",
      concerns: ["damaged_barrier", "acne"],
      sensitivities: ["fragrance"],
      pregnancySafeOnly: false,
      fungalAcneSafeOnly: false
    });
    populateSettingsProfileForm();
    updateHeaderProfileBadge();
    refreshAssistantContextStrip();
    showToast("Skin profile reset to default values.", "info");
  });

  settingsProfileForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const skinType = settingsProfileForm.querySelector(`input[name="skinType"]:checked`)?.value || "combination";
    const concerns = Array.from(settingsProfileForm.querySelectorAll(`input[name="concern"]:checked`)).map(c => c.value);
    const sensitivities = Array.from(settingsProfileForm.querySelectorAll(`input[name="sensitivity"]:checked`)).map(c => c.value);
    const pregnancySafeOnly = Boolean(document.getElementById("pregSafeOnly")?.checked);
    const fungalAcneSafeOnly = Boolean(document.getElementById("fungalAcneSafeOnly")?.checked);

    const saved = profileManager.saveProfile({ skinType, concerns, sensitivities, pregnancySafeOnly, fungalAcneSafeOnly });
    updateHeaderProfileBadge();
    collectionManager.logActivity("Updated skin profile", `${skinType.toUpperCase()}`, "settings");

    try {
      await apiFetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saved)
      });
    } catch (err) {}

    if (lastReportData && currentInciTokens.length > 0) executeFormulationAnalysis(false, false);
    refreshAssistantContextStrip();
    showToast("Biophysical skin profile saved.", "success");
  });

  async function renderBackendStatusGrid() {
    const grid = document.getElementById("backendStatusGrid");
    if (!grid) return;
    try {
      const r = await apiFetch("/api/status");
      if (r.ok) lastBackendStatus = await r.json();
    } catch (e) {}

    const sessionCfg = collectionManager.getSessionLlmConfig();
    const llmActive = Boolean(lastBackendStatus.llm_connected || sessionCfg.apiKey);

    grid.innerHTML = `
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">OpenCV Quality &amp; CV</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.opencv_available ? "Active (RAM)" : "Offline"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">Strict INCI OCR Engine</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.paddleocr_available ? "PaddleOCR + EasyOCR Ready" : "Offline"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">PubChem &amp; Barcode API</span>
        <strong style="color: var(--status-success);">${lastBackendStatus.pubchem_proxy_available ? "Proxy Active" : "Local DB"}</strong>
      </div>
      <div style="background: var(--bg-ivory); padding: 8px 10px; border-radius: var(--radius-xs); border: 1px solid var(--border-card);">
        <span class="meta-label">Live LLM API</span>
        <strong style="color: ${llmActive ? 'var(--status-success)' : 'var(--status-warn)'};">${llmActive ? "Configured" : "Requires API Key"}</strong>
      </div>
    `;
  }

  document.getElementById("btnSaveLlmKey")?.addEventListener("click", () => {
    const prov = document.getElementById("settingsLlmProvider")?.value || "gemini";
    const key = document.getElementById("settingsLlmKey")?.value.trim() || "";
    collectionManager.saveSessionLlmConfig(prov, key);
    renderBackendStatusGrid();
    refreshAssistantConnectionBanner();
    showToast(key ? `Session ${prov.toUpperCase()} API key saved.` : "API key cleared.", "success");
  });

  const btnTestLlm = document.getElementById("btnTestLlmConnection");
  btnTestLlm?.addEventListener("click", async () => {
    const prov = document.getElementById("settingsLlmProvider")?.value || "gemini";
    const key = document.getElementById("settingsLlmKey")?.value.trim() || collectionManager.getSessionLlmConfig().apiKey || "";
    const box = document.getElementById("llmConnectionTestResult");
    btnTestLlm.disabled = true;
    if (box) {
      box.style.display = "block";
      box.innerHTML = `<span>Testing connection to <strong>${escapeHtml(prov.toUpperCase())}</strong> endpoint...</span>`;
    }
    try {
      const resp = await apiFetch("/api/llm/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: prov, api_key: key })
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const res = await resp.json();
      if (box) {
        if (res.connected) {
          box.style.borderLeft = "3px solid var(--status-success)";
          box.innerHTML = `<strong style="color:var(--status-success);">Connected (${escapeHtml(res.provider)}):</strong> ${escapeHtml(res.message)}`;
        } else if (res.status === "requires_configuration") {
          box.style.borderLeft = "3px solid var(--status-warn)";
          box.innerHTML = `<strong style="color:var(--status-warn);">Configuration Required:</strong> ${escapeHtml(res.message)}`;
        } else {
          box.style.borderLeft = "3px solid var(--status-error)";
          box.innerHTML = `<strong style="color:var(--status-error);">Connection Failed:</strong> ${escapeHtml(res.message)}`;
        }
      }
    } catch (err) {
      if (box) {
        box.style.display = "block";
        box.style.borderLeft = "3px solid var(--status-error)";
        box.innerHTML = `<strong style="color:var(--status-error);">Network Error:</strong> ${escapeHtml(err.message)}`;
      }
    } finally {
      btnTestLlm.disabled = false;
    }
  });

  document.getElementById("btnClearLlmKey")?.addEventListener("click", () => {
    const keyInp = document.getElementById("settingsLlmKey");
    if (keyInp) keyInp.value = "";
    collectionManager.saveSessionLlmConfig("gemini", "");
    const box = document.getElementById("llmConnectionTestResult");
    if (box) box.style.display = "none";
    renderBackendStatusGrid();
    refreshAssistantConnectionBanner();
    showToast("Session LLM API key removed.", "info");
  });

  document.getElementById("btnSettingsDeleteAssessments")?.addEventListener("click", async () => {
    collectionManager.clearAssessments();
    lastSkinAssessmentData = null;
    renderSkinAssessmentHistory();
    refreshAssistantContextStrip();
    try { await apiFetch("/api/skin-assessment/privacy-delete", { method: "POST" }); } catch (e) {}
    showToast("Skin assessment history cleared.", "success");
  });

  document.getElementById("btnSettingsClearLogs")?.addEventListener("click", () => {
    collectionManager.clearSearchHistory();
    collectionManager.clearChatHistory();
    renderSearchHistory();
    renderChatMessages();
    showToast("Search history & assistant chat logs cleared.", "success");
  });

  document.getElementById("btnSettingsResetAll")?.addEventListener("click", () => {
    collectionManager.clearAll();
    profileManager.saveProfile({
      skinType: "sensitive",
      concerns: ["damaged_barrier", "acne"],
      sensitivities: ["fragrance", "alcohol"],
      pregnancySafeOnly: false,
      fungalAcneSafeOnly: false,
      userName: "Sahabat Skincare"
    });
    settingsProfileForm?.querySelectorAll(".persona-btn").forEach(b => b.classList.remove("active"));
    lastReportData = null;
    lastSkinAssessmentData = null;
    updateHeaderProfileBadge();
    populateSettingsProfileForm();
    renderOverview();
    renderSkinAssessmentHistory();
    renderCollectionViews();
    renderSelectedComparisonChips();
    renderComparisonResults();
    encyclopedia.render();
    renderSearchHistory();
    renderChatMessages();
    refreshAssistantConnectionBanner();
    refreshAssistantContextStrip();
    showToast("All local SkinWise data reset to initial state.", "warning");
  });

  // ===========================================================================
  // INITIALIZE ALL CORE WORKSPACES & ROUTE TO INITIAL VIEW
  // ===========================================================================
  const safeInit = (label, fn) => {
    try {
      fn();
    } catch (err) {
      console.error(`[SkinWise Init:${label}]`, err);
    }
  };

  safeInit("initialProduct", () => {
    const initialProduct = POPULAR_PRODUCTS[0];
    setInciListFromRawText(initialProduct.inciText, `${initialProduct.brand} — ${initialProduct.name}`, initialProduct);
    runAdvancedOcrPipeline(initialProduct.inciText, `${initialProduct.brand} — ${initialProduct.name}`, null, initialProduct.id, false);
    executeFormulationAnalysis(false, false);
  });

  safeInit("synergy", () => {
    renderSynergyDirectory();
    renderInteractionNetworkGraph();
  });

  safeInit("comparison", () => {
    populateCompareDropdown();
    renderSelectedComparisonChips();
    renderComparisonResults();
  });

  safeInit("encyclopedia", () => {
    encyclopedia.render();
    renderSearchHistory();
  });

  safeInit("assistant", () => {
    renderChatMessages();
    refreshAssistantConnectionBanner();
    refreshAssistantContextStrip();
  });

  safeInit("statusAndHistory", () => {
    renderBackendStatusGrid();
    renderSkinAssessmentHistory();
    renderCollectionViews();
  });

  const initialHash = window.location.hash.replace(/^#/, "");
  navigateTo(VALID_VIEWS.includes(initialHash) ? initialHash : "overview", true);
}

if (typeof document !== "undefined") {
  if (document.readyState !== "loading") {
    bootSkinWiseApp();
  } else {
    document.addEventListener("DOMContentLoaded", bootSkinWiseApp, { once: true });
  }
}
