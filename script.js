const $ = (id) => document.getElementById(id);
const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };

// ===== Giriş =====
const form = $("loginForm");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("email").value.includes("@") || $("pin").value.trim().length < 4) {
      $("error").textContent = "E-poçt və ya PIN kod yanlışdır. PIN ən azı 4 simvol olmalıdır.";
      $("error").hidden = false;
      return;
    }
    window.location.href = "dashboard.html";
  });
}

// ===== Dashboard =====
if (document.body.classList.contains("dash-page")) {
  // ---------- MƏLUMATLAR (nümunədir, öz məlumatınla əvəz et) ----------
  const me = {
    name: "Vüsalə Əliyeva", email: "vusale.aliyeva@mdu.edu.az", phone: "+994 50 000 00 00",
    address: "Mingəçevir şəhəri, Heydər Əliyev prospekti 12", faculty: "RİT Fakültəsi",
    group: "İT24.1", id: "24012345", course: "2-ci kurs",
  };
  const prevSem = 87; // keçən semestrin balı
  const WA = "https://chat.whatsapp.com/BURAYA"; // WhatsApp qrup linki
  const T = [
    { name: "İslamova Dinarə Şirin", email: "d.islamova@mdu.edu.az", phone: "+994 50 111 11 11" },
    { name: "Məmmədova Nərgiz", email: "n.memmedova@mdu.edu.az", phone: "+994 50 222 22 22" },
    { name: "Quliyev Elçin", email: "e.quliyev@mdu.edu.az", phone: "+994 50 333 33 33" },
    { name: "Həsənova Aysel", email: "a.hasanova@mdu.edu.az", phone: "+994 50 444 44 44" },
  ];
  // t = müəllim nömrəsi, b = bal, e = iştirak edib, q = qayıb, - = hələ keçilməyib
  const S = [
    { n: "İnformasiyanın idarə edilməsi", t: 0, room: "309", b: 94, wa: WA, lec: "eeeqee-", sem: "eqeeee-", lab: "eeeeee-" },
    { n: "İnsan–kompüter interfeysi", t: 0, room: "309", b: 96, wa: WA, lec: "eeeeee-", sem: "eeeqee-", lab: "eeqeee-" },
    { n: "İnformasiya təhlükəsizliyi", t: 1, room: "306", b: 91, wa: WA, lec: "eqeeee-", sem: "eeeeee-", lab: "eeeeee-" },
    { n: "Verilənlər bazası", t: 2, room: "210", b: 98, wa: WA, lec: "eeeeqe-", sem: "eeeeee-", lab: "eeeeee-" },
    { n: "Veb proqramlaşdırma", t: 3, room: "Lab 2", b: 90, wa: WA, lec: "eeeeee-", sem: "eeqeee-", lab: "eeeeqe-" },
    { n: "Alqoritmlər", t: 2, room: "305", b: 94, wa: WA, lec: "eeeeee-", sem: "eeeeee-", lab: "eeeeee-" },
  ];
  const TABS = [["lec", "Mühazirə"], ["sem", "Seminar"], ["lab", "Laboratoriya"]];
  const D = ["17.09.2026", "01.10.2026", "15.10.2026", "29.10.2026", "12.11.2026", "26.11.2026", "10.12.2026"];
  const SCH = [
    ["Bazar ertəsi", "09:00–10:20", 1], ["Bazar ertəsi", "10:30–11:50", 0],
    ["Çərşənbə axşamı", "09:00–10:20", 3], ["Çərşənbə", "11:00–12:20", 4],
    ["Cümə axşamı", "09:00–10:20", 5], ["Cümə", "10:30–11:50", 2],
  ];
  const tasks = [
    { title: "Veb layihə: giriş səhifəsi", s: 4, due: "05.12.2026", desc: "HTML, CSS və JavaScript ilə giriş səhifəsi hazırlayın. Nəticəni GitHub linki ilə göndərin." },
    { title: "ER diaqram hazırla", s: 3, due: "08.12.2026", desc: "Tələbə məlumat bazası üçün ER diaqram çəkin. PDF və ya şəkil kimi göndərin." },
    { title: "Sərbəst iş: təhlükəsizlik hesabatı", s: 2, due: "10.12.2026", desc: "Seçdiyiniz bir təhlükəsizlik mövzusu üzrə 3 səhifəlik hesabat yazın (docs)." },
  ];
  const sent = [];
  let selTask = 0;
  const chats = T.map(() => [{ from: "t", text: "Salam! Növbəti dərsə hazır olun.", time: "09:15" }]);
  const news = [
    ["Arakəsmə imtahan tarixləri elan edildi.", "02.12.2026", "Dekanlıq"],
    ["Fakültədə layihələr sərgisi keçiriləcək.", "27.11.2026", "RİT Fakültəsi"],
    ["Yeni tapşırıq proqramı haqqında məlumat.", "20.11.2026", "Tədris şöbəsi"],
    ["Universitet kitabxanası yeni iş saatları ilə fəaliyyət göstərir.", "15.11.2026", "Kitabxana"],
  ];
  let photo = "";
  try { photo = localStorage.getItem("sh_photo") || ""; } catch (e) {}

  // ---------- KÖMƏKÇİ ----------
  const miss = (str) => str.split("q").length - 1;
  const missAll = (s) => miss(s.lec + s.sem + s.lab);
  const show = (name) => {
    document.querySelectorAll(".page").forEach((p) => (p.hidden = p.id !== "page-" + name));
    const active = name === "teacher" ? "subjects" : name;
    document.querySelectorAll("#menu a").forEach((l) => l.classList.toggle("active", l.dataset.page === active));
    window.scrollTo(0, 0);
  };
  const openModal = (title, html) => { $("mtitle").textContent = title; $("mbody").innerHTML = html; $("modal").hidden = false; };
  const closeModal = () => ($("modal").hidden = true);
  const avatarImg = () => (photo ? `<img class="ph" src="${photo}" alt="">` : `<img src="images/profilicon.png" alt="">`);

  // ---------- ANA SƏHİFƏ (real hesablanır) ----------
  function fillHome() {
    const avg = S.reduce((a, s) => a + s.b, 0) / S.length;
    const diff = avg - prevSem;
    setText("avg", avg.toFixed(1));
    if ($("ring")) $("ring").style.setProperty("--p", avg);
    setText("cur", avg.toFixed(1));
    setText("prev", prevSem);
    setText("diff", (diff >= 0 ? "+" : "") + diff.toFixed(1) + " bal");
    setText("verdict", avg >= 90 ? "Əla nəticə!" : avg >= 75 ? "Yaxşı nəticə!" : "Daha çox çalış!");
    setText("stFenn", S.length);
    setText("stTask", tasks.filter((t) => !sent.some((x) => x.title === t.title)).length);
    setText("stAvg", avg.toFixed(1));
    setText("stDays", new Set(SCH.map((r) => r[0])).size);
  }

  // ---------- BÖLMƏLƏR ----------
  function subjectsPage() {
    $("page-subjects").innerHTML = `<h2 class="title">Fənlərim</h2><div class="cards">` +
      S.map((s) => `<div class="card" data-teacher="${s.t}"><h4>${s.n}</h4><small>${T[s.t].name}</small><small>Bal: <b>${s.b}</b></small><small>Müəllimin səhifəsinə keç →</small></div>`).join("") + `</div>`;
  }

  function teacherPage(id) {
    const t = T[id];
    const mine = S.filter((s) => s.t == id);
    const rows = SCH.filter((r) => S[r[2]].t == id);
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
          `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${S[r[2]].n}</td></tr>`).join("")}</table></div>
      </div>`;
    show("teacher");
  }

  function schedulePage() {
    $("page-schedule").innerHTML = `<h2 class="title">Dərs cədvəlim</h2><div class="panel"><table>
      <tr><th>Gün</th><th>Saat</th><th>Fənn</th><th>Müəllim</th><th>Otaq</th></tr>${SCH.map((r) =>
      `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${S[r[2]].n}</td><td>${T[S[r[2]].t].name}</td><td>${S[r[2]].room}</td></tr>`).join("")}</table></div>`;
  }

  function journalPage() {
    $("page-journal").innerHTML = `<h2 class="title">Elektron jurnal</h2><div class="cards">` +
      S.map((s, i) => `<div class="card" data-journal="${i}"><h4>${s.n}</h4><small>${T[s.t].name}</small>
        <small>Qayıb: <b>${missAll(s)}</b></small><small>Jurnalı aç →</small></div>`).join("") + `</div>`;
  }

  function journalHTML(i, tab) {
    const s = S[i], str = s[tab];
    const rows = [...str].map((c, k) => `<tr><td>${D[k]}</td><td><span class="st ${c == "e" ? "ok" : c == "q" ? "no" : "na"}">${c == "e" ? "i/e" : c == "q" ? "Q/B" : ""}</span></td></tr>`).join("");
    return `<div class="jtop"><span class="chip">Dərs: ${s.n}</span><span>Ümumi qayıb: <b class="bubble">${missAll(s)}</b></span></div>
      <div class="tabs">${TABS.map(([k, label]) => `<button data-jtab="${k}" data-i="${i}" class="${tab == k ? "on" : ""}">${label}</button>`).join("")}</div>
      <div class="jtop"><span class="chip">Müəllim: ${T[s.t].name}</span><span>Qayıb: <b class="bubble">${miss(str)}</b></span></div>
      <table><tr><th>Tarix</th><th>Status</th></tr>${rows}</table>
      <p class="muted" style="margin-top:8px">i/e – iştirak edib, Q/B – qayıb</p>`;
  }

  // go = true olanda Mesajlar bölməsinə keçir, false olanda yalnız doldurur
  function messagesPage(id = 0, go = true) {
    $("page-messages").innerHTML = `<h2 class="title">Mesajlar</h2><div class="chat">
      <div class="panel chat-list">${T.map((t, k) => `<button data-chat="${k}" class="${k == id ? "on" : ""}">${t.name}</button>`).join("")}</div>
      <div class="panel"><h3>${T[id].name}</h3>
        <div class="msgs" id="msgs">${chats[id].map((m) => `<div class="m ${m.from == "me" ? "me" : ""}">${m.text}<small>${m.time}</small></div>`).join("")}</div>
        <form class="msend" id="msgForm"><input id="msgInput" placeholder="Cavab yaz..." required><button class="btn-sm">Göndər</button></form></div></div>`;
    const box = $("msgs"); box.scrollTop = box.scrollHeight;
    $("msgForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const text = $("msgInput").value.trim();
      if (!text) return;
      const now = new Date();
      chats[id].push({ from: "me", text, time: now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0") });
      messagesPage(id, true);
    });
    if (go) show("messages");
  }

  function tasksPage() {
    const done = (t) => sent.some((x) => x.title === t.title);
    $("page-tasks").innerHTML = `<h2 class="title">Tapşırıqlar</h2><div class="lists">
      <div class="panel"><h3>Verilən tapşırıqlar</h3><ul>${tasks.map((t, i) =>
        `<li class="click" data-task="${i}"><div><strong>${t.title}</strong><small>${S[t.s].n}</small></div><time>${done(t) ? "Göndərildi ✓" : t.due}</time></li>`).join("")}</ul></div>
      <div class="panel"><h3>Sərbəst iş göndər</h3><div class="fgrid">
        <select id="tTask">${tasks.map((t, i) => `<option value="${i}" ${i == selTask ? "selected" : ""}>${t.title}</option>`).join("")}</select>
        <select id="tType"><option value="link">Link</option><option value="doc">Sənəd (docs, pdf)</option><option value="img">Şəkil (jpg, png)</option></select>
        <div id="tInput"></div>
        <button class="btn-sm" id="tSend">Göndər</button><p id="tMsg" class="muted"></p></div></div></div>
      <div class="panel" style="margin-top:16px"><h3>Göndərilənlər</h3><ul>${sent.length ? sent.map((x) =>
        `<li><div><strong>${x.title}</strong><small>${x.kind}: ${x.value}</small></div><time>Göndərildi ✓</time></li>`).join("") : `<li><small>Hələ heç nə göndərilməyib.</small></li>`}</ul></div>`;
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
      sent.push({ title: tasks[$("tTask").value].title, kind: $("tType").selectedOptions[0].text, value });
      tasksPage(); fillHome();
    });
  }

  function taskModal(i) {
    const t = tasks[i];
    openModal("Tapşırıq", `<h3>${t.title}</h3>
      <p class="muted" style="margin-top:8px">Fənn: ${S[t.s].n}</p>
      <p class="muted">Müəllim: ${T[S[t.s].t].name}</p>
      <p class="muted">Son tarix: ${t.due}</p>
      <p style="margin:14px 0">${t.desc}</p>
      <button class="btn-sm" data-sendtask="${i}">Bu tapşırığı göndər</button>`);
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
          try { localStorage.setItem("sh_photo", photo); } catch (err) {}
          applyPhoto(); profileModal();
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    });
    if ($("photoDel")) $("photoDel").addEventListener("click", () => {
      photo = "";
      try { localStorage.removeItem("sh_photo"); } catch (err) {}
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
    else if (d.teacher) teacherPage(d.teacher);
    else if (d.journal) openModal("Jurnal", journalHTML(d.journal, "lec"));
    else if (d.jtab) $("mbody").innerHTML = journalHTML(d.i, d.jtab);
    else if (d.msg) messagesPage(+d.msg);
    else if (d.chat) messagesPage(+d.chat);
    else if (d.task) taskModal(+d.task);
    else if (d.sendtask) {
      selTask = +d.sendtask; closeModal(); tasksPage();
      $("tTask").scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  // 2) Ana səhifəni dərhal göstəririk
  show("home");

  // 3) Sonra bölmələri doldururuq (mesajlar yalnız doldurulur, açılmır)
  subjectsPage(); schedulePage(); journalPage(); tasksPage(); lifePage(); messagesPage(0, false);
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
        const d = ctx.getImageData(0, 0, w, hh).data;

        // Fon şəffafdırsa alfa kanalına, düz rəngli fondursa künc rənginə görə ikonu tapırıq
        const opaqueBg = d[3] > 200;
        const br = d[0], bgc = d[1], bb = d[2];
        let x0 = w, y0 = hh, x1 = -1, y1 = -1;
        for (let y = 0; y < hh; y++) {
          for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4;
            const isIcon = opaqueBg
              ? Math.abs(d[i] - br) + Math.abs(d[i + 1] - bgc) + Math.abs(d[i + 2] - bb) > 60
              : d[i + 3] > 30;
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