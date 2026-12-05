const $ = (id) => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };

// ===== Giriş (admin paneldəki tələbələrə görə yoxlanır) =====
const form = $("loginForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("email").value.trim().toLowerCase(), pin = $("pin").value.trim();
    const user = loadData().students.find((s) => (s.email || "").toLowerCase() == email && String(s.pin) == pin);
    if (!user) {
      $("error").textContent = "E-poçt və ya PIN kod yanlışdır.";
      $("error").hidden = false;
      return;
    }
    try { localStorage.setItem("sh_user", user.uid); } catch (err) {}
    window.location.href = "dashboard.html";
  });
}

// ===== Dashboard =====
if (document.body.classList.contains("dash-page")) {
  // ---------- MƏLUMATLAR (admin paneldən gəlir, data.js) ----------
  const data = loadData();
  const { T, SUBJ, dates: D, SCH, tasks, news } = data;
  let uid = "";
  try { uid = localStorage.getItem("sh_user") || ""; } catch (e) {}
  const me = data.students.find((s) => s.uid == uid) || data.students[0];
  const S = me.subs.map((x) => ({ ...(SUBJ[x.s] || {}), ...x }));
  const TABS = [["pts", "Ballar"], ["kol", "Kollekvium"], ["lec", "Mühazirə"], ["sem", "Seminar"], ["lab", "Laboratoriya"]];
  const WD = ["Bazar", "Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"];

  const myT = [...new Set(S.map((s) => s.t))];
  const mySched = SCH.filter((r) => me.subs.some((x) => x.s == r[2]));
  const myTasks = tasks.map((t, gi) => ({ ...t, gi })).filter((t) => me.subs.some((x) => x.s == t.s));
  const chats = {};
  const chat = (id) => chats[id] || (chats[id] = [{ from: "t", text: "Salam! Növbəti dərsə hazır olun.", time: "09:15" }]);
  let selTask = myTasks.length ? myTasks[0].gi : 0;
  const mySubm = () => loadSubm().filter((x) => x.st == me.uid);
  const isDone = (t) => mySubm().some((x) => x.title == t.title);
  const todayStr = () => { const d = new Date(); return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear(); };
  const photoKey = "sh_photo_" + me.uid;
  let photo = "";
  try { photo = localStorage.getItem(photoKey) || ""; } catch (e) {}

  // ---------- KÖMƏKÇİ ----------
  const miss = (str) => str.split("q").length - 1;
  const missAll = (s) => miss(s.lec + s.sem + s.lab);
  const fm = (x) => String(fmt(x));
  const show = (name) => {
    document.querySelectorAll(".page").forEach((p) => (p.hidden = p.id !== "page-" + name));
    const active = name === "teacher" ? "subjects" : name;
    document.querySelectorAll("#menu a").forEach((l) => l.classList.toggle("active", l.dataset.page === active));
    window.scrollTo(0, 0);
  };
  const openModal = (title, html) => { $("mtitle").textContent = title; $("mbody").innerHTML = html; $("modal").hidden = false; };
  const closeModal = () => ($("modal").hidden = true);
  const avatarImg = () => (photo ? `<img class="ph" src="${photo}" alt="">` : `<img src="images/profilicon.png" alt="">`);
  const newsLi = (n) => `<li><div><strong>${n[0]}</strong></div><time>${n[1]}</time></li>`;

  // Bugünkü dərslər (bu gün dərs yoxdursa, növbəti dərs günü göstərilir)
  function todayHTML() {
    const now = new Date().getDay();
    for (let k = 0; k < 7; k++) {
      const day = WD[(now + k) % 7];
      const rows = mySched.filter((r) => r[0] == day).sort((a, b) => a[1].localeCompare(b[1]));
      if (!rows.length) continue;
      return (k ? `<li><small>Bu gün dərs yoxdur. Növbəti dərs günü: ${day}</small></li>` : "") +
        rows.map((r) => `<li><div><strong>${SUBJ[r[2]].n}</strong><small>Auditoriya ${SUBJ[r[2]].room}</small></div><time>${r[1]}</time></li>`).join("");
    }
    return `<li><small>Dərs cədvəli boşdur.</small></li>`;
  }

  // ---------- ANA SƏHİFƏ (real hesablanır) ----------
  function fillHome() {
    const avg = S.length ? S.reduce((a, s) => a + s.b, 0) / S.length : 0;
    const diff = avg - me.prevSem;
    setText("avg", avg.toFixed(1));
    if ($("ring")) $("ring").style.setProperty("--p", avg);
    setText("cur", avg.toFixed(1));
    setText("prev", me.prevSem);
    setText("diff", (diff >= 0 ? "+" : "") + diff.toFixed(1) + " bal");
    setText("verdict", avg >= 90 ? "Əla nəticə!" : avg >= 75 ? "Yaxşı nəticə!" : "Daha çox çalış!");
    setText("stFenn", S.length);
    setText("stTask", myTasks.filter((t) => !isDone(t)).length);
    setText("stAvg", avg.toFixed(1));
    setText("stDays", new Set(mySched.map((r) => r[0])).size);
    const g = document.querySelector("#page-home .welcome .muted");
    if (g) g.textContent = me.faculty + " · " + me.group + " qrupu";
    const fb = document.querySelector(".brand.small small");
    if (fb) fb.textContent = me.faculty;
    const lists = document.querySelectorAll("#page-home .lists ul");
    if (lists[0]) lists[0].innerHTML = todayHTML();
    if (lists[1]) lists[1].innerHTML = news.slice(0, 3).map(newsLi).join("") || `<li><small>Elan yoxdur.</small></li>`;
  }

  // ---------- BÖLMƏLƏR ----------
  function subjectsPage() {
    $("page-subjects").innerHTML = `<h2 class="title">Fənlərim</h2>` + (S.length ? `<div class="cards">` +
      S.map((s) => `<div class="card" data-teacher="${s.t}"><h4>${s.n}</h4><small>${T[s.t].name}</small><small>Bal: <b>${s.b}</b></small><small>Müəllimin səhifəsinə keç →</small></div>`).join("") + `</div>`
      : `<div class="panel"><small>Hələ fənn əlavə olunmayıb.</small></div>`);
  }

  function teacherPage(id) {
    const t = T[id];
    const mine = S.filter((s) => s.t == id);
    const rows = mySched.filter((r) => SUBJ[r[2]].t == id);
    $("page-teacher").innerHTML = `
      <button class="back" data-go="subjects">← Fənlərim</button>
      <div class="panel profile"><span class="user big"><img src="images/profilicon.png" alt=""></span>
        <div><h3>${t.name}</h3>
          <p class="muted">E-poçt: <a href="mailto:${t.email}">${t.email}</a></p>
          <p class="muted">Telefon: ${t.phone}</p>
          <button class="btn-sm" data-msg="${id}">Mesaj yaz</button></div></div>
      <div class="lists" style="margin-top:16px">
        <div class="panel"><h3>Keçdiyi fənlər</h3><ul>${mine.map((s) =>
          `<li><div><strong>${s.n}</strong><small>Auditoriya ${s.room}</small></div>
           <span class="links"><a class="btn-sm wa" href="${s.wa}" target="_blank">WhatsApp qrupu</a></span></li>`).join("")}</ul></div>
        <div class="panel"><h3>Dərs cədvəli</h3><table><tr><th>Gün</th><th>Saat</th><th>Fənn</th></tr>${rows.map((r) =>
          `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${SUBJ[r[2]].n}</td></tr>`).join("")}</table></div>
      </div>`;
    show("teacher");
  }

  function schedulePage() {
    $("page-schedule").innerHTML = `<h2 class="title">Dərs cədvəlim</h2><div class="panel"><table>
      <tr><th>Gün</th><th>Saat</th><th>Fənn</th><th>Müəllim</th><th>Otaq</th></tr>${mySched.map((r) =>
      `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${SUBJ[r[2]].n}</td><td>${T[SUBJ[r[2]].t].name}</td><td>${SUBJ[r[2]].room}</td></tr>`).join("")}</table></div>`;
  }

  function journalPage() {
    $("page-journal").innerHTML = `<h2 class="title">Elektron jurnal</h2>` + (S.length ? `<div class="cards">` +
      S.map((s, i) => `<div class="card" data-journal="${i}"><h4>${s.n}</h4><small>${T[s.t].name}</small>
        <small>Qayıb: <b>${missAll(s)}</b></small><small>İmtahana giriş balı: <b>${fm(entryScore(s))}</b> / 50</small><small>Jurnalı aç →</small></div>`).join("") + `</div>`
      : `<div class="panel"><small>Hələ fənn əlavə olunmayıb.</small></div>`);
  }

  function journalHTML(i, tab) {
    const s = S[i], att = attScore(s), ks = kolSum(s), ent = entryScore(s);
    const bar = (v, m) => `<div class="bar"><i style="width:${Math.min(100, (v / m) * 100)}%"></i></div>`;
    let body = "";
    if (tab == "pts") {
      const row = (l, v, m, cls = "") => `<tr class="${cls}"><td>${l}</td><td>${fm(v)} / ${m}</td><td>${bar(v, m)}</td></tr>`;
      body = `<table><tr><th>Bölmə</th><th>Bal</th><th></th></tr>` +
        row("Davamiyyət", att, ATT_MAX) + row("Sərbəst iş", s.free, FREE_MAX) +
        row("Kollekvium 1", s.kol[0], KOL_MAX) + row("Kollekvium 2", s.kol[1], KOL_MAX) +
        row("Kollekvium cəmi", ks, KOL_MAX * 2) + row("İmtahana giriş balı", ent, 50, "total") + `</table>
        <p class="muted" style="margin-top:8px">Davamiyyət balı keçirilmiş dərslərə gəlişinizə görə hesablanır.</p>`;
    } else if (tab == "kol") {
      body = `<div class="kcards">` + s.kol.map((v, k) =>
        `<div class="kc"><span class="muted">Kollekvium ${k + 1}</span><br><b>${fm(v)}</b> / ${KOL_MAX}${bar(v, KOL_MAX)}</div>`).join("") +
        `<div class="kc"><span class="muted">Cəmi</span><br><b>${fm(ks)}</b> / ${KOL_MAX * 2}${bar(ks, KOL_MAX * 2)}</div></div>`;
    } else {
      const str = s[tab];
      const rows = [...str].map((c, k) => `<tr><td>${D[k] || ""}</td><td><span class="st ${c == "e" ? "ok" : c == "q" ? "no" : "na"}">${c == "e" ? "i/e" : c == "q" ? "Q/B" : ""}</span></td></tr>`).join("");
      body = `<div class="jtop"><span class="chip">Müəllim: ${T[s.t].name}</span><span>Qayıb: <b class="bubble">${miss(str)}</b></span></div>
        <table><tr><th>Tarix</th><th>Status</th></tr>${rows}</table>
        <p class="muted" style="margin-top:8px">i/e – iştirak edib, Q/B – qayıb</p>`;
    }
    return `<div class="jtop"><span class="chip">Dərs: ${s.n}</span><span>İmtahana giriş: <b class="bubble">${fm(ent)}</b></span></div>
      <div class="tabs">${TABS.map(([k, label]) => `<button data-jtab="${k}" data-i="${i}" class="${tab == k ? "on" : ""}">${label}</button>`).join("")}</div>` + body;
  }

  // go = true olanda Mesajlar bölməsinə keçir, false olanda yalnız doldurur
  function messagesPage(id, go = true) {
    if (!myT.length) {
      $("page-messages").innerHTML = `<h2 class="title">Mesajlar</h2><div class="panel"><small>Hələ müəllim yoxdur.</small></div>`;
      if (go) show("messages");
      return;
    }
    if (id === undefined || !myT.includes(id)) id = myT[0];
    $("page-messages").innerHTML = `<h2 class="title">Mesajlar</h2><div class="chat">
      <div class="panel chat-list">${myT.map((k) => `<button data-chat="${k}" class="${k == id ? "on" : ""}">${T[k].name}</button>`).join("")}</div>
      <div class="panel"><h3>${T[id].name}</h3>
        <div class="msgs" id="msgs">${chat(id).map((m) => `<div class="m ${m.from == "me" ? "me" : ""}">${m.text}<small>${m.time}</small></div>`).join("")}</div>
        <form class="msend" id="msgForm"><input id="msgInput" placeholder="Cavab yaz..." required><button class="btn-sm">Göndər</button></form></div></div>`;
    const box = $("msgs"); box.scrollTop = box.scrollHeight;
    $("msgForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("msgInput").value.trim();
      if (!text) return;
      const now = new Date();
      chat(id).push({ from: "me", text, time: now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0") });
      messagesPage(id, true);
    });
    if (go) show("messages");
  }

  function tasksPage() {
    if (!myTasks.length) {
      $("page-tasks").innerHTML = `<h2 class="title">Tapşırıqlar</h2><div class="panel"><small>Hələ tapşırıq yoxdur.</small></div>`;
      return;
    }
    const sentList = mySubm();
    $("page-tasks").innerHTML = `<h2 class="title">Tapşırıqlar</h2><div class="lists">
      <div class="panel"><h3>Verilən tapşırıqlar</h3><ul>${myTasks.map((t) =>
        `<li class="click" data-task="${t.gi}"><div><strong>${t.title}</strong><small>${SUBJ[t.s].n}</small></div><time>${isDone(t) ? "Göndərildi ✓" : t.due}</time></li>`).join("")}</ul></div>
      <div class="panel"><h3>Sərbəst iş göndər</h3><div class="fgrid">
        <select id="tTask">${myTasks.map((t) => `<option value="${t.gi}" ${t.gi == selTask ? "selected" : ""}>${t.title}</option>`).join("")}</select>
        <select id="tType"><option value="link">Link</option><option value="doc">Sənəd (docs, pdf)</option><option value="img">Şəkil (jpg, png)</option></select>
        <div id="tInput"></div>
        <button class="btn-sm" id="tSend">Göndər</button><p id="tMsg" class="muted"></p></div></div></div>
      <div class="panel" style="margin-top:16px"><h3>Göndərilənlər</h3><ul>${sentList.length ? sentList.map((x) =>
        `<li><div><strong>${x.title}</strong><small>${x.kind}: ${x.value}</small></div><time>${x.date}</time></li>`).join("") : `<li><small>Hələ heç nə göndərilməyib.</small></li>`}</ul></div>`;
    const draw = () => {
      const k = $("tType").value;
      $("tInput").innerHTML = k == "link" ? `<input id="tVal" type="url" placeholder="https://...">`
        : `<input id="tVal" type="file" accept="${k == "doc" ? ".doc,.docx,.pdf,.txt,.pptx" : ".jpg,.jpeg,.png"}">`;
    };
    draw();
    $("tType").addEventListener("change", draw);
    $("tTask").addEventListener("change", () => (selTask = +$("tTask").value));
    $("tSend").addEventListener("click", () => {
      const k = $("tType").value, v = $("tVal");
      const value = k == "link" ? v.value.trim() : v.files[0] && v.files[0].name;
      if (!value) { $("tMsg").textContent = "Əvvəl link yazın və ya fayl seçin."; return; }
      const list = loadSubm();
      list.push({ st: me.uid, title: tasks[+$("tTask").value].title, kind: $("tType").selectedOptions[0].text, value, date: todayStr() });
      saveSubm(list);
      tasksPage(); fillHome();
    });
  }

  function taskModal(gi) {
    const t = tasks[gi];
    openModal("Tapşırıq", `<h3>${t.title}</h3>
      <p class="muted" style="margin-top:8px">Fənn: ${SUBJ[t.s].n}</p>
      <p class="muted">Müəllim: ${T[SUBJ[t.s].t].name}</p>
      <p class="muted">Son tarix: ${t.due}</p>
      <p style="margin:14px 0">${t.desc}</p>
      <button class="btn-sm" data-sendtask="${gi}">Bu tapşırığı göndər</button>`);
  }

  function lifePage() {
    $("page-life").innerHTML = `<h2 class="title">Universitet həyatı</h2><div class="panel"><h3>Elanlar</h3><ul>${news.map((n) =>
      `<li><div><strong>${n[0]}</strong><small>${n[2]}</small></div><time>${n[1]}</time></li>`).join("")}</ul></div>`;
  }

  // ---------- PROFİL ----------
  function applyPhoto() { $("profileBtn").innerHTML = avatarImg(); }

  function profileModal() {
    const rows = [["Ad, soyad", me.name], ["E-poçt", me.email], ["Telefon", me.phone], ["Yaşayış ünvanı", me.address],
      ["Fakültə", me.faculty], ["Qrup", me.group], ["Kurs", me.course], ["Tələbə nömrəsi", me.id]];
    openModal("Profilim", `<div class="profile" style="margin-bottom:10px"><span class="user big">${avatarImg()}</span>
      <div><h3>${me.name}</h3>
      <label class="btn-sm">Şəkil seç<input type="file" id="photoIn" accept="image/*" hidden></label>
      ${photo ? `<button class="btn-sm" id="photoDel" style="background:#8a93a8">Sil</button>` : ""}</div></div>` +
      rows.map((r) => `<div class="prow"><span class="muted">${r[0]}</span><b>${r[1]}</b></div>`).join(""));

    $("photoIn").addEventListener("change", (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const im = new Image();
        im.onload = () => {
          const sz = 240, c = document.createElement("canvas");
          c.width = c.height = sz;
          const k = Math.max(sz / im.width, sz / im.height), w = im.width * k, h = im.height * k;
          c.getContext("2d").drawImage(im, (sz - w) / 2, (sz - h) / 2, w, h);
          photo = c.toDataURL("image/jpeg", 0.85);
          try { localStorage.setItem(photoKey, photo); } catch (err) {}
          applyPhoto(); profileModal();
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    });
    if ($("photoDel")) $("photoDel").addEventListener("click", () => {
      photo = "";
      try { localStorage.removeItem(photoKey); } catch (err) {}
      applyPhoto(); profileModal();
    });
  }

  // ---------- QOŞMA ----------
  // 1) Əvvəl düymələri qoşuruq ki, nəsə xəta olsa belə menyu işləsin
  document.querySelectorAll("#menu a").forEach((l) => l.addEventListener("click", (e) => { e.preventDefault(); show(l.dataset.page); }));
  $("profileBtn").addEventListener("click", profileModal);
  $("mclose").addEventListener("click", closeModal);
  $("modal").addEventListener("click", (e) => { if (e.target.id == "modal") closeModal(); });

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-go],[data-teacher],[data-journal],[data-msg],[data-chat],[data-jtab],[data-task],[data-sendtask]");
    if (!a) return;
    e.preventDefault();
    const d = a.dataset;
    if (d.go) show(d.go);
    else if (d.teacher) teacherPage(+d.teacher);
    else if (d.journal) openModal("Jurnal", journalHTML(+d.journal, "pts"));
    else if (d.jtab) $("mbody").innerHTML = journalHTML(+d.i, d.jtab);
    else if (d.msg) messagesPage(+d.msg);
    else if (d.chat) messagesPage(+d.chat);
    else if (d.task) taskModal(+d.task);
    else if (d.sendtask) {
      selTask = +d.sendtask; closeModal(); show("tasks"); tasksPage();
      const sel = $("tTask"); if (sel) sel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  // 2) Ana səhifəni dərhal göstəririk
  show("home");

  // 3) Sonra bölmələri doldururuq (mesajlar yalnız doldurulur, açılmır)
  subjectsPage(); schedulePage(); journalPage(); tasksPage(); lifePage(); messagesPage(undefined, false);
  applyPhoto(); fillHome();

  const h = new Date().getHours();
  setText("greeting", (h < 12 ? "Sabahınız xeyir" : h < 18 ? "Salam" : "Axşamınız xeyir") + ", " + me.name.split(" ")[0] + "!");

  // ---------- YAN MENYU İKONLARINI EYNİ ÖLÇÜYƏ GƏTİR ----------
  // Hər şəklin içindəki boş kənarları kəsir, ikonu ortalayır və hamısını eyni ölçüyə sığdırır
  function normalizeIcon(img, size) {
    const im = new Image();
    im.onload = () => {
      try {
        const w = im.naturalWidth, hh = im.naturalHeight;
        const c = document.createElement("canvas");
        c.width = w; c.height = hh;
        const ctx = c.getContext("2d");
        ctx.drawImage(im, 0, 0);
        const px = ctx.getImageData(0, 0, w, hh).data;

        // Fon şəffafdırsa alfa kanalına, düz rəngli fondursa künc rənginə görə ikonu tapırıq
        const opaqueBg = px[3] > 200;
        const br = px[0], bgc = px[1], bb = px[2];
        let x0 = w, y0 = hh, x1 = -1, y1 = -1;
        for (let y = 0; y < hh; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const isIcon = opaqueBg
              ? Math.abs(px[i] - br) + Math.abs(px[i + 1] - bgc) + Math.abs(px[i + 2] - bb) > 60
              : px[i + 3] > 30;
            if (isIcon) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < 0) return;

        const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
        const S2 = size * 2; // 2x, ikon kəskin görünsün
        const k = S2 / Math.max(cw, ch);
        const out = document.createElement("canvas");
        out.width = S2; out.height = S2;
        const o = out.getContext("2d");
        o.imageSmoothingQuality = "high";
        o.drawImage(c, x0, y0, cw, ch, (S2 - cw * k) / 2, (S2 - ch * k) / 2, cw * k, ch * k);
        img.src = out.toDataURL("image/png");
      } catch (e) { /* fayl kimi açılıbsa (file://) bu addım keçilir */ }
    };
    im.src = img.getAttribute("src");
  }
  document.querySelectorAll("#menu img, .logout img").forEach((img) => normalizeIcon(img, 26));
}