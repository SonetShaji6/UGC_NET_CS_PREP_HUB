(() => {
  const DB = window.UGC_NET_DB || [];
  const GUIDES = window.UGC_NET_GUIDES || {};
  const STORE_KEY = "ugc_net_prep_hub_v1";

  const SPRINT_PLAN = [
    { id: "d1_1", day: 1, text: "Take 1 Full 150-Q NTA CBT Simulation (180 mins) to lock in exam pacing (45m P1 + 125m P2)" },
    { id: "d1_2", day: 1, text: "Drill 2024–2025 Paper 2 CS PYQs in Discrete Structures, OS, DBMS & Algorithms" },
    { id: "d1_3", day: 1, text: "Solve 2024–2025 Paper 1 DI (Tables/%) + Reading Comprehension passages for speed" },
    { id: "d1_4", day: 1, text: "Review all Incorrect Attempts & Bookmark tricky formula/diagram questions" },
    { id: "d1_5", day: 1, text: "Revise CS Units 1–5 formulas (Logic, POSET, Cache, Normalization, Scheduling)" },
    { id: "d2_1", day: 2, text: "Run Weakest Units Drill (25 Qs) and fix remaining conceptual gaps" },
    { id: "d2_2", day: 2, text: "Revise CS Units 6–10 (Cyclomatic, Master Theorem, TOC/LR Parsers, Subnetting, A*)" },
    { id: "d2_3", day: 2, text: "Revise Paper 1 high-yield facts: Indian Logic (Hetvabhasa), NEP 2020, SDGs & Treaties" },
    { id: "d2_4", day: 2, text: "Re-solve all Bookmarked questions & do 2x 10-Min Rapid Fire sprints" },
    { id: "d2_5", day: 2, text: "Light evening skim of the Formula Sheet — sleep 7+ hours before exam!" }
  ];

  // Build sorted paper catalog
  const PAPER_CATALOG = (() => {
    const map = {};
    DB.forEach(q => {
      if (!map[q.paper_id]) {
        map[q.paper_id] = {
          paper_id: q.paper_id,
          paper_label: q.paper_label,
          paper_type: q.paper_type,
          year: q.year,
          total: 0
        };
      }
      map[q.paper_id].total++;
    });
    return Object.values(map).sort((a, b) => b.year - a.year || a.paper_label.localeCompare(b.paper_label));
  })();

  let state = loadState();
  let currentView = "dashboard";
  let bankPage = 1;
  const PAGE_SIZE = 20;
  let bankViewMode = "focus"; // "focus" | "list"
  let focusIndex = 0;
  let showGuide = false;
  let bmTab = "BOOKMARKED";
  let activeQuickChip = "ALL";
  let paperBrowserTab = "Paper 2 (Computer Science)";
  let cheatTab = "CS";

  // Mock test runtime
  let mockSession = null;
  let mockTimerId = null;

  function todayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          attempts: parsed.attempts || {},
          bookmarks: parsed.bookmarks || [],
          testHistory: parsed.testHistory || [],
          checklist: parsed.checklist || {},
          dailyLog: parsed.dailyLog || {},
          theme: parsed.theme || "light"
        };
      }
    } catch (e) {}
    return { attempts: {}, bookmarks: [], testHistory: [], checklist: {}, dailyLog: {}, theme: "light" };
  }

  function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    updatePills();
  }

  function recordDailyAttempt(qid) {
    const tk = todayKey();
    if (!state.dailyLog[tk]) state.dailyLog[tk] = [];
    if (!state.dailyLog[tk].includes(qid)) state.dailyLog[tk].push(qid);
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Theme
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("theme-toggle");
    btn.textContent = state.theme === "dark" ? "☀️" : "🌙";
  }

  document.getElementById("theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  document.getElementById("reset-progress-btn").addEventListener("click", () => {
    if (!confirm("Reset all saved attempts, bookmarks, checklist, and mock test history?")) return;
    state.attempts = {};
    state.bookmarks = [];
    state.testHistory = [];
    state.checklist = {};
    state.dailyLog = {};
    saveState();
    renderAll();
  });

  // Mobile menu
  const sidebar = document.getElementById("sidebar");
  document.getElementById("mobile-menu-btn").addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  // Navigation
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.view);
      sidebar.classList.remove("open");
    });
  });

  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    ["dashboard", "sprint", "bank", "mock", "bookmarks"].forEach(v => {
      const el = document.getElementById(`view-${v}`);
      if (el) el.style.display = v === view ? "block" : "none";
    });
    const titles = {
      dashboard: "Home & Question Papers",
      bank: "Practice PYQs (2,300 Questions)",
      sprint: "Formula & Concept Cheat Sheet",
      mock: "Timed Mock Test Studio",
      bookmarks: "Saved & Mistake Review"
    };
    document.getElementById("page-title").textContent = titles[view] || "UGC NET Prep Hub";
    if (view === "dashboard") renderDashboard();
    if (view === "sprint") renderSprintView();
    if (view === "bank") renderBank();
    if (view === "bookmarks") renderBookmarks();
  }

  function updatePills() {
    document.getElementById("nav-total-pill").textContent = DB.length;
    document.getElementById("nav-bm-pill").textContent = state.bookmarks.length;
    const todayCnt = (state.dailyLog[todayKey()] || []).length;
    const sprintPill = document.getElementById("today-sprint-pill");
    if (sprintPill) sprintPill.textContent = `Today: ${todayCnt} Qs`;
  }

  // Global Quick Finder
  const finderInput = document.getElementById("global-finder-input");
  const finderDrop = document.getElementById("global-finder-dropdown");

  function openPaperInBank(paperId, paperType) {
    setQuickChip("ALL");
    document.getElementById("f-paper").value = paperType || "ALL";
    populatePaperIdFilter();
    populateUnitFilter();
    document.getElementById("f-paper-id").value = paperId;
    document.getElementById("f-unit").value = "ALL";
    populateTopicFilter();
    populateSubtopicFilter();
    const list = getFilteredQuestions();
    const firstUn = list.findIndex(q => !state.attempts[q.id]?.selected);
    focusIndex = firstUn >= 0 ? firstUn : 0;
    bankPage = 1;
    switchView("bank");
  }

  function openUnitInBank(unit, paperType) {
    setQuickChip("ALL");
    document.getElementById("f-paper").value = paperType || "ALL";
    populatePaperIdFilter();
    populateUnitFilter();
    document.getElementById("f-paper-id").value = "ALL";
    document.getElementById("f-unit").value = unit;
    populateTopicFilter();
    populateSubtopicFilter();
    focusIndex = 0;
    bankPage = 1;
    switchView("bank");
  }

  function renderGlobalFinder() {
    const q = finderInput.value.trim().toLowerCase();
    if (!q) {
      finderDrop.style.display = "none";
      return;
    }
    const matchedPapers = PAPER_CATALOG.filter(p =>
      `${p.paper_label} ${p.paper_type} ${p.year}`.toLowerCase().includes(q)
    ).slice(0, 5);

    const allUnits = [...new Set(DB.map(x => x.unit))];
    const matchedUnits = allUnits.filter(u => u.toLowerCase().includes(q)).slice(0, 5);

    const matchedGuides = Object.entries(GUIDES).filter(([u, g]) =>
      `${u} ${g.summary || ""} ${(g.formulas || []).join(" ")}`.toLowerCase().includes(q)
    ).slice(0, 4);

    let html = "";
    if (matchedPapers.length) {
      html += `<div class="finder-section-hdr">📄 Question Papers</div>`;
      html += matchedPapers.map(p => `
        <button class="finder-item" data-find-paper="${esc(p.paper_id)}" data-find-ptype="${esc(p.paper_type)}">
          <span>${esc(p.paper_label)}</span>
          <span class="pill">${p.paper_type.startsWith("Paper 1") ? "Paper 1" : "CS"} • ${p.total} Qs</span>
        </button>
      `).join("");
    }
    if (matchedUnits.length) {
      html += `<div class="finder-section-hdr">📚 Syllabus Units</div>`;
      html += matchedUnits.map(u => {
        const pt = DB.find(x => x.unit === u)?.paper_type || "ALL";
        return `
          <button class="finder-item" data-find-unit="${esc(u)}" data-find-ptype="${esc(pt)}">
            <span>${esc(u)}</span>
            <span class="pill">Practice</span>
          </button>
        `;
      }).join("");
    }
    if (matchedGuides.length) {
      html += `<div class="finder-section-hdr">⚡ Formulas &amp; Concepts</div>`;
      html += matchedGuides.map(([u]) => `
        <button class="finder-item" data-find-guide="${esc(u)}">
          <span>Formulas: ${esc(u)}</span>
          <span class="pill">Cheat Sheet</span>
        </button>
      `).join("");
    }
    html += `<div class="finder-section-hdr">🔎 Question Bank</div>`;
    html += `
      <button class="finder-item" data-find-search="${esc(finderInput.value.trim())}">
        <span>Search all 2,300 questions for "<strong>${esc(finderInput.value.trim())}</strong>"</span>
        <span class="pill">Enter</span>
      </button>
    `;

    finderDrop.innerHTML = html;
    finderDrop.style.display = "block";

    finderDrop.querySelectorAll("[data-find-paper]").forEach(b => b.addEventListener("click", () => {
      finderDrop.style.display = "none";
      openPaperInBank(b.dataset.findPaper, b.dataset.findPtype);
    }));
    finderDrop.querySelectorAll("[data-find-unit]").forEach(b => b.addEventListener("click", () => {
      finderDrop.style.display = "none";
      openUnitInBank(b.dataset.findUnit, b.dataset.findPtype);
    }));
    finderDrop.querySelectorAll("[data-find-guide]").forEach(b => b.addEventListener("click", () => {
      finderDrop.style.display = "none";
      cheatTab = "ALL";
      document.getElementById("cheat-search").value = finderInput.value.trim();
      switchView("sprint");
    }));
    finderDrop.querySelectorAll("[data-find-search]").forEach(b => b.addEventListener("click", () => {
      finderDrop.style.display = "none";
      setQuickChip("ALL");
      document.getElementById("f-paper").value = "ALL";
      populatePaperIdFilter();
      populateUnitFilter();
      document.getElementById("f-search").value = b.dataset.findSearch;
      focusIndex = 0;
      bankPage = 1;
      switchView("bank");
    }));
  }

  finderInput?.addEventListener("input", renderGlobalFinder);
  finderInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && finderInput.value.trim()) {
      finderDrop.style.display = "none";
      setQuickChip("ALL");
      document.getElementById("f-paper").value = "ALL";
      populatePaperIdFilter();
      populateUnitFilter();
      document.getElementById("f-search").value = finderInput.value.trim();
      focusIndex = 0;
      bankPage = 1;
      switchView("bank");
    } else if (e.key === "Escape") {
      finderDrop.style.display = "none";
      finderInput.blur();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".global-finder-wrap") && finderDrop) {
      finderDrop.style.display = "none";
    }
  });

  // Image Zoom Lightbox
  const lightbox = document.getElementById("img-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  document.addEventListener("click", (e) => {
    const img = e.target.closest(".pyq-figure-img");
    if (img && lightbox && lightboxImg) {
      lightboxImg.src = img.src;
      lightbox.style.display = "flex";
    } else if (e.target === lightbox || e.target.id === "lightbox-close") {
      if (lightbox) lightbox.style.display = "none";
    }
  });

  // Build sidebar unit trees
  function buildSidebarTrees() {
    const csCounts = {}, p1Counts = {};
    DB.forEach(q => {
      if (q.paper_type.includes("Computer Science")) {
        csCounts[q.unit] = (csCounts[q.unit] || 0) + 1;
      } else {
        p1Counts[q.unit] = (p1Counts[q.unit] || 0) + 1;
      }
    });

    const renderTree = (elId, counts, paperType) => {
      const el = document.getElementById(elId);
      el.innerHTML = "";
      Object.keys(counts).sort((a, b) => {
        const na = parseInt(a.match(/\d+/)?.[0] || 0, 10);
        const nb = parseInt(b.match(/\d+/)?.[0] || 0, 10);
        return na - nb || a.localeCompare(b);
      }).forEach(unit => {
        const btn = document.createElement("button");
        btn.className = "unit-chip";
        const shortName = unit.replace(/^Unit\s+[IVX\d]+:\s*/i, "");
        btn.innerHTML = `<span>${esc(shortName)}</span><span class="pill">${counts[unit]}</span>`;
        btn.addEventListener("click", () => {
          openUnitInBank(unit, paperType);
          sidebar.classList.remove("open");
        });
        el.appendChild(btn);
      });
    };

    renderTree("cs-unit-tree", csCounts, "Paper 2 (Computer Science)");
    renderTree("p1-unit-tree", p1Counts, "Paper 1 (General Aptitude)");
  }

  // Paper Browser on Home
  function renderPaperBrowser() {
    const grid = document.getElementById("paper-browser-grid");
    if (!grid) return;
    const papers = PAPER_CATALOG.filter(p => p.paper_type === paperBrowserTab);
    grid.innerHTML = papers.map(p => {
      const qs = DB.filter(q => q.paper_id === p.paper_id);
      const solved = qs.filter(q => state.attempts[q.id]?.selected).length;
      const pct = Math.round((solved / p.total) * 100);
      return `
        <button class="paper-card" data-open-paper="${esc(p.paper_id)}" data-open-ptype="${esc(p.paper_type)}">
          <div class="paper-card-title">${esc(p.paper_label)}</div>
          <div class="paper-card-meta">
            <span>${p.total} Questions</span>
            <span>${solved}/${p.total} Solved</span>
          </div>
          <div class="paper-progress-bar"><div class="paper-progress-fill" style="width:${pct}%"></div></div>
        </button>
      `;
    }).join("");

    grid.querySelectorAll("[data-open-paper]").forEach(btn => {
      btn.addEventListener("click", () => openPaperInBank(btn.dataset.openPaper, btn.dataset.openPtype));
    });
  }

  document.querySelectorAll("[data-pbtab]").forEach(btn => {
    btn.addEventListener("click", () => {
      paperBrowserTab = btn.dataset.pbtab;
      document.querySelectorAll("[data-pbtab]").forEach(b => b.classList.toggle("active", b.dataset.pbtab === paperBrowserTab));
      renderPaperBrowser();
    });
  });

  // Dashboard
  function renderDashboard() {
    const attKeys = Object.keys(state.attempts);
    const attemptedCount = attKeys.filter(k => state.attempts[k].selected).length;
    const correctCount = attKeys.filter(k => state.attempts[k].isCorrect).length;
    const acc = attemptedCount ? Math.round((correctCount / attemptedCount) * 100) : 0;

    const donePlan = SPRINT_PLAN.filter(it => state.checklist[it.id]).length;
    const miniEl = document.getElementById("sprint-plan-mini");
    if (miniEl) {
      miniEl.innerHTML = `
        <div style="font-weight:800;color:var(--accent);margin-bottom:4px;">2-Day Checklist</div>
        <div style="font-size:20px;font-weight:800;">${donePlan} / ${SPRINT_PLAN.length} Done</div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">Today: ${(state.dailyLog[todayKey()] || []).length} Qs solved</div>
      `;
    }

    document.getElementById("dashboard-stats").innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Total PYQ Bank</div>
        <div class="stat-value">${DB.length.toLocaleString()}</div>
        <div class="stat-sub">13 CS + 20 Paper 1 Papers</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Questions Attempted</div>
        <div class="stat-value">${attemptedCount}</div>
        <div class="stat-sub">${Math.round((attemptedCount / DB.length) * 100)}% Coverage</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Overall Accuracy</div>
        <div class="stat-value">${acc}%</div>
        <div class="stat-sub">${correctCount} Correct / ${attemptedCount - correctCount} Incorrect</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bookmarked &amp; Tests</div>
        <div class="stat-value">${state.bookmarks.length} / ${state.testHistory.length}</div>
        <div class="stat-sub">Saved for revision • Mock tests</div>
      </div>
    `;

    renderPaperBrowser();

    const paperFilter = document.getElementById("dash-paper-filter").value;
    const subset = paperFilter === "ALL" ? DB : DB.filter(q => q.paper_type === paperFilter);

    const unitCounts = {};
    const yearCounts = {};
    subset.forEach(q => {
      unitCounts[q.unit] = (unitCounts[q.unit] || 0) + 1;
      yearCounts[q.year] = (yearCounts[q.year] || 0) + 1;
    });

    const maxUnit = Math.max(1, ...Object.values(unitCounts));
    const tcEl = document.getElementById("topic-chart");
    tcEl.innerHTML = Object.entries(unitCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([u, c]) => `
        <div class="bar-row" data-jump-unit="${esc(u)}">
          <div class="bar-label" title="${esc(u)}">${esc(u)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${(c / maxUnit) * 100}%"></div></div>
          <div class="bar-val">${c}</div>
        </div>
      `).join("");

    tcEl.querySelectorAll("[data-jump-unit]").forEach(row => {
      row.addEventListener("click", () => {
        const u = row.dataset.jumpUnit;
        const ptype = DB.find(q => q.unit === u)?.paper_type || "ALL";
        openUnitInBank(u, ptype);
      });
    });

    const maxYear = Math.max(1, ...Object.values(yearCounts));
    const ycEl = document.getElementById("year-chart");
    ycEl.innerHTML = Object.entries(yearCounts)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([y, c]) => `
        <div class="bar-row" style="grid-template-columns:70px 1fr 55px" data-jump-year="${y}">
          <div class="bar-label">${y}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${(c / maxYear) * 100}%"></div></div>
          <div class="bar-val">${c} Qs</div>
        </div>
      `).join("");

    ycEl.querySelectorAll("[data-jump-year]").forEach(row => {
      row.addEventListener("click", () => {
        setQuickChip("ALL");
        document.getElementById("f-paper").value = paperFilter;
        populatePaperIdFilter();
        populateUnitFilter();
        document.getElementById("f-year").value = row.dataset.jumpYear;
        bankPage = 1;
        focusIndex = 0;
        switchView("bank");
      });
    });

    const histEl = document.getElementById("test-history-box");
    if (!state.testHistory.length) {
      histEl.innerHTML = `<p style="color:var(--muted);font-size:13px;">No mock tests completed yet. Launch a Full 150-Q NTA CBT Simulation or 25-Q Drill above to track your score!</p>`;
    } else {
      histEl.innerHTML = `
        <table class="guide-table">
          <thead><tr><th>Date</th><th>Scope</th><th>Score</th><th>Accuracy</th><th>Marks</th></tr></thead>
          <tbody>
            ${state.testHistory.slice().reverse().slice(0, 8).map(t => `
              <tr>
                <td>${esc(t.date)}</td>
                <td>${esc(t.scope)}</td>
                <td><strong>${t.correct}/${t.total}</strong></td>
                <td>${t.accuracy}%</td>
                <td>${t.correct * 2}/${t.total * 2}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      `;
    }
  }

  document.getElementById("dash-paper-filter").addEventListener("change", renderDashboard);

  // Sprint Command Center Buttons
  document.getElementById("hero-full-cbt-btn")?.addEventListener("click", () => {
    startFullNtaMock();
    switchView("mock");
  });
  document.getElementById("launch-full-cbt-btn")?.addEventListener("click", startFullNtaMock);
  document.getElementById("launch-cs100-btn")?.addEventListener("click", () => {
    const csPool = DB.filter(q => q.paper_type.startsWith("Paper 2") && q.correct_answer)
      .sort(() => Math.random() - 0.5).slice(0, 100);
    startMockWithPool(csPool, "Paper 2 CS Full Mock (100 Qs)", 120);
  });
  document.getElementById("launch-p1-50-btn")?.addEventListener("click", () => {
    const p1Pool = DB.filter(q => q.paper_type.startsWith("Paper 1") && q.correct_answer)
      .sort(() => Math.random() - 0.5).slice(0, 50);
    startMockWithPool(p1Pool, "Paper 1 Full Mock (50 Qs)", 60);
  });

  document.getElementById("hero-recent-pyq-btn")?.addEventListener("click", () => {
    document.getElementById("f-paper").value = "ALL";
    populatePaperIdFilter();
    populateUnitFilter();
    populateTopicFilter();
    populateSubtopicFilter();
    setQuickChip("RECENT");
    bankPage = 1;
    focusIndex = 0;
    switchView("bank");
  });

  document.getElementById("hero-weak-drill-btn")?.addEventListener("click", () => {
    startWeakestDrill();
    switchView("mock");
  });

  document.getElementById("hero-rapid-btn")?.addEventListener("click", () => {
    const recentPool = DB.filter(q => (q.year >= 2024) && q.correct_answer)
      .sort(() => Math.random() - 0.5)
      .slice(0, 10);
    if (!recentPool.length) return;
    startMockWithPool(recentPool, "10-Min Rapid Fire (2024–2025 High-Yield)", 12);
    switchView("mock");
  });

  document.getElementById("hero-cheat-btn")?.addEventListener("click", () => switchView("sprint"));

  function startFullNtaMock() {
    const p1Pool = DB.filter(q => q.paper_type.startsWith("Paper 1") && q.correct_answer)
      .sort(() => Math.random() - 0.5)
      .slice(0, 50);
    const csPool = DB.filter(q => q.paper_type.startsWith("Paper 2") && q.correct_answer)
      .sort(() => Math.random() - 0.5)
      .slice(0, 100);
    const combined = [...p1Pool, ...csPool];
    if (!combined.length) { alert("Insufficient questions for full CBT simulation."); return; }
    startMockWithPool(combined, "Full NTA UGC NET CBT (50 P1 + 100 CS)", 180);
  }

  function startWeakestDrill() {
    const unitStats = {};
    DB.forEach(q => {
      if (!q.correct_answer) return;
      if (!unitStats[q.unit]) unitStats[q.unit] = { total: 0, attempted: 0, correct: 0 };
      unitStats[q.unit].total++;
      const att = state.attempts[q.id];
      if (att?.selected) {
        unitStats[q.unit].attempted++;
        if (att.isCorrect) unitStats[q.unit].correct++;
      }
    });
    const rankedUnits = Object.entries(unitStats)
      .sort((a, b) => {
        const accA = a[1].attempted ? a[1].correct / a[1].attempted : 0.45;
        const accB = b[1].attempted ? b[1].correct / b[1].attempted : 0.45;
        return accA - accB || b[1].total - a[1].total;
      })
      .slice(0, 4)
      .map(x => x[0]);

    const pool = DB.filter(q => rankedUnits.includes(q.unit) && q.correct_answer && !state.attempts[q.id]?.isCorrect)
      .sort(() => Math.random() - 0.5)
      .slice(0, 25);
    if (!pool.length) {
      const fallback = DB.filter(q => q.correct_answer).sort(() => Math.random() - 0.5).slice(0, 25);
      startMockWithPool(fallback, "Targeted 25-Q Practice Drill");
      return;
    }
    startMockWithPool(pool, `Weakest Units Drill (${rankedUnits.map(u => u.split(":")[0]).join(", ")})`);
  }

  // Formula Sheet View
  function renderSprintView() {
    const doneCnt = SPRINT_PLAN.filter(it => state.checklist[it.id]).length;
    document.getElementById("checklist-pct-badge").textContent = `${doneCnt} / ${SPRINT_PLAN.length}`;

    const renderCol = (day, title) => `
      <div class="checklist-col">
        <h3>${title}</h3>
        ${SPRINT_PLAN.filter(it => it.day === day).map(it => {
          const checked = Boolean(state.checklist[it.id]);
          return `
            <label class="checklist-item ${checked ? "done" : ""}">
              <input type="checkbox" data-chk="${esc(it.id)}" ${checked ? "checked" : ""} />
              <span>${esc(it.text)}</span>
            </label>
          `;
        }).join("")}
      </div>
    `;

    const chkBox = document.getElementById("sprint-checklist-box");
    chkBox.innerHTML = renderCol(1, "Day 1: Core Speed, 2024–2025 PYQs & Full CBT") + renderCol(2, "Day 2: Weak Units, Paper 1 Facts & Final Formula Skim");
    chkBox.querySelectorAll("[data-chk]").forEach(cb => {
      cb.addEventListener("change", () => {
        state.checklist[cb.dataset.chk] = cb.checked;
        saveState();
        renderSprintView();
      });
    });

    renderCheatSheet();
  }

  function renderCheatSheet() {
    const qstr = document.getElementById("cheat-search").value.trim().toLowerCase();
    const grid = document.getElementById("cheat-sheet-grid");
    const jumpBox = document.getElementById("cheat-jump-pills");

    document.querySelectorAll("[data-ctab]").forEach(b => b.classList.toggle("active", b.dataset.ctab === cheatTab));

    const entries = Object.entries(GUIDES).filter(([unit, g]) => {
      const isP1 = /^Unit\s+[IVX]+:/i.test(unit);
      if (cheatTab === "CS" && isP1) return false;
      if (cheatTab === "P1" && !isP1) return false;
      if (qstr) {
        const hay = `${unit} ${g.summary || ""} ${(g.formulas || []).join(" ")} ${JSON.stringify(g.table || {})}`.toLowerCase();
        if (!hay.includes(qstr)) return false;
      }
      return true;
    });

    if (jumpBox) {
      jumpBox.innerHTML = entries.map(([unit], idx) => {
        const short = unit.replace(/^Unit\s+([IVX\d]+):\s*/i, "$1. ");
        return `<button class="quick-chip" data-cjump="cheat-u-${idx}">${esc(short)}</button>`;
      }).join("");
      jumpBox.querySelectorAll("[data-cjump]").forEach(b => {
        b.addEventListener("click", () => {
          document.getElementById(b.dataset.cjump)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    }

    if (!entries.length) {
      grid.innerHTML = `<p style="color:var(--muted);font-size:13px;">No matching formulas or units found.</p>`;
      return;
    }

    grid.innerHTML = entries.map(([unit, g], idx) => {
      const isP1 = /^Unit\s+[IVX]+:/i.test(unit);
      const ptype = isP1 ? "Paper 1 (General Aptitude)" : "Paper 2 (Computer Science)";
      return `
        <div class="cheat-card" id="cheat-u-${idx}">
          <div class="cheat-card-hdr">
            <div>
              <span class="marks-pill" style="margin-bottom:4px;display:inline-block;">${isP1 ? "Paper 1" : "Paper 2 CS"}</span>
              <h3>${esc(unit)}</h3>
            </div>
            <div class="cheat-card-actions">
              <button class="btn btn-sm btn-primary" data-cheat-practice="${esc(unit)}" data-cheat-ptype="${esc(ptype)}">Practice PYQs</button>
              <button class="btn btn-sm" data-cheat-recent="${esc(unit)}" data-cheat-ptype="${esc(ptype)}">🔥 2024–25</button>
            </div>
          </div>
          <p style="font-size:12.5px;color:var(--muted);">${esc(g.summary)}</p>
          ${g.formulas ? `<ul class="formula-list">${g.formulas.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
          ${g.table ? `<table class="guide-table"><thead><tr>${g.table.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}
        </div>
      `;
    }).join("");

    grid.querySelectorAll("[data-cheat-practice]").forEach(b => {
      b.addEventListener("click", () => openUnitInBank(b.dataset.cheatPractice, b.dataset.cheatPtype));
    });

    grid.querySelectorAll("[data-cheat-recent]").forEach(b => {
      b.addEventListener("click", () => {
        document.getElementById("f-paper").value = b.dataset.cheatPtype;
        populatePaperIdFilter();
        populateUnitFilter();
        document.getElementById("f-unit").value = b.dataset.cheatRecent;
        populateTopicFilter();
        populateSubtopicFilter();
        setQuickChip("RECENT");
        bankPage = 1;
        focusIndex = 0;
        switchView("bank");
      });
    });
  }

  document.querySelectorAll("[data-ctab]").forEach(btn => {
    btn.addEventListener("click", () => {
      cheatTab = btn.dataset.ctab;
      renderCheatSheet();
    });
  });
  document.getElementById("cheat-search")?.addEventListener("input", renderCheatSheet);
  document.getElementById("print-cheat-btn")?.addEventListener("click", () => window.print());

  // Filters Population
  function populateYearFilters() {
    const years = [...new Set(DB.map(q => q.year))].sort((a, b) => a - b);
    ["f-year", "m-year"].forEach(id => {
      const sel = document.getElementById(id);
      const cur = sel.value;
      sel.innerHTML = `<option value="ALL">All Years (2019–2025)</option>` + years.map(y => `<option value="${y}">${y}</option>`).join("");
      if ([...sel.options].some(o => o.value === cur)) sel.value = cur;
    });
  }

  function populatePaperIdFilter() {
    const p = document.getElementById("f-paper").value;
    const sel = document.getElementById("f-paper-id");
    if (!sel) return;
    const papers = PAPER_CATALOG.filter(x => p === "ALL" || x.paper_type === p);
    sel.innerHTML = `<option value="ALL">All ${papers.length} Exam Papers</option>` +
      papers.map(x => `<option value="${esc(x.paper_id)}">${esc(x.paper_label)} (${x.paper_type.startsWith("Paper 1") ? "P1" : "CS"})</option>`).join("");
  }

  function populateUnitFilter(targetPaperId = "f-paper", targetUnitId = "f-unit") {
    const p = document.getElementById(targetPaperId).value;
    const subset = p === "ALL" ? DB : DB.filter(q => q.paper_type === p);
    const units = [...new Set(subset.map(q => q.unit))].sort();
    const sel = document.getElementById(targetUnitId);
    sel.innerHTML = `<option value="ALL">All Units (${units.length})</option>` + units.map(u => `<option value="${esc(u)}">${esc(u)}</option>`).join("");
  }

  function populateTopicFilter() {
    const p = document.getElementById("f-paper").value;
    const u = document.getElementById("f-unit").value;
    const subset = DB.filter(q => (p === "ALL" || q.paper_type === p) && (u === "ALL" || q.unit === u));
    const topics = [...new Set(subset.map(q => q.topic))].sort();
    document.getElementById("f-topic").innerHTML = `<option value="ALL">All Topics (${topics.length})</option>` + topics.map(t => `<option value="${esc(t)}">${esc(t)}</option>`).join("");
  }

  function populateSubtopicFilter() {
    const p = document.getElementById("f-paper").value;
    const u = document.getElementById("f-unit").value;
    const t = document.getElementById("f-topic").value;
    const subset = DB.filter(q =>
      (p === "ALL" || q.paper_type === p) &&
      (u === "ALL" || q.unit === u) &&
      (t === "ALL" || q.topic === t)
    );
    const subs = [...new Set(subset.map(q => q.subtopic))].sort();
    document.getElementById("f-subtopic").innerHTML = `<option value="ALL">All Subtopics (${subs.length})</option>` + subs.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join("");
  }

  function setQuickChip(chip) {
    activeQuickChip = chip;
    document.querySelectorAll("[data-qchip]").forEach(b => b.classList.toggle("active", b.dataset.qchip === chip));
    if (chip === "UNATTEMPTED" || chip === "WRONG" || chip === "BOOKMARKED") {
      document.getElementById("f-status").value = chip;
    } else if (chip === "ALL") {
      document.getElementById("f-status").value = "ALL";
      document.getElementById("f-year").value = "ALL";
    } else {
      document.getElementById("f-status").value = "ALL";
    }
  }

  document.querySelectorAll("[data-qchip]").forEach(btn => {
    btn.addEventListener("click", () => {
      setQuickChip(btn.dataset.qchip);
      bankPage = 1;
      focusIndex = 0;
      renderBank();
    });
  });

  document.getElementById("toggle-more-filters-btn")?.addEventListener("click", () => {
    const drawer = document.getElementById("bank-more-filters");
    const btn = document.getElementById("toggle-more-filters-btn");
    const isOpen = drawer.style.display !== "none";
    drawer.style.display = isOpen ? "none" : "block";
    btn.textContent = isOpen ? "⚙️ More Filters ▾" : "⚙️ Fewer Filters ▴";
    btn.setAttribute("aria-expanded", String(!isOpen));
  });

  document.getElementById("clear-filters-btn")?.addEventListener("click", () => {
    setQuickChip("ALL");
    document.getElementById("f-paper").value = "ALL";
    populatePaperIdFilter();
    populateUnitFilter();
    document.getElementById("f-paper-id").value = "ALL";
    document.getElementById("f-unit").value = "ALL";
    populateTopicFilter();
    populateSubtopicFilter();
    document.getElementById("f-search").value = "";
    bankPage = 1;
    focusIndex = 0;
    renderBank();
  });

  function getFilteredQuestions() {
    const p = document.getElementById("f-paper").value;
    const pid = document.getElementById("f-paper-id")?.value || "ALL";
    const u = document.getElementById("f-unit").value;
    const t = document.getElementById("f-topic").value;
    const st = document.getElementById("f-subtopic").value;
    const y = document.getElementById("f-year").value;
    const status = document.getElementById("f-status").value;
    const qstr = document.getElementById("f-search").value.trim().toLowerCase();

    return DB.filter(q => {
      if (p !== "ALL" && q.paper_type !== p) return false;
      if (pid !== "ALL" && q.paper_id !== pid) return false;
      if (u !== "ALL" && q.unit !== u) return false;
      if (t !== "ALL" && q.topic !== t) return false;
      if (st !== "ALL" && q.subtopic !== st) return false;
      if (activeQuickChip === "RECENT" && q.year < 2024) return false;
      if (activeQuickChip === "PASSAGE" && !q.passage && !q.passage_figure) return false;
      if (y !== "ALL" && String(q.year) !== y) return false;
      const att = state.attempts[q.id];
      if (status === "UNATTEMPTED" && att?.selected) return false;
      if (status === "CORRECT" && !att?.isCorrect) return false;
      if (status === "WRONG" && (!att?.selected || att?.isCorrect)) return false;
      if (status === "BOOKMARKED" && !state.bookmarks.includes(q.id)) return false;
      if (qstr) {
        const hay = `${q.question} ${q.paper_label} Q${q.qnum} ${q.topic} ${q.subtopic} ${Object.values(q.options || {}).join(" ")}`.toLowerCase();
        if (!hay.includes(qstr)) return false;
      }
      return true;
    });
  }

  ["f-paper", "f-paper-id", "f-unit", "f-topic", "f-subtopic", "f-year", "f-status"].forEach(id => {
    document.getElementById(id)?.addEventListener("change", () => {
      if (id === "f-paper") { populatePaperIdFilter(); populateUnitFilter(); populateTopicFilter(); populateSubtopicFilter(); }
      if (id === "f-unit") { populateTopicFilter(); populateSubtopicFilter(); }
      if (id === "f-topic") { populateSubtopicFilter(); }
      if (id === "f-year" && activeQuickChip === "RECENT") setQuickChip("ALL");
      bankPage = 1;
      focusIndex = 0;
      renderBank();
    });
  });
  document.getElementById("f-search").addEventListener("input", () => { bankPage = 1; focusIndex = 0; renderBank(); });

  document.getElementById("mode-focus-btn")?.addEventListener("click", () => {
    bankViewMode = "focus";
    document.getElementById("mode-focus-btn").classList.add("active");
    document.getElementById("mode-list-btn").classList.remove("active");
    renderBank();
  });
  document.getElementById("mode-list-btn")?.addEventListener("click", () => {
    bankViewMode = "list";
    document.getElementById("mode-list-btn").classList.add("active");
    document.getElementById("mode-focus-btn").classList.remove("active");
    renderBank();
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && lightbox.style.display === "flex") {
      lightbox.style.display = "none";
      return;
    }
    const tag = (document.activeElement?.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

    if (e.key === "/" && finderInput) {
      e.preventDefault();
      finderInput.focus();
      return;
    }

    if (currentView === "bank" && bankViewMode === "focus") {
      const filtered = getFilteredQuestions();
      if (!filtered.length) return;
      const q = filtered[focusIndex];
      if (!q) return;

      if (e.key === "ArrowLeft" && focusIndex > 0) {
        focusIndex--;
        renderBank();
      } else if (e.key === "ArrowRight" && focusIndex < filtered.length - 1) {
        focusIndex++;
        renderBank();
      } else if (/^[1-4]$/.test(e.key) || /^[a-dA-D]$/.test(e.key)) {
        const labels = q.option_labels && q.option_labels.length ? q.option_labels : ["A", "B", "C", "D"];
        const idx = /^[1-4]$/.test(e.key) ? parseInt(e.key, 10) - 1 : e.key.toUpperCase().charCodeAt(0) - 65;
        if (labels[idx]) {
          state.attempts[q.id] = { ...(state.attempts[q.id] || {}), selected: labels[idx] };
          saveState();
          renderBank();
        }
      } else if (e.key === "Enter") {
        const cur = state.attempts[q.id] || {};
        if (cur.selected) {
          state.attempts[q.id] = { ...cur, revealed: true, isCorrect: cur.selected === q.correct_answer };
          recordDailyAttempt(q.id);
          saveState();
          renderBank();
        }
      } else if (e.key.toLowerCase() === "s") {
        const cur = state.attempts[q.id] || {};
        state.attempts[q.id] = {
          ...cur,
          revealed: !cur.revealed,
          isCorrect: cur.selected ? cur.selected === q.correct_answer : cur.isCorrect
        };
        saveState();
        renderBank();
      } else if (e.key.toLowerCase() === "b") {
        if (state.bookmarks.includes(q.id)) state.bookmarks = state.bookmarks.filter(x => x !== q.id);
        else state.bookmarks.push(q.id);
        saveState();
        renderBank();
      }
    }
  });

  document.getElementById("toggle-guide-btn").addEventListener("click", () => {
    showGuide = !showGuide;
    renderTopicGuide();
  });

  function renderTopicGuide() {
    const box = document.getElementById("topic-guide-container");
    const u = document.getElementById("f-unit").value;
    const guideBtn = document.getElementById("toggle-guide-btn");
    if (guideBtn) guideBtn.style.display = (u !== "ALL" && GUIDES[u]) ? "inline-flex" : "none";
    if (!showGuide || u === "ALL" || !GUIDES[u]) {
      box.innerHTML = "";
      return;
    }
    const g = GUIDES[u];
    box.innerHTML = `
      <div class="guide-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="color:var(--accent);font-size:15px;">📘 Study Guide: ${esc(u)}</h3>
          <div style="font-size:12px;">
            ${(g.refs || []).map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener" style="color:var(--accent-2);font-weight:600;margin-left:10px;">🔗 ${esc(r.title)}</a>`).join("")}
          </div>
        </div>
        <p style="font-size:13px;margin-top:6px;">${esc(g.summary)}</p>
        ${g.svgFlow ? g.svgFlow : ""}
        <div class="guide-grid">
          ${g.formulas ? `<div><strong style="font-size:12.5px;">Key Formulas &amp; Rules</strong><ul class="formula-list" style="margin-top:6px;">${g.formulas.map(f => `<li>${esc(f)}</li>`).join("")}</ul></div>` : ""}
          ${g.table ? `<div><strong style="font-size:12.5px;">Quick Comparison Table</strong><table class="guide-table"><thead><tr>${g.table.headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
        </div>
        ${g.diagrams ? `<div class="diagram-strip">${g.diagrams.map(d => `<div class="diagram-card"><img src="${esc(d.src)}" alt="${esc(d.caption)}" loading="lazy"/><p>${esc(d.caption)} (<a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">${esc(d.sourceName)}</a>)</p></div>`).join("")}</div>` : ""}
      </div>
    `;
  }

  const STRUCTURED_LINE_RE = /^(Statement\s+(?:I|II|1|2)\s*:|Assertion\s*\(A\)\s*:|Reason\s*\(R\)\s*:|List\s*[-\s]?(?:I|II|1|2)\b|\([A-E]\)\s+|[A-E]\.\s+|[IVX]+\.\s+|\d+\.\s+|Step\s+\d+\s*[:.]|#include|int\s+main|void\s+|printf|scanf|return\s+|for\s*\(|while\s*\(|if\s*\(|\{|\}|SELECT\s+|FROM\s+|WHERE\s+)/i;
  const CODE_LINE_RE = /^(\s*#include|\s*(?:int|void|char|float|double|struct)\s+[a-zA-Z_]|\s*(?:printf|scanf|cout|cin|return|for|while|if|else|switch)\b|\s*[{}];?\s*$|\s*(?:SELECT|FROM|WHERE|INSERT|UPDATE|CREATE TABLE)\b)/;

  function unwrapSoftLines(raw) {
    if (!raw) return "";
    let text = String(raw).replace(/\r\n?/g, "\n").replace(/([a-zA-Z])-\n([a-zA-Z])/g, "$1-$2");
    const lines = text.split("\n");
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const cur = lines[i].trimEnd();
      if (!cur.trim()) { out.push(""); continue; }
      if (out.length === 0 || out[out.length - 1] === "") { out.push(cur.trim()); continue; }
      const prev = out[out.length - 1];
      const curTrim = cur.trim();
      const isCodeOrStruct = CODE_LINE_RE.test(prev) || CODE_LINE_RE.test(curTrim) || STRUCTURED_LINE_RE.test(curTrim);
      const prevEndsHard = /[:;.?!}\]]$/.test(prev) || prev.endsWith(":");
      if (isCodeOrStruct || prevEndsHard) out.push(curTrim);
      else out[out.length - 1] = prev + " " + curTrim;
    }
    return out.join("\n");
  }

  function formatQuestionHtml(raw) {
    const text = unwrapSoftLines(raw);
    const lines = text.split("\n");
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) { i++; continue; }
      if (CODE_LINE_RE.test(line)) {
        const codeLines = [];
        while (i < lines.length && (CODE_LINE_RE.test(lines[i].trim()) || (!lines[i].trim() && i + 1 < lines.length && CODE_LINE_RE.test(lines[i + 1].trim())))) {
          codeLines.push(lines[i]);
          i++;
        }
        blocks.push(`<pre class="code-block">${esc(codeLines.join("\n").trim())}</pre>`);
        continue;
      }
      const subMatch = line.match(/^(\([A-E]\)|[A-E]\.|Statement\s+(?:I|II|1|2):|Assertion\s*\(A\):|Reason\s*\(R\):|[IVX]+\.)\s+(.*)$/i);
      if (subMatch) {
        const items = [];
        while (i < lines.length) {
          const m = lines[i].trim().match(/^(\([A-E]\)|[A-E]\.|Statement\s+(?:I|II|1|2):|Assertion\s*\(A\):|Reason\s*\(R\):|[IVX]+\.)\s+(.*)$/i);
          if (!m) break;
          items.push(`<div class="qa-subitem"><span class="qa-subitem-tag">${esc(m[1])}</span><span>${esc(m[2])}</span></div>`);
          i++;
        }
        blocks.push(`<div class="qa-sublist">${items.join("")}</div>`);
        continue;
      }
      blocks.push(`<p>${esc(line)}</p>`);
      i++;
    }
    return blocks.join("") || `<p>${esc(raw)}</p>`;
  }

  function formatAnswerHtml(raw, q) {
    let text = String(raw || "").replace(/\r\n?/g, "\n");
    text = text.replace(/^Option\s*:\s*[A-D1-4]\s*\n+/i, "");
    text = text.replace(/^Official Answer Key\s*:[^\n]*\n+/i, "");
    text = unwrapSoftLines(text);

    const lines = text.split("\n");
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line) { i++; continue; }
      if (CODE_LINE_RE.test(line)) {
        const codeLines = [];
        while (i < lines.length && CODE_LINE_RE.test(lines[i].trim())) {
          codeLines.push(lines[i]);
          i++;
        }
        blocks.push(`<pre class="code-block">${esc(codeLines.join("\n").trim())}</pre>`);
        continue;
      }
      if (/^(?:Step\s+\d+\s*[:.]|\d+\.\s+)/i.test(line)) {
        blocks.push(`<div class="qa-step">${esc(line)}</div>`);
        i++;
        continue;
      }
      if (/^[A-Za-z0-9\s()\/,&-]{3,65}:$/.test(line)) {
        blocks.push(`<div class="qa-subhead">${esc(line)}</div>`);
        i++;
        continue;
      }
      blocks.push(`<p>${esc(line)}</p>`);
      i++;
    }
    if (!blocks.length) {
      const optText = q?.options?.[q.correct_answer] || "";
      return `<p>Official Answer: <strong>Option ${esc(q?.correct_answer || "")}</strong>${optText ? ` — ${esc(optText)}` : ""}</p>`;
    }
    return blocks.join("");
  }

  function renderQuestionCard(q, indexLabel) {
    const att = state.attempts[q.id] || {};
    const isBm = state.bookmarks.includes(q.id);
    const labels = q.option_labels && q.option_labels.length ? q.option_labels : (q.options ? Object.keys(q.options) : []);
    const useImageMode = Boolean(q.question_figure);
    const optsEntries = useImageMode
      ? labels.map(k => [k, `Option ${k}`])
      : (q.options ? Object.entries(q.options) : []);
    const hasOpts = optsEntries.length > 0;
    const singleColOpts = !useImageMode && optsEntries.some(([, v]) => String(v).length > 85);
    const g = GUIDES[q.unit];
    const shortUnit = q.unit.replace(/^Unit\s+[IVX\d]+:\s*/i, "");

    const optsHtml = hasOpts ? `
      <div class="options-list${useImageMode ? " compact-opts" : (singleColOpts ? " single-col" : "")}">
        ${optsEntries.map(([k, v]) => {
          let cls = "opt-btn";
          if (att.revealed) {
            if (k === q.correct_answer) cls += " correct";
            else if (k === att.selected && k !== q.correct_answer) cls += " wrong";
          } else if (k === att.selected) {
            cls += " selected";
          }
          return `<button class="${cls}" data-q="${esc(q.id)}" data-opt="${esc(k)}"><span class="opt-key">${esc(k)}</span><span>${esc(v)}</span></button>`;
        }).join("")}
      </div>
    ` : "";

    const correctOptText = (!useImageMode && q.correct_answer && q.options?.[q.correct_answer]) ? ` — ${q.options[q.correct_answer]}` : "";
    const modelHtml = att.revealed ? `
      <div class="model-answer">
        <div class="answer-banner">
          <span class="answer-banner-title">✅ Model Answer${q.correct_answer ? ` • Option ${esc(q.correct_answer)}${esc(correctOptText)}` : ""}</span>
          ${att.selected ? `<span class="badge ${att.isCorrect ? "badge-accent" : ""}">${att.isCorrect ? "Correct (+2)" : "Incorrect (0)"}</span>` : ""}
        </div>
        <div class="model-answer-body">${formatAnswerHtml(q.solution, q)}</div>
        ${g ? `
          <div class="model-answer-refs">
            <strong>Unit Reference:</strong> ${esc(q.unit)} &bull;
            ${(g.refs || []).map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>`).join(" | ")}
          </div>
        ` : (q.visual_ref?.url ? `<div class="model-answer-refs"><strong>Reference:</strong> <a href="${esc(q.visual_ref.url)}" target="_blank" rel="noopener">${esc(q.visual_ref.title)}</a></div>` : "")}
      </div>
    ` : "";

    return `
      <div class="q-card" id="card-${esc(q.id)}">
        <div class="q-card-header">
          <div class="q-header-left">
            <span class="q-num-pill">${esc(q.paper_label)} • Q${q.qnum}</span>
            <div class="q-breadcrumb">
              <strong>${esc(shortUnit)}</strong> &rsaquo; ${esc(q.topic)} &rsaquo; ${esc(q.subtopic)}
            </div>
          </div>
          <div class="q-header-right">
            ${indexLabel ? `<span class="marks-pill">${esc(indexLabel)}</span>` : ""}
            <span class="marks-pill">2 Marks</span>
            <button class="btn btn-sm" data-bm="${esc(q.id)}">${isBm ? "🔖 Saved" : "☆ Bookmark"}</button>
          </div>
        </div>
        <div class="q-card-body">
          ${(q.passage || q.passage_figure) ? `<div class="passage-box"><div class="passage-label">Passage / Data Context (Click image to zoom)</div>${q.passage_figure ? `<div class="pyq-figure-wrap"><img class="pyq-figure-img" src="${esc(q.passage_figure)}" alt="Original passage figure for Q${q.qnum}" loading="lazy"/></div>` : (q.passage ? formatQuestionHtml(q.passage) : "")}</div>` : ""}
          <div class="q-stem">${useImageMode ? `<div class="pyq-figure-wrap"><img class="pyq-figure-img" src="${esc(q.question_figure)}" alt="Original question image for ${esc(q.paper_label)} Q${q.qnum}" loading="lazy" title="Click to zoom"/></div>` : formatQuestionHtml(q.question)}</div>
          ${optsHtml}
          <div class="q-actions">
            ${hasOpts ? `<button class="btn btn-sm btn-primary" data-submit="${esc(q.id)}">Submit Answer</button>` : ""}
            <button class="btn btn-sm btn-secondary" data-show="${esc(q.id)}">${att.revealed ? "Hide Answer" : "Show Model Answer"}</button>
            <button class="btn btn-sm" data-toggle-desc="${esc(q.id)}">✍️ Descriptive Practice</button>
          </div>
          <div class="desc-box" id="desc-${esc(q.id)}" style="display:${att.showDesc ? "block" : "none"}">
            <textarea class="desc-textarea" data-desc-input="${esc(q.id)}" placeholder="Write your step-by-step derivation, formula, or descriptive answer here before checking the model answer...">${esc(att.descriptive || "")}</textarea>
            <button class="btn btn-sm btn-primary" data-save-desc="${esc(q.id)}">Save &amp; Compare with Model Answer</button>
          </div>
          ${modelHtml}
        </div>
      </div>
    `;
  }

  function wireQuestionEvents(container) {
    container.querySelectorAll("[data-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.q;
        state.attempts[qid] = { ...(state.attempts[qid] || {}), selected: btn.dataset.opt };
        saveState();
        refreshCurrentListView();
      });
    });

    container.querySelectorAll("[data-submit]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.submit;
        const q = DB.find(x => x.id === qid);
        const cur = state.attempts[qid] || {};
        if (!cur.selected) { alert("Please select an option first, or click 'Show Model Answer'."); return; }
        state.attempts[qid] = { ...cur, revealed: true, isCorrect: cur.selected === q.correct_answer };
        recordDailyAttempt(qid);
        saveState();
        refreshCurrentListView();
      });
    });

    container.querySelectorAll("[data-show]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.show;
        const q = DB.find(x => x.id === qid);
        const cur = state.attempts[qid] || {};
        const nextRev = !cur.revealed;
        state.attempts[qid] = {
          ...cur,
          revealed: nextRev,
          isCorrect: cur.selected ? cur.selected === q.correct_answer : cur.isCorrect
        };
        saveState();
        refreshCurrentListView();
      });
    });

    container.querySelectorAll("[data-bm]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.bm;
        if (state.bookmarks.includes(qid)) state.bookmarks = state.bookmarks.filter(x => x !== qid);
        else state.bookmarks.push(qid);
        saveState();
        refreshCurrentListView();
      });
    });

    container.querySelectorAll("[data-toggle-desc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.toggleDesc;
        const cur = state.attempts[qid] || {};
        state.attempts[qid] = { ...cur, showDesc: !cur.showDesc };
        saveState();
        refreshCurrentListView();
      });
    });

    container.querySelectorAll("[data-save-desc]").forEach(btn => {
      btn.addEventListener("click", () => {
        const qid = btn.dataset.saveDesc;
        const ta = container.querySelector(`[data-desc-input="${qid}"]`);
        const cur = state.attempts[qid] || {};
        state.attempts[qid] = { ...cur, descriptive: ta ? ta.value : "", showDesc: true, revealed: true };
        recordDailyAttempt(qid);
        saveState();
        refreshCurrentListView();
      });
    });
  }

  function refreshCurrentListView() {
    if (currentView === "bank") renderBank();
    if (currentView === "bookmarks") renderBookmarks();
  }

  function renderBank() {
    const filtered = getFilteredQuestions();
    document.getElementById("nav-filtered-pill").textContent = filtered.length;
    document.getElementById("bank-count-label").textContent = `${filtered.length} matching questions (${filtered.length * 2} Marks)`;

    const hasActiveFilter =
      document.getElementById("f-paper").value !== "ALL" ||
      (document.getElementById("f-paper-id")?.value || "ALL") !== "ALL" ||
      document.getElementById("f-unit").value !== "ALL" ||
      document.getElementById("f-topic").value !== "ALL" ||
      document.getElementById("f-year").value !== "ALL" ||
      document.getElementById("f-status").value !== "ALL" ||
      activeQuickChip !== "ALL" ||
      document.getElementById("f-search").value.trim() !== "";
    const clearBtn = document.getElementById("clear-filters-btn");
    if (clearBtn) clearBtn.style.display = hasActiveFilter ? "inline-flex" : "none";

    renderTopicGuide();

    const listEl = document.getElementById("question-list-container");
    const palEl = document.getElementById("bank-palette");
    const pagEl = document.getElementById("bank-pagination");

    if (!filtered.length) {
      palEl.innerHTML = "";
      listEl.innerHTML = `<div class="panel"><p>No questions match the selected filters. Click <strong>Reset Filters</strong> above to view all 2,300 questions.</p></div>`;
      pagEl.innerHTML = "";
      return;
    }

    if (bankViewMode === "focus") {
      if (focusIndex >= filtered.length) focusIndex = filtered.length - 1;
      if (focusIndex < 0) focusIndex = 0;

      const winStart = Math.floor(focusIndex / PAGE_SIZE) * PAGE_SIZE;
      const winItems = filtered.slice(winStart, winStart + PAGE_SIZE);
      palEl.innerHTML = winItems.map((q, idx) => {
        const absIdx = winStart + idx;
        const att = state.attempts[q.id];
        let cls = "pal-dot";
        if (absIdx === focusIndex) cls += " active";
        if (att?.revealed) cls += att.isCorrect ? " correct" : (att.selected ? " wrong" : "");
        else if (att?.selected) cls += " answered";
        return `<button class="${cls}" data-focus-jump="${absIdx}">${absIdx + 1}</button>`;
      }).join("");
      palEl.querySelectorAll("[data-focus-jump]").forEach(b => {
        b.addEventListener("click", () => {
          focusIndex = parseInt(b.dataset.focusJump, 10);
          renderBank();
        });
      });

      const q = filtered[focusIndex];
      listEl.innerHTML = renderQuestionCard(q, `Question ${focusIndex + 1} of ${filtered.length}`);
      wireQuestionEvents(listEl);

      pagEl.innerHTML = `
        <div class="focus-nav-bar" style="width:100%">
          <button class="btn btn-sm" ${focusIndex <= 0 ? "disabled" : ""} id="focus-prev">← Previous</button>
          <span class="focus-nav-meta">Q ${focusIndex + 1}/${filtered.length} • Keys: 1–4 / A–D select, Enter submit, S answer, B bookmark, ←/→ move</span>
          <button class="btn btn-sm btn-primary" ${focusIndex >= filtered.length - 1 ? "disabled" : ""} id="focus-next">Next →</button>
        </div>
      `;
      document.getElementById("focus-prev")?.addEventListener("click", () => { focusIndex--; renderBank(); });
      document.getElementById("focus-next")?.addEventListener("click", () => { focusIndex++; renderBank(); });
      return;
    }

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (bankPage > totalPages) bankPage = totalPages;
    const start = (bankPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    palEl.innerHTML = pageItems.map((q, idx) => {
      const att = state.attempts[q.id];
      let cls = "pal-dot";
      if (att?.revealed) cls += att.isCorrect ? " correct" : (att.selected ? " wrong" : "");
      else if (att?.selected) cls += " answered";
      return `<button class="${cls}" onclick="document.getElementById('card-${esc(q.id)}')?.scrollIntoView({behavior:'smooth',block:'start'})">${start + idx + 1}</button>`;
    }).join("");

    listEl.innerHTML = pageItems.map((q, idx) => renderQuestionCard(q, `Item ${start + idx + 1} of ${filtered.length}`)).join("");
    wireQuestionEvents(listEl);

    pagEl.innerHTML = `
      <button class="btn btn-sm" ${bankPage <= 1 ? "disabled" : ""} id="pg-prev">← Previous Page</button>
      <span style="font-size:13px;font-weight:600;">Page ${bankPage} of ${totalPages}</span>
      <button class="btn btn-sm" ${bankPage >= totalPages ? "disabled" : ""} id="pg-next">Next Page →</button>
    `;
    document.getElementById("pg-prev")?.addEventListener("click", () => { bankPage--; renderBank(); window.scrollTo(0, 0); });
    document.getElementById("pg-next")?.addEventListener("click", () => { bankPage++; renderBank(); window.scrollTo(0, 0); });
  }

  // Bookmarks & Mistakes
  document.querySelectorAll("[data-bm-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      bmTab = btn.dataset.bmTab;
      document.querySelectorAll("[data-bm-tab]").forEach(b => b.classList.toggle("btn-primary", b.dataset.bmTab === bmTab));
      renderBookmarks();
    });
  });

  function renderBookmarks() {
    const list = bmTab === "BOOKMARKED"
      ? DB.filter(q => state.bookmarks.includes(q.id))
      : DB.filter(q => state.attempts[q.id]?.selected && !state.attempts[q.id]?.isCorrect);

    const el = document.getElementById("bm-list-container");
    if (!list.length) {
      el.innerHTML = `<div class="panel"><p style="color:var(--muted);">No ${bmTab === "BOOKMARKED" ? "bookmarked questions" : "incorrect attempts"} yet.</p></div>`;
      return;
    }
    el.innerHTML = list.slice(0, 50).map((q, i) => renderQuestionCard(q, `${bmTab} #${i + 1}`)).join("");
    wireQuestionEvents(el);
  }

  // Mock Test Studio
  document.getElementById("m-paper").addEventListener("change", () => populateUnitFilter("m-paper", "m-unit"));

  document.getElementById("start-filtered-test-btn").addEventListener("click", () => {
    const filtered = getFilteredQuestions().filter(q => (q.question_figure || (q.options && Object.keys(q.options).length > 0)) && q.correct_answer);
    if (!filtered.length) { alert("No MCQ questions with answer keys in current filter."); return; }
    startMockWithPool(filtered.slice(0, 25), `${document.getElementById("f-unit").value === "ALL" ? "Custom Filter" : document.getElementById("f-unit").value}`);
    switchView("mock");
  });

  document.getElementById("launch-mock-btn").addEventListener("click", () => {
    const p = document.getElementById("m-paper").value;
    const u = document.getElementById("m-unit").value;
    const y = document.getElementById("m-year").value;
    const cnt = parseInt(document.getElementById("m-count").value, 10);

    let pool = DB.filter(q =>
      (p === "ALL" || q.paper_type === p) &&
      (u === "ALL" || q.unit === u) &&
      (y === "ALL" || String(q.year) === y) &&
      (q.question_figure || (q.options && Object.keys(q.options).length > 0)) && q.correct_answer
    );
    if (!pool.length) { alert("No questions found for this configuration."); return; }
    pool = pool.sort(() => Math.random() - 0.5).slice(0, Math.min(cnt, pool.length));
    const scope = `${p === "ALL" ? "Mixed" : p} | ${u === "ALL" ? "All Units" : u}`;
    startMockWithPool(pool, scope);
  });

  function startMockWithPool(pool, scope, overrideMins = null) {
    if (mockTimerId) clearInterval(mockTimerId);
    const mins = overrideMins || Math.max(10, Math.round(pool.length * 1.2));
    mockSession = {
      pool,
      scope,
      idx: 0,
      answers: {},
      marked: new Set(),
      secondsLeft: mins * 60
    };
    document.getElementById("mock-setup").style.display = "none";
    document.getElementById("mock-results").style.display = "none";
    document.getElementById("mock-runner").style.display = "block";
    renderMockQuestion();
    mockTimerId = setInterval(() => {
      mockSession.secondsLeft--;
      const m = String(Math.floor(mockSession.secondsLeft / 60)).padStart(2, "0");
      const s = String(mockSession.secondsLeft % 60).padStart(2, "0");
      document.getElementById("mock-timer").textContent = `${m}:${s}`;
      if (mockSession.secondsLeft <= 0) submitMockTest();
    }, 1000);
  }

  function renderMockQuestion() {
    const { pool, idx, answers, marked } = mockSession;
    const q = pool[idx];
    document.getElementById("mock-progress-lbl").textContent = `Question ${idx + 1} of ${pool.length}`;
    const secPill = document.getElementById("mock-section-pill");
    if (secPill) secPill.textContent = q.paper_type.startsWith("Paper 1") ? "Paper 1 (Aptitude)" : "Paper 2 (CS)";

    document.getElementById("mock-palette").innerHTML = pool.map((pq, i) => {
      let cls = "pal-dot";
      if (i === idx) cls += " active";
      if (marked.has(pq.id)) cls += " marked";
      else if (answers[pq.id]) cls += " answered";
      return `<button class="${cls}" data-mjump="${i}">${i + 1}</button>`;
    }).join("");

    document.querySelectorAll("[data-mjump]").forEach(b => b.addEventListener("click", () => {
      mockSession.idx = parseInt(b.dataset.mjump, 10);
      renderMockQuestion();
    }));

    const sel = answers[q.id];
    const labels = q.option_labels && q.option_labels.length ? q.option_labels : Object.keys(q.options || {});
    const useImageMode = Boolean(q.question_figure);
    const optsEntries = useImageMode
      ? labels.map(k => [k, `Option ${k}`])
      : Object.entries(q.options || {});
    const singleColOpts = !useImageMode && optsEntries.some(([, v]) => String(v).length > 85);
    const shortUnit = q.unit.replace(/^Unit\s+[IVX\d]+:\s*/i, "");
    document.getElementById("mock-question-area").innerHTML = `
      <div class="q-card">
        <div class="q-card-header">
          <div class="q-header-left">
            <span class="q-num-pill">${esc(q.paper_label)} • Q${q.qnum}</span>
            <div class="q-breadcrumb"><strong>${esc(shortUnit)}</strong> &rsaquo; ${esc(q.topic)}</div>
          </div>
          <div class="q-header-right">
            <span class="marks-pill">2 Marks</span>
          </div>
        </div>
        <div class="q-card-body">
          ${(q.passage || q.passage_figure) ? `<div class="passage-box"><div class="passage-label">Passage / Data Context (Click image to zoom)</div>${q.passage_figure ? `<div class="pyq-figure-wrap"><img class="pyq-figure-img" src="${esc(q.passage_figure)}" alt="Original passage figure for Q${q.qnum}" loading="lazy"/></div>` : (q.passage ? formatQuestionHtml(q.passage) : "")}</div>` : ""}
          <div class="q-stem">${useImageMode ? `<div class="pyq-figure-wrap"><img class="pyq-figure-img" src="${esc(q.question_figure)}" alt="Original question image for ${esc(q.paper_label)} Q${q.qnum}" loading="lazy" title="Click to zoom"/></div>` : formatQuestionHtml(q.question)}</div>
          <div class="options-list${useImageMode ? " compact-opts" : (singleColOpts ? " single-col" : "")}">
            ${optsEntries.map(([k, v]) => `
              <button class="opt-btn ${sel === k ? "selected" : ""}" data-mopt="${esc(k)}">
                <span class="opt-key">${esc(k)}</span><span>${esc(v)}</span>
              </button>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    document.querySelectorAll("[data-mopt]").forEach(b => b.addEventListener("click", () => {
      mockSession.answers[q.id] = b.dataset.mopt;
      renderMockQuestion();
    }));
  }

  document.getElementById("mock-prev-btn").addEventListener("click", () => {
    if (mockSession && mockSession.idx > 0) { mockSession.idx--; renderMockQuestion(); }
  });
  document.getElementById("mock-next-btn").addEventListener("click", () => {
    if (mockSession && mockSession.idx < mockSession.pool.length - 1) { mockSession.idx++; renderMockQuestion(); }
  });
  document.getElementById("mock-mark-btn").addEventListener("click", () => {
    if (!mockSession) return;
    const q = mockSession.pool[mockSession.idx];
    if (mockSession.marked.has(q.id)) mockSession.marked.delete(q.id);
    else mockSession.marked.add(q.id);
    renderMockQuestion();
  });
  document.getElementById("mock-submit-btn").addEventListener("click", submitMockTest);

  function submitMockTest() {
    if (!mockSession) return;
    if (mockTimerId) clearInterval(mockTimerId);
    const { pool, answers, scope } = mockSession;
    let correct = 0;
    const unitBreak = {};
    let p1Correct = 0, p1Total = 0, p2Correct = 0, p2Total = 0;

    pool.forEach(q => {
      const sel = answers[q.id];
      const ok = sel && sel === q.correct_answer;
      if (ok) correct++;
      if (q.paper_type.startsWith("Paper 1")) {
        p1Total++;
        if (ok) p1Correct++;
      } else {
        p2Total++;
        if (ok) p2Correct++;
      }
      if (!unitBreak[q.unit]) unitBreak[q.unit] = { total: 0, correct: 0 };
      unitBreak[q.unit].total++;
      if (ok) unitBreak[q.unit].correct++;
      if (sel) {
        state.attempts[q.id] = { ...(state.attempts[q.id] || {}), selected: sel, isCorrect: ok, revealed: true };
        recordDailyAttempt(q.id);
      }
    });
    const accuracy = Math.round((correct / pool.length) * 100);
    state.testHistory.push({
      date: new Date().toLocaleDateString(),
      scope,
      correct,
      total: pool.length,
      accuracy
    });
    saveState();

    document.getElementById("mock-runner").style.display = "none";
    const resEl = document.getElementById("mock-results");
    resEl.style.display = "block";
    resEl.innerHTML = `
      <div class="panel">
        <div class="panel-hdr">
          <h2>Mock Test Results</h2>
          <button class="btn btn-sm btn-primary" id="new-mock-btn">Configure New Test</button>
        </div>
        <div class="stats-grid">
          <div class="stat-card"><div class="stat-label">Score</div><div class="stat-value">${correct} / ${pool.length}</div></div>
          <div class="stat-card"><div class="stat-label">Marks</div><div class="stat-value">${correct * 2} / ${pool.length * 2}</div></div>
          <div class="stat-card"><div class="stat-label">Accuracy</div><div class="stat-value">${accuracy}%</div></div>
          ${(p1Total && p2Total) ? `<div class="stat-card"><div class="stat-label">Paper 1 / Paper 2</div><div class="stat-value">${p1Correct}/${p1Total} &bull; ${p2Correct}/${p2Total}</div><div class="stat-sub">P1: ${p1Correct * 2}m • CS: ${p2Correct * 2}m</div></div>` : ""}
        </div>
        <h3 style="font-size:14px;margin:8px 0;">Unit-Wise Accuracy Breakdown (Focus on lowest % next)</h3>
        <table class="guide-table">
          <thead><tr><th>Unit</th><th>Correct</th><th>Total</th><th>Accuracy</th></tr></thead>
          <tbody>
            ${Object.entries(unitBreak).sort((a, b) => (a[1].correct / a[1].total) - (b[1].correct / b[1].total)).map(([u, st]) => `
              <tr>
                <td>${esc(u)}</td>
                <td>${st.correct}</td>
                <td>${st.total}</td>
                <td><strong>${Math.round((st.correct / st.total) * 100)}%</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      ${pool.map((q, i) => {
        state.attempts[q.id] = { ...(state.attempts[q.id] || {}), revealed: true };
        return renderQuestionCard(q, `Review Q${i + 1}`);
      }).join("")}
    `;
    wireQuestionEvents(resEl);
    document.getElementById("new-mock-btn").addEventListener("click", () => {
      resEl.style.display = "none";
      document.getElementById("mock-setup").style.display = "block";
    });
  }

  function renderAll() {
    applyTheme();
    updatePills();
    buildSidebarTrees();
    populateYearFilters();
    populatePaperIdFilter();
    populateUnitFilter("f-paper", "f-unit");
    populateUnitFilter("m-paper", "m-unit");
    populateTopicFilter();
    populateSubtopicFilter();
    renderDashboard();
  }

  renderAll();
})();
