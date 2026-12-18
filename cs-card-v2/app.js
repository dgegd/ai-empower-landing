(() => {
  const cards = window.COLOR_CARDS;
  const colorMeta = window.COLOR_META;
  const rowMeta = window.ROW_META;
  const cardArt = window.CARD_ART || {};

  const state = {
    step: "home",
    chooseIndex: 0,
    selections: {},
    board: { top: [null, null, null, null], mid: [null, null, null, null], bot: [null, null, null, null] },
    selected: null,
    analyzing: false,
    rulesShown: false,
    revealed: 1,        // 逐排揭示：当前展示到第几排（1/2/3），只增不减
    finalPrompted: false, // 12 张摆满后是否已自动弹过调整框
  };

  const $ = (id) => document.getElementById(id);
  const toastEl = $("toast");
  let toastTimer = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function faceOf(cardId) {
    const card = cards.find((c) => c.id === cardId);
    const side = state.selections[cardId] || "a";
    return { card, side, face: card[side] };
  }

  function placedIds() {
    const ids = new Set();
    for (const key of ["top", "mid", "bot"]) state.board[key].forEach((id) => id && ids.add(id));
    return ids;
  }

  function poolIds() {
    const used = placedIds();
    return cards.map((c) => c.id).filter((id) => state.selections[id] && !used.has(id));
  }

  function boardFull() {
    return ["top", "mid", "bot"].every((k) => state.board[k].every(Boolean));
  }

  // 已摆满的排数：前 N 排连续填满，决定「逐排揭示」展示到第几排
  function filledRows() {
    let n = 0;
    for (const key of ["top", "mid", "bot"]) {
      if (state.board[key].every(Boolean)) n += 1;
      else break;
    }
    return n;
  }

  // 当前应该揭示到第几排：至少 1，随摆满的排数推进，最多 3
  function revealedRows() {
    return Math.min(3, Math.max(1, state.revealed, filledRows() + 1));
  }

  function setProgress(ratio) {
    $("progressBar").style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
  }

  // 首页显示剩余体验次数；用完则禁用开始按钮
  function refreshCoverNote() {
    const hook = window.LejiaAnalyze;
    const note = $("coverNote");
    const btn = $("btnStart");
    if (!note || !btn) return;
    if (!hook || !hook.getRemaining) return;
    const remaining = hook.getRemaining();
    if (remaining <= 0) {
      btn.disabled = true;
      btn.textContent = "体验次数已用完";
      note.textContent = "本次体验已用完 · 感谢你的参与";
    } else {
      btn.disabled = false;
      btn.textContent = "开始测试";
      note.textContent = `约 3 分钟 · 12 张卡 · 你还可测 ${remaining} 次`;
    }
  }

  // 报告页内的两个常驻面板：切页签只换面板，不换屏，随时可来回切
  function activateReportTab(which) {
    const board = $("panelBoard");
    const report = $("panelReport");
    const tabBoard = $("tabBoard");
    const tabReport = $("tabReport");
    if (!board || !report || !tabBoard || !tabReport) return;
    const onBoard = which !== "report";
    board.hidden = !onBoard;
    report.hidden = onBoard;
    tabBoard.classList.toggle("active", onBoard);
    tabReport.classList.toggle("active", !onBoard);
    tabBoard.setAttribute("aria-selected", onBoard ? "true" : "false");
    tabReport.setAttribute("aria-selected", onBoard ? "false" : "true");
    const pill = $("stepPill");
    if (pill && state.step === "report") pill.textContent = onBoard ? "牌面排序" : "分析报告";
  }

  function openRulesModal(open) {
    const m = $("rulesModal");
    if (!m) return;
    m.classList.toggle("open", open);
    m.setAttribute("aria-hidden", open ? "false" : "true");
  }

  function showScreen(name) {
    state.step = name;
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    $(`screen-${name}`).classList.add("active");
    // 「摆牌规则」入口只在摆牌页显示
    const rulesEntry = $("btnRules");
    if (rulesEntry) rulesEntry.hidden = name !== "arrange";
    // 摆牌页顶栏空间紧，步骤胶囊用进度条代替；历史页顶栏已有「历史」按钮会重复；首页右上角「开始」无用，隐藏
    const pill = $("stepPill");
    if (pill) pill.hidden = name === "arrange" || name === "history" || name === "home";
    const labels = {
      home: "开始",
      choose: `选面 ${state.chooseIndex + 1}/12`,
      arrange: "摆三排",
      report: "分析报告",
      history: "历史",
    };
    $("stepPill").textContent = labels[name] || "";
    if (name === "home") { setProgress(0); refreshCoverNote(); }
    if (name === "choose") setProgress(state.chooseIndex / 24 + 0.05);
    if (name === "arrange") setProgress(0.55);
    if (name === "report") setProgress(1);
    if (name === "history") setProgress(1);
    // 首次进入摆牌页，弹一次「三排怎么摆」，点继续后收起
    if (name === "arrange" && !state.rulesShown) {
      state.rulesShown = true;
      openRulesModal(true);
    }
  }

  // 按字数给牌面文字分级，长词缩小字号，保证一行显示不拐弯
  function wordLenClass(word) {
    const n = (word || "").length;
    if (n >= 7) return " w-xl";
    if (n >= 5) return " w-long";
    return "";
  }

  function renderChoose() {
    const card = cards[state.chooseIndex];
    $("chooseGuide").textContent = `第 ${state.chooseIndex + 1} / 12 张`;
    $("btnChooseBack").disabled = state.chooseIndex === 0;
    setProgress((state.chooseIndex + 1) / 24);
    const stage = $("pairStage");
    stage.innerHTML = "";
    ["a", "b"].forEach((side) => {
      const face = card[side];
      const meta = colorMeta[face.color];
      const btn = document.createElement("button");
      btn.type = "button";
      const art = cardArt[face.word];
      btn.className = `choice-card color-${face.color}`;
      const artBlock = art
        ? `<div class="face-art">${art.svg}</div>`
        : `<div class="face-art face-art-fallback">${face.word.slice(0, 1)}</div>`;
      const scoreBadge = art ? `<span class="face-score">${art.score}</span>` : '';
      const enLine = art ? `<span class="face-en">${art.en}</span>` : '';
      btn.innerHTML = `${scoreBadge}${artBlock}<div class="face-bottom"><div class="face-word${wordLenClass(face.word)}">${face.word}</div><div class="face-sub"><span class="face-meta">${meta.name} · ${meta.label}</span>${enLine}</div></div>`;
      btn.addEventListener("click", () => pickSide(card.id, side));
      stage.appendChild(btn);
    });
  }

  function pickSide(cardId, side) {
    state.selections[cardId] = side;
    if (state.chooseIndex < cards.length - 1) {
      state.chooseIndex += 1;
      renderChoose();
      showScreen("choose");
    } else {
      state.board = { top: [null, null, null, null], mid: [null, null, null, null], bot: [null, null, null, null] };
      state.selected = null;
      state.revealed = 1;
      state.finalPrompted = false;
      renderArrange();
      showScreen("arrange");
      toast("选面完成，开始摆三排");
    }
  }

  function miniCardHtml(cardId, selected) {
    const { face } = faceOf(cardId);
    const meta = colorMeta[face.color];
    const art = cardArt[face.word];
    const artBlock = art
      ? `<div class="mini-art">${art.svg}</div>`
      : `<div class="mini-art mini-art-fallback">${face.word.slice(0, 1)}</div>`;
    return `<div class="mini-card color-${face.color}${selected ? " selected" : ""}" data-card-id="${cardId}">
      ${artBlock}
      <div class="mini-caption"><span class="w${wordLenClass(face.word)}">${face.word}</span><span class="m">${meta.name}</span></div>
    </div>`;
  }

  function isSelected(where, index, cardId) {
    const s = state.selected;
    if (!s) return false;
    if (where === "pool") return s.where === "pool" && s.cardId === cardId;
    return s.where === where && s.index === index;
  }

  // 拖拽摆牌：按住卡片拖到槽位，兼容手机触摸与鼠标
  function bindDrag(el, source) {
    if (!el || typeof el.addEventListener !== "function") return;
    el.addEventListener("pointerdown", (e) => {
      if (e.button != null && e.button !== 0) return;
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      let ghost = null;

      const ensureGhost = () => {
        if (ghost) return;
        ghost = el.cloneNode(true);
        ghost.classList.add("drag-ghost");
        ghost.removeAttribute("data-drag");
        document.body.appendChild(ghost);
        el.classList.add("drag-source");
      };
      const moveGhost = (x, y) => {
        if (!ghost) return;
        ghost.style.left = `${x}px`;
        ghost.style.top = `${y}px`;
      };
      const slotAt = (x, y) => {
        if (typeof document.elementFromPoint !== "function") return null;
        let node = document.elementFromPoint(x, y);
        while (node && node !== document.body) {
          if (node.getAttribute && node.getAttribute("data-slot-row") != null) return node;
          node = node.parentElement;
        }
        return null;
      };
      const clearMarks = () => {
        document.querySelectorAll(".slot.drop-hover").forEach((s) => s.classList.remove("drop-hover"));
      };

      const onMove = (ev) => {
        const dx = (ev.clientX ?? 0) - startX;
        const dy = (ev.clientY ?? 0) - startY;
        if (!dragging && Math.hypot(dx, dy) > 6) {
          dragging = true;
          ensureGhost();
        }
        if (!dragging) return;
        ev.preventDefault?.();
        moveGhost(ev.clientX, ev.clientY);
        clearMarks();
        const slot = slotAt(ev.clientX, ev.clientY);
        if (slot) slot.classList.add("drop-hover");
      };
      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        if (!dragging) return;
        const slot = slotAt(ev.clientX, ev.clientY);
        clearMarks();
        if (ghost) { ghost.remove(); ghost = null; }
        el.classList.remove("drag-source");
        if (slot) {
          const row = slot.getAttribute("data-slot-row");
          const index = Number(slot.getAttribute("data-slot-index"));
          dropOnSlot(source, row, index);
        }
      };
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  // 只重绘某一个槽位，不整页重建（换位时避免整页闪）
  function refreshSlotMini(row, index) {
    const board = document.getElementById("board");
    if (!board || typeof board.querySelectorAll !== "function") return;
    const slot = [...board.querySelectorAll(".slot")].find(
      (s) => s.getAttribute("data-slot-row") === row && s.getAttribute("data-slot-index") === String(index)
    );
    if (!slot) return;
    const cardId = state.board[row][index];
    slot.innerHTML = "";
    slot.className = "slot" + (cardId ? " filled" : "");
    if (cardId) {
      slot.innerHTML = miniCardHtml(cardId, false);
      const mini = slot.querySelector(".mini-card");
      mini.setAttribute("data-drag", "placed");
      mini.setAttribute("data-row", row);
      mini.setAttribute("data-index", String(index));
      mini.addEventListener("click", (e) => { e.stopPropagation(); onSelectPlaced(row, index, cardId); });
      bindDrag(mini, { from: "board", row, index, cardId });
      mini.classList.add("swap-flash");
      setTimeout(() => mini.classList.remove("swap-flash"), 420);
    } else {
      slot.addEventListener("click", () => onClickEmptySlot(row, index));
    }
  }

  // 只重绘某张牌的图案（翻面时用），保留外层 DOM 和事件，单张动画
  function refreshCardFace(cardId) {
    const pick = (root) => {
      if (!root || typeof root.querySelectorAll !== "function") return null;
      return [...root.querySelectorAll(".mini-card")].find(
        (m) => m.getAttribute("data-card-id") === cardId
      ) || null;
    };
    const target = pick(document.getElementById("board")) || pick(document.getElementById("pool"));
    if (!target) return;
    const fresh = document.createElement("div");
    fresh.innerHTML = miniCardHtml(cardId, true);
    const newMini = fresh.firstElementChild;
    if (!newMini) return;
    target.className = newMini.className;
    target.innerHTML = newMini.innerHTML;
    target.classList.add("flip-flash");
    setTimeout(() => target.classList.remove("flip-flash"), 480);
  }

  // 把一张牌放到指定槽位：pool→槽（原位回池）、槽→槽（交换）
  function dropOnSlot(source, row, index) {
    if (!row || !Number.isInteger(index) || !state.board[row]) return;
    const replaced = state.board[row][index];
    if (source.from === "pool") {
      state.board[row][index] = source.cardId;
      // 被顶替的牌不进任何槽，自动回到待摆牌池
      state.selected = null;
      renderArrange();
    } else if (source.from === "board") {
      if (source.row === row && source.index === index) return;
      state.board[source.row][source.index] = replaced || null;
      state.board[row][index] = source.cardId;
      state.selected = null;
      // 只刷新受影响的两个槽位，不整页重建
      refreshSlotMini(source.row, source.index);
      refreshSlotMini(row, index);
      toast("已换位");
    }
  }

  function renderArrange() {
    // 逐排揭示：先只显示第一排 + 待摆牌；摆满一排才显下一排
    const reveal = revealedRows();
    const prevRevealed = state.revealed || 1;
    state.revealed = reveal;
    const boardEl = $("board");
    boardEl.innerHTML = "";
    const visibleRows = rowMeta.slice(0, reveal);
    visibleRows.forEach((row, rowIdx) => {
      const filled = state.board[row.key].filter(Boolean).length;
      const block = document.createElement("div");
      const isNewRow = rowIdx >= prevRevealed; // 这一排是本次新揭示的，才播淡入
      block.className = "row-block" + (filled < 4 ? " active-row" : " done-row") + (isNewRow ? " reveal-new" : "");
      block.setAttribute("data-row", row.key);
      block.innerHTML = `<div class="row-head"><strong>${row.title} · ${filled}/4</strong>${row.hint ? `<span>${row.hint}</span>` : ""}</div>`;
      const slots = document.createElement("div");
      slots.className = "slots";
      state.board[row.key].forEach((cardId, index) => {
        const slot = document.createElement("div");
        slot.className = "slot" + (cardId ? " filled" : "");
        slot.setAttribute("data-slot-row", row.key);
        slot.setAttribute("data-slot-index", String(index));
        if (cardId) {
          slot.innerHTML = miniCardHtml(cardId, isSelected(row.key, index, cardId));
          const mini = slot.querySelector(".mini-card");
          mini.setAttribute("data-drag", "placed");
          mini.setAttribute("data-row", row.key);
          mini.setAttribute("data-index", String(index));
          mini.addEventListener("click", (e) => {
            e.stopPropagation();
            onSelectPlaced(row.key, index, cardId);
          });
          bindDrag(mini, { from: "board", row: row.key, index, cardId });
        } else {
          slot.addEventListener("click", () => onClickEmptySlot(row.key, index));
        }
        slots.appendChild(slot);
      });
      block.appendChild(slots);
      boardEl.appendChild(block);
    });

    const pool = poolIds();
    $("poolCount").textContent = String(pool.length);
    const poolWrap = $("poolWrap");
    const poolEl = $("pool");
    // 12 张全摆满后待摆牌区已无用，整块藏掉，把空间让给牌面
    if (poolWrap) poolWrap.hidden = pool.length === 0;
    poolEl.innerHTML = "";
    if (pool.length) {
      pool.forEach((cardId) => {
        const wrap = document.createElement("div");
        wrap.innerHTML = miniCardHtml(cardId, isSelected("pool", -1, cardId));
        const mini = wrap.firstElementChild;
        mini.setAttribute("data-drag", "pool");
        mini.setAttribute("data-card-id", cardId);
        mini.addEventListener("click", () => onSelectPool(cardId));
        bindDrag(mini, { from: "pool", cardId });
        poolEl.appendChild(mini);
      });
    }

    const hasSel = Boolean(state.selected);
    $("btnFlip").disabled = !hasSel;
    $("btnReturn").disabled = !(hasSel && state.selected.where !== "pool");
    $("btnArrangeDone").disabled = !boardFull();
    // 12 张全部摆满，自动弹「最后调整」框（只弹一次）
    if (boardFull() && !state.finalPrompted) {
      state.finalPrompted = true;
      openModal(true);
    }
  }

  function onSelectPool(cardId) {
    if (state.selected && state.selected.where !== "pool") {
      const { where, index } = state.selected;
      const old = state.board[where][index];
      state.board[where][index] = cardId;
      state.selected = old ? { where: "pool", index: -1, cardId: old } : null;
      renderArrange();
      return;
    }
    state.selected = { where: "pool", index: -1, cardId };
    renderArrange();
  }

  function onSelectPlaced(where, index, cardId) {
    if (state.selected && (state.selected.where !== where || state.selected.index !== index)) {
      if (state.selected.where === "pool") {
        state.board[where][index] = state.selected.cardId;
        state.selected = null;
      } else {
        const a = state.board[where][index];
        const bWhere = state.selected.where;
        const bIndex = state.selected.index;
        const b = state.board[bWhere][bIndex];
        state.board[where][index] = b;
        state.board[bWhere][bIndex] = a;
        state.selected = null;
      }
      renderArrange();
      return;
    }
    state.selected = { where, index, cardId };
    renderArrange();
  }

  function onClickEmptySlot(where, index) {
    if (!state.selected) {
      toast("先点选一张待摆牌");
      return;
    }
    if (state.selected.where === "pool") {
      state.board[where][index] = state.selected.cardId;
      state.selected = null;
      renderArrange();
      return;
    }
    const { where: fromWhere, index: fromIndex, cardId } = state.selected;
    state.board[fromWhere][fromIndex] = null;
    state.board[where][index] = cardId;
    state.selected = null;
    renderArrange();
  }

  function flipSelected() {
    if (!state.selected) return;
    const id = state.selected.cardId;
    state.selections[id] = state.selections[id] === "a" ? "b" : "a";
    // 只翻这一张牌：局部更新图案 + 单张翻面动画，不整页重建
    refreshCardFace(id);
    toast("已翻面");
  }

  function returnSelected() {
    if (!state.selected || state.selected.where === "pool") return;
    const { where, index } = state.selected;
    state.board[where][index] = null;
    state.selected = null;
    renderArrange();
  }

  function renderFinal() {
    const boardEl = $("finalBoard");
    boardEl.innerHTML = "";
    rowMeta.forEach((row) => {
      const block = document.createElement("div");
      block.className = "row-block";
      block.innerHTML = `<div class="row-head"><strong>${row.title}</strong>${row.hint ? `<span>${row.hint}</span>` : ""}</div>`;
      const slots = document.createElement("div");
      slots.className = "slots";
      state.board[row.key].forEach((cardId) => {
        const slot = document.createElement("div");
        slot.className = "slot filled";
        slot.innerHTML = miniCardHtml(cardId, false);
        slots.appendChild(slot);
      });
      block.appendChild(slots);
      boardEl.appendChild(block);
    });
  }

  function payload() {
    const rows = {};
    for (const row of rowMeta) {
      rows[row.key] = state.board[row.key].map((id) => {
        const { face, side } = faceOf(id);
        return { id, side, word: face.word, color: face.color, code: face.code };
      });
    }
    return {
      version: 1,
      createdAt: new Date().toISOString(),
      rows,
      meanings: {
        top: "最符合你当下的",
        mid: "相对符合的",
        bot: "剩下的",
      },
    };
  }

  function openModal(open) {
    $("adjustModal").classList.toggle("open", open);
    $("adjustModal").setAttribute("aria-hidden", open ? "false" : "true");
  }

  function setAnalyzeUi(ready) {
    const card = $("reportCard");
    if (card) card.hidden = !ready;
  }

  // 报告生成中：显示加载页，藏起报告卡
  function setReportLoading(on) {
    const loading = $("reportLoading");
    const card = $("reportCard");
    if (loading) loading.hidden = !on;
    if (card && on) card.hidden = true;
  }

  // 与 style.css 的四色变量同源，保证图表/图例/色块和牌面配色一致
  const CHART_COLORS = {
    red: "#d97f70", blue: "#7fa8c9", yellow: "#dfb661", green: "#8bb59a",
  };
  try {
    const css = getComputedStyle(document.documentElement);
    ["red", "blue", "yellow", "green"].forEach((k) => {
      const v = css.getPropertyValue(`--${k}`).trim();
      if (v) CHART_COLORS[k] = v;
    });
  } catch (_) {}

  function renderCharts(charts) {
    const box = $("reportCharts");
    if (!box) return;
    box.innerHTML = "";
    if (!charts?.colors?.length) {
      box.hidden = true;
      return;
    }
    box.hidden = false;

    const viz = document.createElement("div");
    viz.className = "chart-viz";

    const donut = document.createElement("div");
    donut.className = "chart-donut";
    const stops = [];
    let acc = 0;
    charts.colors.forEach((c) => {
      if (!c.count) return;
      const start = acc;
      acc += c.pct;
      stops.push(`${CHART_COLORS[c.key]} ${start}% ${acc}%`);
    });
    donut.style.background = `conic-gradient(${stops.join(",") || "#ddd 0 100%"})`;
    const hole = document.createElement("div");
    hole.className = "chart-donut-hole";
    hole.textContent = `${charts.main}\n为主色`;
    donut.appendChild(hole);
    viz.appendChild(donut);

    const legend = document.createElement("div");
    legend.className = "chart-legend";
    charts.colors.forEach((c) => {
      const row = document.createElement("div");
      row.className = "legend-row";
      const dot = document.createElement("span");
      dot.className = "legend-dot";
      dot.style.background = CHART_COLORS[c.key];
      const label = document.createElement("span");
      label.className = "legend-label";
      label.textContent = `${c.name}色`;
      const barWrap = document.createElement("span");
      barWrap.className = "legend-bar";
      const bar = document.createElement("i");
      bar.style.width = `${c.pct}%`;
      bar.style.background = CHART_COLORS[c.key];
      barWrap.appendChild(bar);
      const num = document.createElement("span");
      num.className = "legend-num";
      num.textContent = `${c.count}张 · ${c.pct}%`;
      row.appendChild(dot);
      row.appendChild(label);
      row.appendChild(barWrap);
      row.appendChild(num);
      legend.appendChild(row);
    });
    viz.appendChild(legend);
    box.appendChild(viz);

    const rowsBox = document.createElement("div");
    rowsBox.className = "chart-rows";
    (charts.rows || []).forEach((r) => {
      const line = document.createElement("div");
      line.className = "chart-row";
      const name = document.createElement("span");
      name.className = "chart-row-name";
      name.textContent = r.name;
      const blocks = document.createElement("span");
      blocks.className = "chart-row-blocks";
      r.colors.forEach((k) => {
        const b = document.createElement("i");
        b.style.background = CHART_COLORS[k] || "#ddd";
        blocks.appendChild(b);
      });
      line.appendChild(name);
      line.appendChild(blocks);
      rowsBox.appendChild(line);
    });
    box.appendChild(rowsBox);
  }

  function renderReport(report) {
    const card = $("reportCard");
    if (!report) {
      card.hidden = true;
      renderCharts(null);
      return;
    }
    card.hidden = false;
    $("reportTitle").textContent = report.title || "牌面解读";
    renderCharts(report.charts || null);
    const box = $("reportSections");
    box.innerHTML = "";
    (report.sections || []).forEach((sec) => {
      const el = document.createElement("div");
      el.className = "report-section";
      el.innerHTML = `<strong>${sec.title || ""}</strong><p></p>`;
      el.querySelector("p").textContent = sec.body || "";
      box.appendChild(el);
    });
  }

  async function handoffToAnalyze(data) {
    const hook = window.LejiaAnalyze;
    if (!hook) {
      toast("请用 http://127.0.0.1:8787 打开（不要直接开本地文件）");
      return;
    }
    if (!hook.isReady()) {
      toast("分析入口未开启");
      return;
    }
    // 立刻切到报告页并亮出加载动画，不让主人停在原地干等
    showScreen("report");
    activateReportTab("report");
    setReportLoading(true);
    $("btnSubmit").disabled = true;
    state.analyzing = true;
    try {
      localStorage.setItem("lejia_color_layout", JSON.stringify(data));
      localStorage.setItem("lejia_color_layout_history", JSON.stringify([
        data,
        ...JSON.parse(localStorage.getItem("lejia_color_layout_history") || "[]"),
      ].slice(0, 30)));
    } catch (_) {}
    try {
      const res = await hook.startSession(data);
      // 次数用尽：回到牌面页并提示，不渲染报告
      if (res && res.limitReached) {
        setReportLoading(false);
        setAnalyzeUi(false);
        toast("体验次数已用完 · 感谢你的参与");
        showScreen("arrange");
        return;
      }
      // 提交即写入服务端历史（createSession）
      renderReport(res.report);
      setReportLoading(false);
      setAnalyzeUi(true);
      toast("报告已生成并保存");
      $("screen-report")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      console.warn(err);
      setReportLoading(false);
      setAnalyzeUi(false);
      if (err && err.message === "USE_LIMIT_REACHED") {
        toast("体验次数已用完 · 感谢你的参与");
        showScreen("arrange");
      } else {
        toast(err.message || "提交失败");
      }
    } finally {
      $("btnSubmit").disabled = false;
      state.analyzing = false;
    }
  }

  async function renderHistory() {
    const list = $("historyList");
    list.innerHTML = `<div class="guide">加载中…</div>`;
    try {
      const data = await window.LejiaAnalyze.history();
      const items = data.items || [];
      if (!items.length) {
        list.innerHTML = `<div class="guide">还没有记录。提交牌面后会自动出现在这里。</div>`;
        return;
      }
      list.innerHTML = "";
      items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-item";
        const when = (item.updatedAt || item.createdAt || "").replace("T", " ").slice(0, 16);
        const tag = item.syncedAt
          ? "已摘要"
          : item.hasReport || item.messageCount
            ? "已分析"
            : "仅牌面";
        btn.innerHTML = `<strong>${item.preview || "牌面会话"}</strong><span>${when} · ${tag} · 消息${item.messageCount || 0}</span>`;
        btn.addEventListener("click", () => openHistorySession(item.id));
        list.appendChild(btn);
      });
    } catch (err) {
      list.innerHTML = `<div class="guide">历史加载失败：${err.message || "请确认服务已启动"}</div>`;
    }
  }

  async function openHistorySession(id) {
    try {
      const s = await window.LejiaAnalyze.loadSession(id);
      window.__lejiaAnalyzeSessionId = id;
      if (s.layout?.rows) {
        for (const key of ["top", "mid", "bot"]) {
          state.board[key] = (s.layout.rows[key] || []).map((c) => c.id);
          (s.layout.rows[key] || []).forEach((c) => {
            state.selections[c.id] = c.side || "a";
          });
        }
        renderFinal();
      }
      setReportLoading(false);
      setAnalyzeUi(true);
      renderReport(s.report || null);
      showScreen("report");
      activateReportTab("report");
    } catch (err) {
      toast(err.message || "打开失败");
    }
  }

  // events
  function goHome() {
    state.chooseIndex = 0;
    state.selections = {};
    state.board = { top: [null, null, null, null], mid: [null, null, null, null], bot: [null, null, null, null] };
    state.selected = null;
    state.analyzing = false;
    state.rulesShown = false;
    state.revealed = 1;
    state.finalPrompted = false;
    window.__lejiaAnalyzeSessionId = null;
    if (window.LejiaAnalyze) window.LejiaAnalyze.sessionId = null;
    setReportLoading(false);
    setAnalyzeUi(false);
    showScreen("home");
    toast("回到首页啦，随时可以重新摆牌～");
  }

  $("btnHome").addEventListener("click", goHome);
  $("btnResultHome").addEventListener("click", goHome);
  $("btnReportHome").addEventListener("click", goHome);
  $("tabReport").addEventListener("click", () => activateReportTab("report"));
  $("tabBoard").addEventListener("click", () => activateReportTab("board"));

  $("btnStart").addEventListener("click", () => {
    const hook = window.LejiaAnalyze;
    if (hook && hook.isExhausted && hook.isExhausted()) {
      toast("体验次数已用完 · 感谢你的参与");
      refreshCoverNote();
      return;
    }
    state.chooseIndex = 0;
    state.selections = {};
    state.board = { top: [null, null, null, null], mid: [null, null, null, null], bot: [null, null, null, null] };
    state.selected = null;
    state.rulesShown = false;
    state.revealed = 1;
    state.finalPrompted = false;
    window.__lejiaAnalyzeSessionId = null;
    if (window.LejiaAnalyze) window.LejiaAnalyze.sessionId = null;
    setAnalyzeUi(false);
    renderChoose();
    showScreen("choose");
  });

  $("btnChooseBack").addEventListener("click", () => {
    if (state.chooseIndex === 0) return;
    state.chooseIndex -= 1;
    renderChoose();
  });

  $("btnRules").addEventListener("click", () => openRulesModal(true));
  $("btnRulesOk").addEventListener("click", () => openRulesModal(false));

  $("btnFlip").addEventListener("click", flipSelected);
  $("btnReturn").addEventListener("click", returnSelected);

  $("btnArrangeDone").addEventListener("click", () => {
    if (!boardFull()) return;
    openModal(true);
  });

  $("btnNeedAdjust").addEventListener("click", () => {
    openModal(false);
    toast("点选一张牌，再点「翻面」换一面");
  });

  $("btnReorder").addEventListener("click", () => {
    openModal(false);
    toast("按住卡片拖到别的格子，就能调顺序");
  });

  $("btnConfirmLayout").addEventListener("click", () => {
    openModal(false);
    renderFinal();
    // 确定牌面即直接出报告，不再停在牌面页等二次点击
    const data = payload();
    try {
      localStorage.setItem("lejia_color_layout", JSON.stringify(data));
    } catch (_) {}
    handoffToAnalyze(data);
  });

  $("btnBackAdjust").addEventListener("click", () => {
    showScreen("arrange");
    renderArrange();
  });

  $("btnSubmit").addEventListener("click", () => {
    const data = payload();
    handoffToAnalyze(data);
  });

  $("btnHistory").addEventListener("click", () => {
    showScreen("history");
    renderHistory();
  });
  $("btnHistoryBack").addEventListener("click", () => {
    showScreen(state.board.top.some(Boolean) ? "report" : "home");
    if (state.board.top.some(Boolean)) activateReportTab("board");
  });

  function openClearModal(open) {
    const m = $("clearModal");
    if (!m) return;
    m.classList.toggle("open", open);
    m.setAttribute("aria-hidden", open ? "false" : "true");
  }
  $("btnClearHistory").addEventListener("click", () => openClearModal(true));
  $("btnClearCancel").addEventListener("click", () => openClearModal(false));
  $("btnClearConfirm").addEventListener("click", async () => {
    const btn = $("btnClearConfirm");
    btn.disabled = true;
    try {
      const res = await window.LejiaAnalyze.clearHistory();
      openClearModal(false);
      // 清空后本次会话指针也失效，回到首页重新选牌
      window.LejiaAnalyze.sessionId = null;
      window.__lejiaAnalyzeSessionId = null;
      toast(`已清空 ${res.cleared ?? 0} 条历史`);
      renderHistory();
    } catch (err) {
      toast(err.message || "清空失败");
    } finally {
      btn.disabled = false;
    }
  });

  showScreen("home");
})();
