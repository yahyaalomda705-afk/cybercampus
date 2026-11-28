/* ============================================
   script.js - بناء الصفحة ورسم الخريطة
   بياخد البيانات من data.js ويحوّلها لشكل على الشاشة.
   الترتيب: 1) نبني هيكل الصفحة   2) نرسم الخريطة
   ============================================ */

/* أشكال الأيقونات: كل واحدة رسمة SVG صغيرة (شغالة على أي جهاز) */
const ICONS = {
  cloud:    "M-12,7 a7,7 0 0 1 2,-13 a9,9 0 0 1 17,2 a6,6 0 0 1 -2,11 z",
  router:   "M-11,-5 h18 m-5,-5 l5,5 -5,5 M11,6 h-18 m5,-5 l-5,5 5,5",
  building: "M-10,10 v-18 h20 v18 M-10,10 h20 M-4,10 v-6 h8 v6 M-5,-14 h4 M1,-14 h4 M-5,-8 h4 M1,-8 h4",
  monitor:  "M-10,-9 h20 v13 h-20 z M-4,9 h8 M0,4 v5",
  server:   "M-9,-11 h18 v7 h-18 z M-9,-2 h18 v7 h-18 z M-9,7 h18 v7 h-18 z M5,-7.5 h1 M5,1.5 h1 M5,10.5 h1",
  wifi:     "M-11,-2 a15,15 0 0 1 22,0 M-7,3 a10,10 0 0 1 14,0 M-3,8 a5,5 0 0 1 6,0 M0,12 h0.5"
};

const app = document.getElementById("app");
const NS = "http://www.w3.org/2000/svg";

/* ---------- 1) هيكل الصفحة ---------- */
app.innerHTML = `
  <header class="topbar">
    <div class="logo"><span class="logo-mark">eY</span> eng/Yahya</div>
    <div class="badge">CYBERCAMPUS &bull; NETWORK SIMULATION</div>
  </header>

  <section class="hero">
    <p class="eyebrow">MINI SOC &bull; UNIVERSITY NETWORK</p>
    <h1>Cyber<span class="accent">Campus</span></h1>
    <p class="desc">An interactive simulation of a university network.
      Explore the map, watch attacks move, and see how defenses stop them.</p>
  </section>

  <section class="card map-card">
    <div class="card-head">
      <div>
        <h3>Campus Network Map</h3>
        <p class="card-sub">simulated layout, hover on any node</p>
      </div>
      <span class="live-dot">LIVE</span>
    </div>
    <svg id="campusMap" viewBox="0 0 800 500"></svg>
  </section>

  <footer class="foot">Built by eng/Yahya &bull; Educational simulation, not a real network</footer>
`;
/* ---------- 2) الخريطة ---------- */
const svg = document.getElementById("campusMap");

// بيلاقي مبنى بالـ id بتاعه
function nodeById(id) {
  return CAMPUS.nodes.find(n => n.id === id);
}

// ارسم اللينكات الأول (تحت النقط)
CAMPUS.links.forEach(([fromId, toId]) => {
  const a = nodeById(fromId), b = nodeById(toId);
  const line = document.createElementNS(NS, "line");
  line.setAttribute("x1", a.x); line.setAttribute("y1", a.y);
  line.setAttribute("x2", b.x); line.setAttribute("y2", b.y);
  line.setAttribute("class", "link");
  svg.appendChild(line);
});

// ارسم المباني
CAMPUS.nodes.forEach(n => {
  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "node " + n.kind);
  g.setAttribute("transform", `translate(${n.x}, ${n.y})`);

  // دايرة النبضة المتحركة حوالين النقطة
  const pulse = document.createElementNS(NS, "circle");
  pulse.setAttribute("class", "pulse");
  pulse.setAttribute("r", 26);

  // جسم النقطة
  const ring = document.createElementNS(NS, "circle");
  ring.setAttribute("class", "ring");
  ring.setAttribute("r", 26);

  // الأيقونة
  const icon = document.createElementNS(NS, "path");
  icon.setAttribute("class", "icon");
  icon.setAttribute("d", ICONS[n.icon] || ICONS.building);

  // الاسم تحت النقطة
  const label = document.createElementNS(NS, "text");
  label.setAttribute("y", 46);
  label.textContent = n.name;

  // تلميح عند الوقوف بالماوس
  const tip = document.createElementNS(NS, "title");
  tip.textContent = n.name;

  g.append(pulse, ring, icon, label, tip);
  svg.appendChild(g);
});

/* ============================================
   المرحلة 2: اللوحة الجانبية
   الكود ده بيتضاف آخر script.js، مش بيلغي حاجة فوق.
   ============================================ */

