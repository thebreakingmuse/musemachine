{
  const realm = document.querySelector("#realm-keepsakes");
  const $ = s => realm.querySelector(s);
  const view = $(".ks-view"), trail = $(".ks-trail"), sky = $(".ks-sky"), viewer = $("#ks-viewer"), stage = $(".ks-stage");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // To add a portal, add a line here and a list with the same id in media.js.
  const kinds = [
    { id: "photos", name: "Photos", one: "photo", many: "photos", emblem: "camera" },
    { id: "videos", name: "Videos", one: "video", many: "videos", emblem: "reel" },
    { id: "messages", name: "Video messages", one: "message", many: "messages", emblem: "lips" },
    { id: "gifs", name: "GIFs", one: "GIF", many: "GIFs", emblem: "loop" },
  ];

  // Flotsam: picture, left %, top %, size in vmin, seconds per drift. "wide" ones sit out on phones.
  const far = [
    ["planet", 86, 20, 17, 47], ["column", 9, 72, 16, 52], ["shell", 70, 9, 9, 41], ["watch", 30, 14, 10, 44], ["rock-b", 52, 30, 5, 38],
    ["glass", 95, 58, 12, 49], ["letter", 17, 30, 8, 43], ["rock-a", 40, 66, 5, 36], ["hand", 63, 78, 9, 50], ["cup", 3, 40, 9, 46],
  ];
  const near = [
    ["jelly", 6, 17, 23, 39], ["stair", 91, 84, 25, 45], ["watch", 82, 47, 12, 37, "wide"], ["glass", 14, 91, 17, 42], ["rock-a", 74, 93, 9, 33],
    ["letter", 97, 12, 13, 40, "wide"], ["shell", 27, 80, 11, 44, "wide"], ["rock-b", 24, 8, 7, 35, "wide"],
  ];
  const travellers = [["rock-a", 0, 24, 6, 170], ["cup", 0, 62, 12, 230], ["rock-b", 0, 84, 8, 145]];
  const bit = ([file, x, y, s, t, cls = ""], i) => `<div class="ks-bit ${cls}" style="left:${x}%;top:${y}%;--s:${s}vmin;--t:${t}s;--d:${-(i * 13.7 + 5) % t}s"><i><img src="img/ks-${file}.webp" alt=""></i></div>`;
  $(".ks-far").innerHTML = far.map(bit).join("") + travellers.slice(0, 2).map((b, i) => bit([...b, "traveller"], i * 7 + 3)).join("");
  $(".ks-near").innerHTML = near.map(bit).join("") + bit([...travellers[2], "traveller"], 6);

  // Stars that breathe, and now and then one that falls
  const canvas = $(".ks-stars"), pen = canvas.getContext("2d");
  let stars = [], falling = null, frame = 0, lastDraw = 0;
  const tints = ["#f1ecda", "#f3d67a", "#ff8fb4", "#9fe0da", "#c9b2f2"];
  const seed = () => {
    const k = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * k; canvas.height = innerHeight * k;
    stars = Array.from({ length: Math.min(260, innerWidth * innerHeight / 4200) }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: (.5 + Math.random() ** 4 * 2.2) * k, p: Math.random() * 7, v: .2 + Math.random() * .7, c: tints[Math.floor(Math.random() ** 2 * 5)] }));
  };
  const draw = now => {
    const t = now / 1000;
    pen.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      pen.globalAlpha = .35 + .6 * (.5 + .5 * Math.sin(t * s.v + s.p));
      pen.fillStyle = s.c;
      if (s.r > 2.4) { // the big ones have four points
        const a = s.r * 3.4, b = s.r * .5;
        pen.beginPath();
        for (let i = 0; i < 8; i++) { const q = i % 2 ? b : a, h = i * Math.PI / 4; pen.lineTo(s.x + q * Math.cos(h), s.y + q * Math.sin(h)); }
        pen.fill();
      } else { pen.beginPath(); pen.arc(s.x, s.y, s.r, 0, 7); pen.fill(); }
    }
    if (!falling && Math.random() < .0035) falling = { x: canvas.width * (.2 + Math.random() * .7), y: canvas.height * Math.random() * .4, t };
    if (falling) {
      const q = (t - falling.t) / 1.6, len = canvas.width * .1, x = falling.x - q * canvas.width * .28, y = falling.y + q * canvas.width * .13;
      const g = pen.createLinearGradient(x, y, x + len, y - len * .46);
      g.addColorStop(0, "#fff"); g.addColorStop(1, "#ff2e7400");
      pen.globalAlpha = Math.max(0, Math.sin(Math.PI * Math.min(q, 1)));
      pen.strokeStyle = g; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + len, y - len * .46); pen.stroke();
      if (q >= 1) falling = null;
    }
    pen.globalAlpha = 1;
  };
  const tick = now => {
    frame = 0;
    if (realm.hidden) return;
    if (now - lastDraw > 48) { lastDraw = now; draw(now); }
    if (!calm.matches && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame && !realm.hidden) frame = requestAnimationFrame(tick); };
  addEventListener("resize", () => { seed(); wake(); });
  document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", e => {
    if (realm.hidden || calm.matches || e.pointerType === "touch") return;
    sky.style.setProperty("--px", (e.clientX / innerWidth * 2 - 1).toFixed(3));
    sky.style.setProperty("--py", (e.clientY / innerHeight * 2 - 1).toFixed(3));
  });

  // Words and lists
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const list = id => (typeof keepsakes === "object" && keepsakes[id] || []);
  const count = (k, n) => `${n.toLocaleString()} ${n === 1 ? k.one : k.many}`;
  const inYear = (k, y) => list(k.id).filter(x => x.date.slice(0, 4) === y);
  const inMonth = (k, y, m) => inYear(k, y).filter(x => x.date.slice(5, 7) === m).sort((a, b) => a.date < b.date ? -1 : 1);
  const thisYear = new Date().getFullYear();
  const yearsOf = k => list(k.id).length ? [...new Set(list(k.id).map(x => x.date.slice(0, 4)))].sort().reverse() : [0, 1, 2].map(i => String(thisYear - i));
  const when = d => {
    const [y, mo, da, h = 0, mi = 0] = d.split(/\D/).map(Number);
    return new Date(y, mo - 1, da, h, mi).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });
  };
  const heading = text => { const h = el("h2", "", text); h.id = "ks-name"; h.tabIndex = -1; return h; };
  const ul = (cls, items) => { const u = el("ul", cls); u.append(...items); return u; };
  const img = (src, cls = "") => { const i = el("img", cls); i.src = src; i.alt = ""; return i; };

  // First room: the four portals
  const portalsView = () => [heading("Keepsakes"), ul("ks-portals", kinds.map((k, i) => {
    const li = el("li"), a = el("a", "ks-portal"), gate = el("span", "ks-gate");
    a.href = `#keepsakes-${k.id}`;
    gate.style.setProperty("--t", 9 + i * 1.7 + "s");
    gate.append(img(`img/ks-swirl-${k.id}.webp`, "swirl"), img(`img/ks-ring-${k.id}.webp`, "ring"), img(`img/ks-${k.emblem}.webp`, "emblem"));
    a.append(gate, el("span", "plaque", k.name));
    if (list(k.id).length) a.append(el("small", "", count(k, list(k.id).length)));
    li.append(a);
    return li;
  }))];

  // Inside a portal: one folder for each year
  const foldersView = k => {
    const real = list(k.id).length > 0;
    const out = [heading(k.name)];
    if (!real) out.push(el("p", "ks-note", `Preview folders. The real years appear here once your ${k.many} are added.`));
    out.push(ul("ks-folders", yearsOf(k).map((y, i) => {
      const li = el("li"), a = el("a", "ks-folder"), front = el("span", "ks-front"), all = real ? inYear(k, y) : [];
      li.style.cssText = `--t:${8 + i % 4 * 1.3}s;--d:${-i * 2.9}s`;
      a.href = `#keepsakes-${k.id}-${y}`;
      a.append(img("img/ks-folder-back.webp", "spine"), el("span", "tab", real ? count(k, all.length) : k.name.split(" ").pop()));
      [["10%", "-5deg"], ["34%", "2deg"], ["57%", "6deg"]].forEach(([l, r], j) => {
        const p = el("span", "ks-paper"), peek = all[Math.floor(all.length * j / 3)];
        p.style.cssText = `--l:${l};--r:${r}`;
        if (peek && (peek.thumb || k.id === "photos")) p.append(img(peek.thumb || peek.src));
        a.append(p);
      });
      front.append(img("img/ks-folder.webp"), el("b", "", y));
      a.append(front);
      li.append(a);
      return li;
    })));
    return out;
  };

  // Inside a year: twelve moons, waxing to midsummer and waning to December
  const monthsView = (k, y) => {
    const real = list(k.id).length > 0, box = el("div", "ks-year");
    box.append(heading(y), ul("ks-moons", months.map((name, i) => {
      const m = String(i + 1).padStart(2, "0"), n = real ? inMonth(k, y, m).length : 0, open = n || !real;
      const li = el("li"), a = el(open ? "a" : "span", "ks-month" + (open ? "" : " none")), orb = el("span", "ks-orb"), h = (i * 30 - 90) * Math.PI / 180;
      li.style.cssText = `--c:${Math.cos(h).toFixed(3)};--n:${Math.sin(h).toFixed(3)}`;
      orb.style.setProperty("--m", i);
      if (open) a.href = `#keepsakes-${k.id}-${y}-${m}`;
      orb.append(el("i"), img("img/ks-medal.webp"));
      a.append(orb, el("span", "plaque", name));
      if (n) a.append(el("small", "", count(k, n)));
      li.append(a);
      return li;
    })));
    return [box];
  };

  // Inside a month: the keepsakes themselves
  let shown = [], kind = null, at = 0;
  const watcher = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm.matches) e.target.play().catch(() => {}); else e.target.pause(); }));
  const clip = (x, loop) => {
    const v = el("video");
    v.src = x.src; v.playsInline = true; v.preload = "metadata";
    if (x.thumb) v.poster = x.thumb;
    if (loop) { v.muted = v.loop = true; }
    return v;
  };
  const isVideo = x => /\.(mp4|webm|mov)$/i.test(x.src) || kind.id === "videos" || kind.id === "messages";
  const wallView = (k, y, m) => {
    kind = k; shown = inMonth(k, y, m);
    const out = [heading(`${months[m - 1]} ${y}`)];
    if (!shown.length) out.push(el("p", "ks-note", `Nothing has drifted in yet. Your ${k.many} from ${months[m - 1]} ${y} will hang here.`));
    else out.push(el("p", "ks-note", count(k, shown.length)), ul("ks-wall " + k.id, shown.map((x, i) => {
      const li = el("li"), b = el("button", "ks-item");
      li.style.setProperty("--a", k.id === "messages" ? 1 : Math.min(2.4, Math.max(.55, (x.w || 4) / (x.h || 3))).toFixed(3));
      b.setAttribute("aria-label", `Open the ${k.one} from ${when(x.date)}`);
      if (k.id === "gifs" && isVideo(x)) { const v = clip(x, true); b.append(v); watcher.observe(v); }
      else if (!isVideo(x) || x.thumb) { const p = img(x.thumb || x.src); p.loading = "lazy"; b.append(p); }
      else b.append(clip(x));
      if (k.id === "videos" || k.id === "messages") b.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 24 24"><path d="M6 3.5 20 12 6 20.5Z"/></svg>`);
      b.addEventListener("click", () => open(i));
      li.append(b);
      return li;
    })));
    // Step to the neighbouring months that hold something
    const all = [...new Set(list(k.id).map(x => x.date.slice(0, 7)))].sort(), here = all.indexOf(`${y}-${m}`), turn = el("div", "ks-turn");
    if (here >= 0) [all[here - 1], all[here + 1]].forEach(s => {
      if (!s) return;
      const a = el("a", "", `${months[s.slice(5) - 1]} ${s.slice(0, 4)}`);
      a.href = `#keepsakes-${k.id}-${s}`;
      turn.append(a);
    });
    if (turn.children.length) out.push(turn);
    return out;
  };

  const open = i => {
    at = i;
    const x = shown[i];
    let node;
    if (isVideo(x)) {
      node = clip(x, kind.id === "gifs");
      node.controls = kind.id !== "gifs" || calm.matches;
      if (kind.id === "messages") node.className = "round";
    } else node = img(x.src);
    stage.replaceChildren(node);
    $(".ks-when").textContent = when(x.date);
    $(".ks-prev").hidden = i === 0;
    $(".ks-next").hidden = i === shown.length - 1;
    if (!viewer.open) viewer.showModal();
    if (node.play && !(kind.id === "gifs" && calm.matches)) node.play().catch(() => {});
  };
  const step = d => { if (shown[at + d]) open(at + d); };
  $(".ks-prev").addEventListener("click", () => step(-1));
  $(".ks-next").addEventListener("click", () => step(1));
  $(".ks-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === stage) viewer.close(); });
  viewer.addEventListener("close", () => { stage.replaceChildren(); view.querySelectorAll(".ks-item")[at]?.focus(); });
  viewer.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Escape") e.stopPropagation(); // the dialog closes itself; don't also leave the month
  });

  // Where the address says we are: #keepsakes, then -photos, then -2026, then -03
  const render = () => {
    if (realm.hidden) { view.replaceChildren(); if (viewer.open) viewer.close(); return; }
    const [, id, y, m] = location.hash.slice(1).split("-");
    const k = kinds.find(k => k.id === id), year = k && /^\d{4}$/.test(y) ? y : null, month = year && months[m - 1] ? m.padStart(2, "0") : null;
    if (viewer.open) viewer.close();
    watcher.disconnect();
    view.replaceChildren(...(month ? wallView(k, year, month) : year ? monthsView(k, year) : k ? foldersView(k) : portalsView()));
    view.classList.remove("ks-diving");
    view.style.animation = "none"; void view.offsetWidth; view.style.animation = "";
    sky.style.setProperty("--deep", month ? 3 : year ? 2 : k ? 1 : 0);
    const steps = [["Doors", ""], ["Keepsakes", "keepsakes"]];
    if (k) steps.push([k.name, `keepsakes-${k.id}`]);
    if (year) steps.push([year, `keepsakes-${k.id}-${year}`]);
    if (month) steps.push([months[month - 1], ""]);
    trail.replaceChildren(...steps.map(([text, to], i) => {
      const last = i === steps.length - 1, n = el(last ? "span" : "a", "", text);
      if (last) n.setAttribute("aria-current", "page"); else n.href = "#" + to;
      return n;
    }));
    document.title = `${[month && months[month - 1], year, k ? k.name : "Keepsakes"].filter(Boolean).join(" ")} | Muse Machine Redux`;
    realm.scrollTop = 0;
    $("#ks-name").focus({ preventScroll: true });
    wake();
  };
  trail.addEventListener("click", e => { // "Doors" has no address of its own
    const a = e.target.closest("a");
    if (a && a.getAttribute("href") === "#") { e.preventDefault(); location.hash = ""; }
  });
  view.addEventListener("click", e => {
    const a = e.target.closest(".ks-portal");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || calm.matches) return;
    e.preventDefault();
    if (view.classList.contains("ks-diving")) return;
    view.classList.add("ks-diving"); a.classList.add("dive");
    const from = location.hash;
    setTimeout(() => { if (location.hash === from) location.hash = a.hash; }, 560);
  });
  addEventListener("keydown", e => { // Escape climbs one level; main.js handles the plain rooms
    if (e.key !== "Escape" || realm.hidden || viewer.open || e.defaultPrevented) return;
    const parts = location.hash.slice(1).split("-");
    location.hash = parts.slice(0, -1).join("-");
  });
  addEventListener("hashchange", render);
  seed();
  render();
}
