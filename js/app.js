(function () {
  const KEY = "dsa-tracker-progress-v1";
  const STATUSES = ["Not started", "In progress", "Solved", "Revise"];
  const problems = window.PROBLEMS.map(([topic, id, title, level, slug]) => ({ topic, id, title, level, slug }));
  const topics = [...new Set(problems.map(p => p.topic))];

  // progress: { [lcNumber]: { status, date, note, solves } }
  let progress = load();
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { alert("Could not save progress in this browser."); }
  }
  function get(id) {
    const entry = progress[id] || { status: "Not started", date: "", note: "" };
    if (Number.isSafeInteger(entry.solves) && entry.solves >= 0) return entry;
    // Older backups only recorded the current status.
    return { ...entry, solves: entry.status === "Solved" ? 1 : 0 };
  }
  function set(id, patch) {
    progress[id] = { ...get(id), ...patch };
    save();
  }

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => new Date().toISOString().slice(0, 10);

  topics.forEach(t => $("fTopic").insertAdjacentHTML("beforeend", `<option>${esc(t)}</option>`));

  function renderStats() {
    const solved = problems.filter(p => get(p.id).status === "Solved");
    const pct = Math.round((solved.length / problems.length) * 100);
    $("overallText").textContent = `${solved.length} / ${problems.length} solved`;
    $("overallPct").textContent = pct + "%";
    $("overallBar").style.width = pct + "%";
    $("levelStats").innerHTML = ["Easy", "Medium", "Hard"].map(l => {
      const tot = problems.filter(p => p.level === l).length;
      const s = solved.filter(p => p.level === l).length;
      return `<span><b class="lv-${l}">${l}</b> ${s}/${tot}</span>`;
    }).join("") + `<span><b>Revise</b> ${problems.filter(p => get(p.id).status === "Revise").length}</span>`;

    const active = $("fTopic").value;
    $("topicCards").innerHTML = topics.map(t => {
      const list = problems.filter(p => p.topic === t);
      const s = list.filter(p => get(p.id).status === "Solved").length;
      const tp = Math.round((s / list.length) * 100);
      return `<div class="card topic ${active === t ? "active" : ""}" data-topic="${esc(t)}" role="button" tabindex="0">
        <h3>${esc(t)}</h3><div class="n">${s} / ${list.length} · ${tp}%</div>
        <div class="bar"><div class="fill" style="width:${tp}%"></div></div></div>`;
    }).join("");
  }

  function renderRows() {
    const q = $("search").value.trim().toLowerCase();
    const ft = $("fTopic").value, fl = $("fLevel").value, fs = $("fStatus").value;
    const list = problems.filter(p => {
      const st = get(p.id).status;
      return (!ft || p.topic === ft) && (!fl || p.level === fl) && (!fs || st === fs) &&
        (!q || p.title.toLowerCase().includes(q) || String(p.id) === q);
    });
    $("count").textContent = `${list.length} shown`;
    if (!list.length) { $("rows").innerHTML = `<tr><td colspan="9" class="empty">No problems match these filters.</td></tr>`; return; }
    $("rows").innerHTML = list.map(p => {
      const g = get(p.id);
      return `<tr data-id="${p.id}">
        <td>${p.id}</td>
        <td><a href="https://leetcode.com/problems/${esc(p.slug)}/" target="_blank" rel="noopener">${esc(p.title)}</a></td>
        <td><a href="https://leetcode.com/problems/${esc(p.slug)}/" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)} on LeetCode">Open ↗</a></td>
        <td><div class="counter">
          <button data-step="-1" aria-label="Remove one solve for ${esc(p.title)}" ${g.solves ? "" : "disabled"}>−</button>
          <output aria-label="Times solved for ${esc(p.title)}">${g.solves}</output>
          <button data-step="1" aria-label="Add one solve for ${esc(p.title)}">+</button>
        </div></td>
        <td>${esc(p.topic)}</td>
        <td class="lv-${p.level}">${p.level}</td>
        <td><select class="st" data-v="${esc(g.status)}" aria-label="Status for ${esc(p.title)}">
          ${STATUSES.map(s => `<option ${s === g.status ? "selected" : ""}>${s}</option>`).join("")}</select></td>
        <td><input type="date" class="date" value="${esc(g.date)}" aria-label="Date solved for ${esc(p.title)}" /></td>
        <td><input type="text" class="note" value="${esc(g.note)}" placeholder="Approach, complexity, mistakes…" aria-label="Notes for ${esc(p.title)}" /></td>
      </tr>`;
    }).join("");
  }

  function renderAll() { renderStats(); renderRows(); }

  // Table edits
  function updateRow(tr, patch) {
    const id = tr.dataset.id;
    set(id, patch);
    const g = get(id);
    const select = tr.querySelector(".st");
    select.value = select.dataset.v = g.status;
    tr.querySelector(".date").value = g.date;
    tr.querySelector("output").value = g.solves;
    tr.querySelector('[data-step="-1"]').disabled = !g.solves;
    renderStats();
    if ($("fStatus").value && $("fStatus").value !== g.status) renderRows();
  }
  $("rows").addEventListener("click", e => {
    const button = e.target.closest("button[data-step]");
    if (!button) return;
    const tr = button.closest("tr");
    const g = get(tr.dataset.id);
    const step = Number(button.dataset.step);
    const solves = g.solves + step;
    if (solves < 0 || !Number.isSafeInteger(solves)) return;
    const patch = { solves };
    if (step > 0) {
      patch.status = "Solved";
      patch.date = today();
    } else if (!solves) {
      if (g.status === "Solved") patch.status = "Not started";
      patch.date = "";
    }
    updateRow(tr, patch);
  });
  $("rows").addEventListener("change", e => {
    const tr = e.target.closest("tr"); if (!tr) return;
    const id = tr.dataset.id;
    if (e.target.classList.contains("st")) {
      const status = e.target.value;
      const patch = { status };
      if (status === "Solved") {
        patch.solves = get(id).solves || 1;
        if (!get(id).date) patch.date = today();
      }
      updateRow(tr, patch);
    } else if (e.target.classList.contains("date")) {
      set(id, { date: e.target.value });
    }
  });
  $("rows").addEventListener("input", e => {
    if (!e.target.classList.contains("note")) return;
    set(e.target.closest("tr").dataset.id, { note: e.target.value });
  });

  // Filters
  ["search", "fTopic", "fLevel", "fStatus"].forEach(id => $(id).addEventListener("input", renderAll));
  function pickTopic(el) {
    const t = el.dataset.topic;
    $("fTopic").value = $("fTopic").value === t ? "" : t;
    renderAll();
  }
  $("topicCards").addEventListener("click", e => { const c = e.target.closest(".topic"); if (c) pickTopic(c); });
  $("topicCards").addEventListener("keydown", e => {
    const c = e.target.closest(".topic");
    if (c && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickTopic(c); }
  });

  // Backup / restore / CSV
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("exportBtn").addEventListener("click", () =>
    download(`dsa-progress-${today()}.json`, JSON.stringify({ version: 1, progress }, null, 2), "application/json"));
  $("importFile").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        const incoming = data.progress || data;
        if (typeof incoming !== "object") throw new Error();
        if (!confirm("Replace your current progress with this backup?")) return;
        progress = incoming; save(); renderAll();
      } catch (err) { alert("That file is not a valid backup."); }
      e.target.value = "";
    };
    r.readAsText(f);
  });
  $("csvBtn").addEventListener("click", () => {
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [["LC #", "Problem", "Topic", "Level", "Status", "Times solved", "Solved on", "Notes", "Link"].join(",")];
    problems.forEach(p => {
      const g = get(p.id);
      lines.push([p.id, q(p.title), q(p.topic), p.level, q(g.status), g.solves, g.date, q(g.note), `https://leetcode.com/problems/${p.slug}/`].join(","));
    });
    download(`dsa-progress-${today()}.csv`, lines.join("\n"), "text/csv");
  });

  renderAll();
})();