// 1) نلف الخريطة واللوحة الجانبية في شبكة (grid)
const mapCard = document.querySelector(".map-card");
const grid = document.createElement("div");
grid.className = "map-grid";
mapCard.before(grid);
grid.appendChild(mapCard);
grid.insertAdjacentHTML("beforeend", `
  <div class="side">
    <div class="card">
      <h3>Security Overview</h3>
      <p class="card-sub">live campus stats</p>
      <div class="stats" id="statsRow"></div>
    </div>
    <div class="card detail-card" id="detailCard">
      <p class="hint">Click any node on the map to see its devices, security status and defenses.</p>
    </div>
  </div>
`);

// نغيّر النص اللي تحت عنوان الخريطة
document.querySelector(".map-card .card-sub").textContent = "click any node to inspect it";

// 2) الإحصائيات فوق اللوحة
function renderStats() {
  const total = CAMPUS.nodes.reduce((sum, n) => sum + n.devices, 0);
  const secure = CAMPUS.nodes.filter(n => n.status === "Secure").length;
  const atRisk = CAMPUS.nodes.filter(n => n.status === "At Risk").length;
  const stats = [
    { label: "TOTAL DEVICES", value: total },
    { label: "SECURE ZONES", value: secure },
    { label: "AT RISK", value: atRisk },
    { label: "ACTIVE ATTACKS", value: 0 }
  ];
  const box = document.getElementById("statsRow");
  stats.forEach(st => {
    const div = document.createElement("div");
    div.className = "stat";
    div.innerHTML = `<div class="s-label">${st.label}</div><div class="s-value">${st.value}</div>`;
    box.appendChild(div);
  });
}

// 3) عرض تفاصيل المبنى اللي تدوس عليه
function selectNode(n, g) {
  document.querySelectorAll(".node").forEach(x => x.classList.remove("selected"));
  g.classList.add("selected");
  const defenses = n.defenses.length
    ? n.defenses.map(d => `<span class="chip">${d}</span>`).join("")
    : '<span class="chip none">No defenses</span>';
  document.getElementById("detailCard").innerHTML = `
    <div class="detail-head"><h3>${n.name}</h3><span class="st st-${n.status.replace(" ", "-")}">${n.status}</span></div>
    <p class="detail-info">${n.info}</p>
    <div class="detail-row"><span>Connected devices</span><b>${n.devices}</b></div>
    <div class="detail-row"><span>Active defenses</span><b>${n.defenses.length}</b></div>
    <div class="def-chips">${defenses}</div>`;
}

// 4) نربط كل نقطة على الخريطة ببياناتها (بنفس ترتيب الرسم فوق)
svg.querySelectorAll(".node").forEach((g, i) => {
  g.addEventListener("click", () => selectNode(CAMPUS.nodes[i], g));
});

renderStats();

/* ============================================
   المرحلة 3: محاكاة الهجوم
   الكود ده بيتضاف آخر script.js، مش بيلغي حاجة فوق.
   الفكرة: نختار هجوم -> نلاقي الطريق من Internet للهدف ->
   حزمة حمرا تتحرك على الطريق -> الهدف يتحول Compromised.
   ============================================ */

// 1) أنواع الهجمات (غيّر الأسماء أو ضيف هجمات من هنا)
const ATTACKS = [
  { id: "phish",  name: "Phishing",      target: "admin",      desc: "Fake email to staff" },
  { id: "ransom", name: "Ransomware",    target: "labs",       desc: "Encrypts lab PCs" },
  { id: "sqli",   name: "SQL Injection", target: "datacenter", desc: "Attacks the database" },
  { id: "wifi",   name: "WiFi Sniffing", target: "wifi",       desc: "Spies on open WiFi" }
];

// 2) حالة الهجمات: كام هجوم شغال دلوقتي وكام مبنى اتضرب
let activeAttacks = 0;
const originalStatus = {};
CAMPUS.nodes.forEach(n => { originalStatus[n.id] = n.status; });

// 3) نضيف كارت الهجمات وسجل الأحداث للوحة الجانبية
const sidePanel = document.querySelector(".side");
sidePanel.insertAdjacentHTML("beforeend", `
  <div class="card">
    <h3>Attack Simulator</h3>
    <p class="card-sub">launch an attack from the Internet</p>
    <div class="attack-btns" id="attackBtns"></div>
    <button class="reset-btn" id="resetBtn">Reset simulation</button>
  </div>
  <div class="card log-card">
    <h3>Event Log</h3>
    <div id="logBox"><p class="log-empty">No events yet. Launch an attack.</p></div>
  </div>
`);

