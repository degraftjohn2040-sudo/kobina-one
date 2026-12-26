import "./style.css";

const $ = (selector) => document.querySelector(selector);
const defaultTasks = [
  { id: 1, title: "Review the project roadmap", time: "9:30 AM", tag: "Deep work", done: false },
  { id: 2, title: "Reply to Ama’s email", time: "10:45 AM", tag: "Admin", done: false },
  { id: 3, title: "Share the design update", time: "1:00 PM", tag: "Project", done: false },
  { id: 4, title: "Take a proper lunch break", time: "12:15 PM", tag: "Personal", done: true },
];
function read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
let tasks = read("daybook-tasks", defaultTasks);
let note = read("daybook-note", "One thing at a time. Do it well.");
let focusMinutes = read("daybook-focus", 0);
let activeLink = "Today";
let focusTimer = null;
const app = $("#app");
const navLinks = [["Today", "◷"], ["My tasks", "✓"], ["Projects", "▦"], ["Notes", "▤"]];
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
function save() {
  localStorage.setItem("daybook-tasks", JSON.stringify(tasks));
  localStorage.setItem("daybook-note", JSON.stringify(note));
  localStorage.setItem("daybook-focus", JSON.stringify(focusMinutes));
}
function render() {
  const complete = tasks.filter((task) => task.done).length;
  const remaining = tasks.filter((task) => !task.done).length;
  const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  app.innerHTML = `
    <aside class="sidebar"><a href="#" class="brand"><span class="brand-mark">d.</span><span><b>daybook</b><small>YOUR SPACE TO FOCUS</small></span></a><div class="side-caption">YOUR WORKSPACE</div><nav>${navLinks.map(([name, icon]) => `<a class="nav-item ${activeLink === name ? "active" : ""}" href="#${name.toLowerCase().replace(" ", "-")}" data-nav="${name}"><span>${icon}</span>${name}${name === "My tasks" ? `<i>${remaining}</i>` : ""}</a>`).join("")}</nav><div class="sidebar-bottom"><div class="streak-card"><span>✦</span><div><b>Showing up counts.</b><small>You’ve got this, one step at a time.</small></div></div><div class="account"><div class="account-avatar">K</div><div><b>Kobina</b><small>Personal workspace</small></div><button aria-label="Account menu">···</button></div></div></aside>
    <main class="main"><header class="topbar"><button class="mobile-menu" aria-label="Toggle menu">☰</button><div class="breadcrumbs">Workspace <span>/</span> <b>${activeLink}</b></div><div class="top-actions"><span class="date-chip">◷ &nbsp; ${date}</span><button class="settings" aria-label="Settings">⚙</button><div class="header-avatar">K</div></div></header>
      <div class="content"><section class="hero"><div class="hero-text"><div class="hero-overline">MONDAY, MAY 19 <span>·</span> A FRESH START</div><h1>${greeting}, Kobina<span>.</span></h1><p>Make a little progress. It adds up.</p><button id="focus" class="focus-button"><span>◉</span> Start a focus session <i>25 min</i></button></div><div class="hero-art"><div class="art-orb orb-one"></div><div class="art-orb orb-two"></div><div class="art-circle"></div><div class="art-line"></div><div class="art-label">MAKE<br/>SPACE<br/><i>for good work</i></div></div><div class="hero-grain"></div></section>
        <div class="overview-label"><span>YOUR DAY</span><span class="line"></span><span class="subtle">${remaining} things in motion</span></div>
        <section class="dashboard-grid"><div class="left-column"><article class="card task-card"><div class="card-header"><div><div class="card-icon lavender">✓</div><div><h2>Today’s focus</h2><p>A short list is a kind list.</p></div></div><button id="add-task" class="add-button">＋ <span>Add task</span></button></div><div class="progress-row"><div class="progress-track"><span style="width:${tasks.length ? complete / tasks.length * 100 : 0}%"></span></div><small>${complete} of ${tasks.length} complete</small></div><div class="tasks">${tasks.map((task) => `<div class="task ${task.done ? "done" : ""}"><button class="task-check ${task.done ? "checked" : ""}" aria-label="Toggle task" data-id="${task.id}">${task.done ? "✓" : ""}</button><div class="task-content"><b>${escapeHtml(task.title)}</b><small>${escapeHtml(task.time)} <span>·</span> <em class="tag ${task.tag.toLowerCase()}">${escapeHtml(task.tag)}</em></small></div><button class="task-menu" aria-label="Remove task" data-remove="${task.id}">×</button></div>`).join("") || '<div class="empty-tasks">Your list is clear. Add a task when you’re ready.</div>'}</div><button class="view-tasks" id="view-tasks">See all tasks <span>→</span></button></article>
          <article class="card note-card"><div class="card-header"><div><div class="card-icon peach">✎</div><div><h2>Quick note</h2><p>Thoughts worth keeping.</p></div></div><span class="saved-label">SAVED LOCALLY</span></div><textarea id="quick-note" maxlength="400" aria-label="Quick note">${escapeHtml(note)}</textarea><div class="note-foot"><span>⌘ ↵ to save</span><span id="note-count">${note.length}/400</span></div></article></div>
          <div class="right-column"><article class="card progress-card"><div class="card-header"><div><div class="card-icon mint">✳</div><div><h2>Your rhythm</h2><p>Small wins, adding up.</p></div></div></div><div class="rhythm-stats"><div><strong>${complete}</strong><small>TASKS DONE</small></div><span></span><div><strong>${focusMinutes}<small>m</small></strong><small>FOCUS TIME</small></div></div><div class="week-streak"><div class="week-head"><b>This week</b><span>Keep your rhythm ✨</span></div><div class="day-row">${["M", "T", "W", "T", "F", "S", "S"].map((day, index) => `<div><span>${day}</span><i class="${index < Math.min(complete, 5) ? "active" : ""}">${index < Math.min(complete, 5) ? "✓" : ""}</i></div>`).join("")}</div></div></article>
            <article class="quote-card"><span class="quote-mark">“</span><p>The secret of getting ahead is getting started.</p><small>MARK TWAIN</small><span class="quote-star">✳</span></article>
            <article class="card links-card"><div class="card-header"><div><div class="card-icon blue">↗</div><div><h2>Quick links</h2><p>Your frequently visited spots.</p></div></div><button class="dots">···</button></div><a href="https://calendar.google.com" target="_blank" rel="noreferrer"><span class="link-icon calendar-icon">▦</span><b>Google Calendar</b><span class="external">↗</span></a><a href="https://drive.google.com" target="_blank" rel="noreferrer"><span class="link-icon drive-icon">▤</span><b>Google Drive</b><span class="external">↗</span></a><a href="https://github.com" target="_blank" rel="noreferrer"><span class="link-icon code-icon">&lt;/&gt;</span><b>GitHub</b><span class="external">↗</span></a><button id="custom-link" class="add-link">＋ Add a quick link</button></article>
          </div></section><footer><span>Make room for the work that matters.</span><b>DAYBOOK <i>✳</i></b></footer>
      </div></main><dialog id="task-dialog"><form id="task-form"><button type="button" class="dialog-close">×</button><div class="modal-icon">✓</div><h2>Add to today’s focus</h2><p>Keep it simple and make it doable.</p><label>What needs doing?<input name="title" maxlength="100" placeholder="e.g. Review the proposal" required></label><div class="form-row"><label>Time<input name="time" type="time"></label><label>Category<select name="tag"><option>Deep work</option><option>Project</option><option>Admin</option><option>Personal</option></select></label></div><button class="save-task">Add to my day <span>→</span></button></form></dialog><div class="toast" id="toast"></div>`;
  bind();
}
function bind() {
  $("#add-task").addEventListener("click", () => $("#task-dialog").showModal());
  $(".dialog-close").addEventListener("click", () => $("#task-dialog").close());
  $("#task-form").addEventListener("submit", (event) => {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    tasks.push({ id: Date.now(), title: data.get("title").trim(), time: data.get("time") ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(`2000-01-01T${data.get("time")}`)) : "Anytime", tag: data.get("tag"), done: false });
    save(); render(); $("#task-dialog").close(); notify("Added to your day.");
  });
  document.querySelectorAll(".task-check").forEach((button) => button.addEventListener("click", () => { const task = tasks.find((item) => item.id === Number(button.dataset.id)); task.done = !task.done; save(); render(); }));
  document.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => { tasks = tasks.filter((item) => item.id !== Number(button.dataset.remove)); save(); render(); notify("Task removed."); }));
  $("#quick-note").addEventListener("input", (event) => { note = event.target.value; $("#note-count").textContent = `${note.length}/400`; });
  $("#quick-note").addEventListener("change", () => { save(); notify("Note saved on this device."); });
  $("#focus").addEventListener("click", startFocus);
  $("#view-tasks").addEventListener("click", () => { activeLink = "My tasks"; render(); });
  document.querySelectorAll("[data-nav]").forEach((link) => link.addEventListener("click", (event) => { event.preventDefault(); activeLink = link.dataset.nav; if (activeLink === "Projects" || activeLink === "Notes") notify(`${activeLink} are coming soon.`); render(); }));
  $("#custom-link").addEventListener("click", () => notify("Edit Quick links in the next version."));
  $(".settings").addEventListener("click", () => notify("Your dashboard is saved locally on this device."));
  $(".mobile-menu").addEventListener("click", () => $(".sidebar").classList.toggle("open"));
}
function startFocus() {
  if (focusTimer) { clearInterval(focusTimer); focusTimer = null; $("#focus").innerHTML = '<span>◉</span> Start a focus session <i>25 min</i>'; notify("Focus session paused."); return; }
  let remaining = 25 * 60;
  const button = $("#focus");
  const update = () => {
    button.innerHTML = `<span>◉</span> Focus in progress <i>${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}</i>`;
    if (remaining-- <= 0) {
      clearInterval(focusTimer); focusTimer = null; focusMinutes += 25; save(); render(); notify("Nice focus session. Take a short break.");
    }
  };
  update(); focusTimer = setInterval(update, 1000); notify("Your 25-minute focus session has started.");
}
function notify(message) { const node = $("#toast"); node.textContent = message; node.classList.add("show"); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => node.classList.remove("show"), 2400); }
render();