ATTACKS.forEach(a => {
  const b = document.createElement("button");
  b.className = "atk-btn";
  b.innerHTML = `${a.name}<small>${a.desc}</small>`;
  b.addEventListener("click", () => launchAttack(a));
  document.getElementById("attackBtns").appendChild(b);
});
document.getElementById("resetBtn").addEventListener("click", resetSim);

// 4) سجل الأحداث: يكتب سطر جديد فوق
function logEvent(text, bad) {
  const box = document.getElementById("logBox");
  const empty = box.querySelector(".log-empty");
  if (empty) empty.remove();
  const t = new Date().toLocaleTimeString();
  const line = document.createElement("div");
  line.className = "log-line" + (bad ? " bad" : "");
  line.innerHTML = `<b>${t}</b> ${text}`;
  box.prepend(line);
}

// 5) نحدّث العدادات (بدل renderStats القديمة لأنها كانت بتضيف بس)
function updateStats() {
  const total = CAMPUS.nodes.reduce((sum, n) => sum + n.devices, 0);
  const secure = CAMPUS.nodes.filter(n => n.status === "Secure").length;
  const atRisk = CAMPUS.nodes.filter(n => n.status === "At Risk" || n.status === "Compromised").length;
  const values = [total, secure, atRisk, activeAttacks];
  document.querySelectorAll("#statsRow .s-value").forEach((el, i) => { el.textContent = values[i]; });
}

// 6) نلاقي أقصر طريق بين مبنيين على اللينكات (BFS)
function findPath(fromId, toId) {
  const queue = [[fromId]];
  const seen = new Set([fromId]);
  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];
    if (last === toId) return path;
    CAMPUS.links.forEach(([a, b]) => {
      const next = a === last ? b : (b === last ? a : null);
      if (next && !seen.has(next)) { seen.add(next); queue.push([...path, next]); }
    });
  }
  return [fromId];
}

// 7) نحرّك الحزمة الحمرا على نقط الطريق
function movePacket(path, onArrive) {
  const dot = document.createElementNS(NS, "circle");
  dot.setAttribute("class", "packet");
  dot.setAttribute("r", 7);
  svg.appendChild(dot);
  const pts = path.map(nodeById);
  const SPEED = 0.25; // بكسل لكل ملي ثانية - صغّره لو عايزها أبطأ
  let seg = 0, start = null;
  function step(now) {
    if (start === null) start = now;
    const a = pts[seg], b = pts[seg + 1];
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const k = Math.min((now - start) * SPEED / dist, 1);
    dot.setAttribute("cx", a.x + (b.x - a.x) * k);
    dot.setAttribute("cy", a.y + (b.y - a.y) * k);
    if (k < 1) { requestAnimationFrame(step); return; }
    seg++; start = null;
    if (seg < pts.length - 1) { requestAnimationFrame(step); }
    else { dot.remove(); onArrive(); }
  }
  requestAnimationFrame(step);
}// 8) نبدأ هجوم
function launchAttack(a) {
  const target = nodeById(a.target);
  const path = findPath("internet", a.target);
  activeAttacks++;
  updateStats();
  logEvent(`<b>${a.name}</b> launched from Internet toward ${target.name}`);
  movePacket(path, () => {
    target.status = "Compromised";
    const g = svg.querySelectorAll(".node")[CAMPUS.nodes.indexOf(target)];
    g.classList.add("hit");
    activeAttacks--;
    updateStats();
    logEvent(`${target.name} compromised by ${a.name}`, true);
    if (g.classList.contains("selected")) selectNode(target, g);
  });
}

// 9) نرجّع كل حاجة زي الأول
function resetSim() {
  CAMPUS.nodes.forEach(n => { n.status = originalStatus[n.id]; });
  svg.querySelectorAll(".node").forEach(g => g.classList.remove("hit"));
  svg.querySelectorAll(".packet").forEach(p => p.remove());
  activeAttacks = 0;
  document.getElementById("logBox").innerHTML = '<p class="log-empty">No events yet. Launch an attack.</p>';
  document.getElementById("detailCard").innerHTML = '<p class="hint">Click any node on the map to see its devices, security status and defenses.</p>';
  svg.querySelectorAll(".node").forEach(x => x.classList.remove("selected"));
  updateStats();
}

/* ============================================
   المرحلة 4 - جزء 1: كارت الدفاعات
   بيتضاف آخر script.js، مش بيلغي حاجة فوق.
   ============================================ */

// 1) كل دفاع بيوقف أنهي هجمات (غيّر الربط ده براحتك)
const DEFENSES = [
  { name: "Firewall", stops: ["phish"],  note: "Filters traffic from outside" },
  { name: "ACL",      stops: ["sqli"],   note: "Allows only trusted devices" },
  { name: "VLAN",     stops: ["ransom", "wifi"], note: "Separates networks from each other" }
];

// 2) أي دفاع شغال دلوقتي (في الأول كله مقفول)
const defenseOn = { Firewall: false, ACL: false, VLAN: false };
let blockedCount = 0;

// 3) نبني كارت الدفاعات ونحطه قبل كارت الهجمات
const defCard = document.createElement("div");
defCard.className = "card";
defCard.innerHTML = `<h3>Defenses</h3><p class="card-sub">turn them on, then attack again</p>`;
DEFENSES.forEach(d => {
  const row = document.createElement("div");
  row.className = "def-row";
  row.innerHTML = `<span>${d.name}<small>${d.note}</small></span>`;
  const btn = document.createElement("button");
  btn.className = "switch";
  btn.textContent = "OFF";
  btn.addEventListener("click", () => {
    defenseOn[d.name] = !defenseOn[d.name];
    btn.textContent = defenseOn[d.name] ? "ON" : "OFF";
    btn.classList.toggle("on", defenseOn[d.name]);
    logEvent(`${d.name} turned ${defenseOn[d.name] ? "ON" : "OFF"}`);
    updateStats();
  });
  row.appendChild(btn);
  defCard.appendChild(row);
});
document.getElementById("attackBtns").closest(".card").before(defCard);

// 4) نضيف مربعين جداد للإحصائيات: BLOCKED و DEFENSES ON
["BLOCKED", "DEFENSES ON"].forEach(label => {
  const div = document.createElement("div");
  div.className = "stat";
  div.innerHTML = `<div class="s-label">${label}</div><div class="s-value">0</div>`;
  document.getElementById("statsRow").appendChild(div);
});

// 5) تحديث سطر في السجل بلون أخضر لو الهجوم اتصد
function logGood(text) {
  logEvent(text);
  document.querySelector("#logBox .log-line").classList.add("good");
}
/* ============================================
   المرحلة 4 - جزء 2: الهجوم الجديد اللي بيحترم الدفاعات
   بيتضاف آخر script.js. الدوال دي بتاخد مكان القديمة بنفس الاسم
   (ماتمسحش القديمة، النسخة الأخيرة في الملف هي اللي بتشتغل).
   ============================================ */

// العدادات: بقت 6 مربعات
function updateStats() {
  const total = CAMPUS.nodes.reduce((sum, n) => sum + n.devices, 0);
  const secure = CAMPUS.nodes.filter(n => n.status === "Secure").length;
  const atRisk = CAMPUS.nodes.filter(n => n.status === "At Risk" || n.status === "Compromised").length;
  const on = Object.values(defenseOn).filter(Boolean).length;
  const values = [total, secure, atRisk, activeAttacks, blockedCount, on];
  document.querySelectorAll("#statsRow .s-value").forEach((el, i) => { el.textContent = values[i]; });
}

// بيرجع اسم الدفاع الشغال اللي يوقف الهجوم ده (أو undefined)
function blockingDefense(a) {
  const d = DEFENSES.find(x => x.stops.includes(a.id) && defenseOn[x.name]);
  return d && d.name;
}

// لو الهجوم اتصد: فقاعة خضرا على Core Router
function showBlocked(node) {
  const c = document.createElementNS(NS, "circle");
  c.setAttribute("class", "burst"); c.setAttribute("cx", node.x); c.setAttribute("cy", node.y);
  const t = document.createElementNS(NS, "text");
  t.setAttribute("class", "blocked-text"); t.setAttribute("x", node.x); t.setAttribute("y", node.y - 38);
  t.textContent = "BLOCKED";
  svg.append(c, t);
  setTimeout(() => { c.remove(); t.remove(); }, 1200);
}

function launchAttack(a) {
  const target = nodeById(a.target);
  const full = findPath("internet", a.target);
  const by = blockingDefense(a);
  const path = by ? full.slice(0, 2) : full; // لو في دفاع: الحزمة توصل Core بس
  activeAttacks++;
  updateStats();
  logEvent(`<b>${a.name}</b> launched from Internet toward ${target.name}`);
  movePacket(path, () => {
    activeAttacks--;
    if (by) {
      blockedCount++;
      showBlocked(nodeById("core"));
      logGood(`${by} BLOCKED ${a.name} at Core Router`);
      updateStats();
    } else {
      target.status = "Compromised";
      const g = svg.querySelectorAll(".node")[CAMPUS.nodes.indexOf(target)];
      g.classList.add("hit");
      logEvent(`${target.name} compromised by ${a.name}`, true);
      updateStats();
      if (g.classList.contains("selected")) selectNode(target, g);
    }
    if (typeof onAttackResult === "function") onAttackResult(a, by); // خطاف للمرحلة 5
  });
}

function resetSim() {
  CAMPUS.nodes.forEach(n => { n.status = originalStatus[n.id]; });
  svg.querySelectorAll(".node").forEach(g => g.classList.remove("hit", "selected"));
  svg.querySelectorAll(".packet").forEach(p => p.remove());
  activeAttacks = 0; blockedCount = 0;
  document.getElementById("logBox").innerHTML = '<p class="log-empty">No events yet. Launch an attack.</p>';
  document.getElementById("detailCard").innerHTML = '<p class="hint">Click any node on the map to see its devices, security status and defenses.</p>';
  updateStats();
}
/* ============================================
   المرحلة 5: وضع التعلّم
   بيتضاف آخر script.js. لما تشغّله، كل هجوم بيتشرح
   بلغة بسيطة: إيه اللي حصل، ليه، وإزاي تقفله.
   ============================================ */

// 1) الشرح لكل هجوم (عدّل الكلام براحتك، ده المكان الوحيد)
const LESSONS = {
  phish: {
    what: "An attacker sends a fake email to staff. One click on the link gives the attacker a way in.",
    why: "Admin staff open many emails daily, so one mistake is enough.",
    fix: "Firewall: filters traffic from outside and blocks known bad sites before they reach the user.",
    course: "Firewall rules (permit/deny by source, destination and port)"
  },
  ransom: {
    what: "Malware spreads between lab PCs and encrypts files, then asks for money.",
    why: "Lab PCs sit on one flat network and many students have admin rights.",
    fix: "VLAN: splits the network into separate parts so malware cannot jump between them.",
    course: "VLANs and network segmentation"
  },
  sqli: {
    what: "The attacker sends tricky input to the web app to read the grades database.",
    why: "If anyone on the network can reach the database, one weak app exposes everything.",
    fix: "ACL: only the trusted app server is allowed to talk to the database port.",
    course: "Access Control Lists (permit/deny lists on routers)"
  },
  wifi: {
    what: "The attacker listens to traffic on the open student WiFi and steals data.",
    why: "Hundreds of unknown devices share one open network, so nothing separates them.",
    fix: "VLAN: puts guest devices on their own network, away from staff and servers.",
    course: "VLANs and network segmentation"
  }
};

// 2) كارت وضع التعلّم (بيتحط تحت كارت الإحصائيات)
let learnOn = false;
const learnCard = document.createElement("div");
learnCard.className = "card";
learnCard.innerHTML = `
  <div class="card-head" style="margin-bottom:0">
    <div><h3>Learn Mode</h3><p class="card-sub">explains every attack in simple words</p></div>
    <button class="switch" id="learnBtn">OFF</button>
  </div>
  <div class="learn-box" id="learnBox"><p class="learn-hint">Turn Learn Mode ON, then launch an attack.</p></div>`;
document.querySelector(".side .card").after(learnCard);

document.getElementById("learnBtn").addEventListener("click", e => {
  learnOn = !learnOn;
  e.target.textContent = learnOn ? "ON" : "OFF";
  e.target.classList.toggle("on", learnOn);
  if (!learnOn) document.getElementById("learnBox").innerHTML = '<p class="learn-hint">Turn Learn Mode ON, then launch an attack.</p>';
});

// 3) الخطاف اللي المرحلة 4 بتندهه بعد كل هجوم
function onAttackResult(a, by) {
  if (!learnOn) return;
  const L = LESSONS[a.id];
  const title = by
    ? `<div class="learn-title good">Blocked by ${by}</div>`
    : `<div class="learn-title bad">Attack succeeded: ${nodeById(a.target).name} compromised</div>`;
  const hint = by ? "" : `<div class="learn-step"><b>TRY THIS</b>${L.fix.split(":")[0]} would have stopped it. Turn it ON and attack again.</div>`;
  document.getElementById("learnBox").innerHTML = `
    ${title}
    <div class="learn-step"><b>WHAT HAPPENED</b>${L.what}</div>
    <div class="learn-step"><b>WHY IT WORKS</b>${L.why}</div>
    <div class="learn-step"><b>THE DEFENSE</b>${L.fix}</div>
    <div class="learn-step"><b>FROM YOUR COURSE</b>${L.course}</div>
    ${hint}`;
}