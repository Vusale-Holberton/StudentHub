// Admin parolu. DİQQƏT: bu yalnız yüngül qapıdır, kodu açan görə bilər. Real qorunma üçün backend lazımdır.
const ADMIN_PASS = "admin123";
if (sessionStorage.getItem("sh_admin") !== "1") {
  if (prompt("Admin parolu:") !== ADMIN_PASS) { location.href = "index.html"; throw new Error("Giriş yoxdur"); }
  sessionStorage.setItem("sh_admin", "1");
}

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const clamp = (v, a, b) => Math.min(b, Math.max(a, isNaN(v) ? 0 : v));
let D = loadData(), tab = "students", cur = 0, attSub = 0;
const st = () => D.students[cur];

const DAYS = ["Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"];
const TABS = [["students", "Tələbələr"], ["attendance", "Davamiyyət"], ["subjects", "Fənlər"], ["teachers", "Müəllimlər"],
  ["schedule", "Dərs cədvəli"], ["tasks", "Tapşırıqlar"], ["subm", "Göndərilənlər"], ["news", "Elanlar"]];
const STU = [["name", "Ad, soyad"], ["email", "E-poçt (girişdə istifadə olunur)"], ["pin", "PIN kod (girişdə istifadə olunur)"],
  ["phone", "Telefon"], ["address", "Yaşayış ünvanı"], ["faculty", "Fakültə"], ["group", "Qrup"], ["course", "Kurs"], ["id", "Tələbə nömrəsi"]];

const LISTS = {
  teachers: { title: "Müəllimlər", key: "T", cols: [["name", "Ad, soyad"], ["email", "E-poçt"], ["phone", "Telefon"]],
    blank: () => ({ name: "Yeni müəllim", email: "", phone: "" }) },
  subjects: { title: "Fənlər (kataloq)", key: "SUBJ", cols: [["n", "Fənn adı"], ["t", "Müəllim", "teacher"], ["room", "Otaq"], ["wa", "WhatsApp linki"]],
    blank: () => ({ n: "Yeni fənn", t: 0, room: "", wa: "" }) },
  schedule: { title: "Dərs cədvəli", key: "SCH", cols: [[0, "Gün", "day"], [1, "Saat"], [2, "Fənn", "subject"]],
    blank: () => ["Bazar ertəsi", "09:00–10:20", 0] },
  tasks: { title: "Tapşırıqlar", key: "tasks", cols: [["title", "Başlıq"], ["s", "Fənn", "subject"], ["due", "Son tarix"], ["desc", "İzah"]],
    blank: () => ({ title: "Yeni tapşırıq", s: 0, due: "", desc: "" }) },
  news: { title: "Elanlar", key: "news", cols: [[0, "Elan"], [1, "Tarix"], [2, "Mənbə"]],
    blank: () => ["Yeni elan", "", ""] },
};

const save = () => {
  saveData(D);
  const el = $("saved"); el.style.opacity = 1;
  clearTimeout(save.t); save.t = setTimeout(() => (el.style.opacity = 0), 1200);
};
const opts = (arr, label, v) => arr.map((x, j) => `<option value="${j}" ${j == v ? "selected" : ""}>${esc(label(x))}</option>`).join("");
const stSelect = () => `<select id="stSel">${opts(D.students, (y) => y.name, cur)}</select>`;

// ---------- Ümumi siyahılar (müəllim, fənn, cədvəl, tapşırıq, elan) ----------
function cell(v, t, id, i, k) {
  const a = `data-f="${id}:${i}:${k}" data-t="${t || ""}"`;
  if (t === "teacher") return `<select ${a}>${opts(D.T, (x) => x.name, v)}</select>`;
  if (t === "subject") return `<select ${a}>${opts(D.SUBJ, (x) => x.n, v)}</select>`;
  if (t === "day") return `<select ${a}>${DAYS.map((d) => `<option ${d == v ? "selected" : ""}>${d}</option>`).join("")}</select>`;
  return `<input ${a} type="text" value="${esc(v)}">`;
}

function renderList(id) {
  const L = LISTS[id], rows = D[L.key];
  let h = `<h2>${L.title}</h2><table><tr>${L.cols.map((c) => `<th>${c[1]}</th>`).join("")}<th></th></tr>`;
  rows.forEach((r, i) => {
    h += "<tr>" + L.cols.map(([k, , t]) => `<td>${cell(r[k], t, id, i, k)}</td>`).join("") +
      `<td><button class="del" data-del="${id}:${i}">Sil</button></td></tr>`;
  });
  return h + `</table><button class="add" data-add="${id}">+ Əlavə et</button>`;
}

// ---------- Tələbələr: məlumat, fənlər və ballar ----------
function renderStudents() {
  const s = st();
  const freeSubs = D.SUBJ.map((x, i) => i).filter((i) => !s.subs.some((x) => x.s == i));
  let h = `<h2>Tələbələr</h2><div class="toolbar">${stSelect()}
    <button class="add" data-newst="1">+ Yeni tələbə</button><button class="del" data-delst="1">Tələbəni sil</button></div>`;

  h += `<h3>Məlumatlar</h3><div class="form">` +
    STU.map(([k, l]) => `<label>${l}<input data-me="${k}" value="${esc(s[k])}"></label>`).join("") +
    `<label>Keçən semestrin balı<input type="number" data-me="prevSem" value="${esc(s.prevSem)}"></label></div>`;

  h += `<h3>Fənlər və ballar</h3>
    <p class="hint">Davamiyyət balı "Davamiyyət" bölməsindəki qeydlərdən avtomatik hesablanır (keçirilmiş dərslərin neçəsinə gəlib).
    İmtahana giriş balı = davamiyyət (maks. ${ATT_MAX}) + sərbəst iş (maks. ${FREE_MAX}) + 2 kollekvium (hər biri maks. ${KOL_MAX}) = maks. 50.</p>
    <table><tr><th>Fənn</th><th>Yekun bal</th><th>Sərbəst iş /${FREE_MAX}</th><th>Kollekvium 1 /${KOL_MAX}</th><th>Kollekvium 2 /${KOL_MAX}</th>
    <th>Davamiyyət balı</th><th>Giriş balı /50</th><th></th></tr>` +
    s.subs.map((x, i) => `<tr>
      <td><select data-sub="${i}:s">${opts(D.SUBJ, (y) => y.n, x.s)}</select></td>
      <td><input class="num" type="number" data-sub="${i}:b" value="${x.b}"></td>
      <td><input class="num" type="number" step="0.5" data-sub="${i}:free" value="${x.free}"></td>
      <td><input class="num" type="number" step="0.5" data-sub="${i}:k0" value="${x.kol[0]}"></td>
      <td><input class="num" type="number" step="0.5" data-sub="${i}:k1" value="${x.kol[1]}"></td>
      <td>${attScore(x)}</td><td><b>${entryScore(x)}</b></td>
      <td><button class="del" data-delsub="${i}">Çıxar</button></td></tr>`).join("") + `</table>`;

  h += freeSubs.length
    ? `<div class="toolbar"><select id="addSub">${freeSubs.map((i) => `<option value="${i}">${esc(D.SUBJ[i].n)}</option>`).join("")}</select>
       <button class="add" data-addsub="1">+ Fənn əlavə et</button></div>`
    : `<p class="hint">Bütün fənlər əlavə olunub. Yeni fənn üçün "Fənlər" bölməsinə keçin.</p>`;
  return h;
}

// ---------- Davamiyyət ----------
function renderAtt() {
  const s = st();
  let h = `<h2>Davamiyyət</h2><div class="toolbar">${stSelect()}`;
  if (!s.subs.length) return h + `</div><p class="hint">Bu tələbənin fənni yoxdur. "Tələbələr" bölməsində fənn əlavə edin.</p>`;
  if (attSub >= s.subs.length) attSub = 0;
  const x = s.subs[attSub];
  h += `<select id="attSel">${s.subs.map((y, j) => `<option value="${j}" ${j == attSub ? "selected" : ""}>${esc((D.SUBJ[y.s] || {}).n)}</option>`).join("")}</select></div>`;
  const part = (k, l) => `<h3>${l}</h3><div class="dates">${[...x[k]].map((c, j) =>
    `<button class="dt ${c == "-" ? "n" : c}" data-att="${k}:${j}">${esc(D.dates[j] || "")}<br>${c == "e" ? "i/e" : c == "q" ? "Q/B" : "–"}</button>`).join("")}</div>`;
  return h + `<p class="hint">Xanaya basın: yaşıl = iştirak edib, qırmızı = qayıb, boz = keçilməyib.
    Bu fənn üzrə davamiyyət balı: <b>${attScore(x)}</b> / ${ATT_MAX}</p>
    ${part("lec", "Mühazirə")}${part("sem", "Seminar")}${part("lab", "Laboratoriya")}
    <h3>Dərs tarixləri (bütün tələbələr üçün ortaqdır)</h3>
    <div class="drow">${D.dates.map((d, j) => `<input data-date="${j}" value="${esc(d)}">`).join("")}</div>`;
}

// ---------- Göndərilən tapşırıqlar ----------
function renderSubm() {
  const L = loadSubm();
  const nm = (uid) => (D.students.find((s) => s.uid == uid) || { name: "(silinib)" }).name;
  if (!L.length) return `<h2>Göndərilən tapşırıqlar</h2><p class="hint">Hələ heç nə göndərilməyib.</p>`;
  return `<h2>Göndərilən tapşırıqlar</h2><table><tr><th>Tələbə</th><th>Tapşırıq</th><th>Növ</th><th>Link / fayl</th><th>Tarix</th><th></th></tr>` +
    L.map((x, i) => `<tr><td>${esc(nm(x.st))}</td><td>${esc(x.title)}</td><td>${esc(x.kind)}</td>
      <td>${/^https?:/.test(x.value) ? `<a href="${esc(x.value)}" target="_blank">${esc(x.value)}</a>` : esc(x.value)}</td>
      <td>${esc(x.date)}</td><td><button class="del" data-delsubm="${i}">Sil</button></td></tr>`).join("") +
    `</table><p class="hint">Bal vermək üçün "Tələbələr" bölməsində tələbənin sərbəst iş balını yazın.</p>`;
}

function render() {
  $("nav").innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" class="${k == tab ? "on" : ""}">${l}</button>`).join("");
  const fn = { students: renderStudents, attendance: renderAtt, subm: renderSubm }[tab];
  $("main").innerHTML = fn ? fn() : renderList(tab);
}

// ---------- Əlavə et / sil ----------
function add(id) {
  if (id == "subjects" && !D.T.length) return alert("Əvvəl müəllim əlavə edin.");
  if ((id == "schedule" || id == "tasks") && !D.SUBJ.length) return alert("Əvvəl fənn əlavə edin.");
  D[LISTS[id].key].push(LISTS[id].blank());
  save(); render();
}

function del(id, i) {
  if (!confirm("Silinsin?")) return;
  if (id == "teachers") {
    if (D.SUBJ.some((s) => s.t == i)) return alert("Bu müəllimin fənləri var. Əvvəl fənni silin və ya başqa müəllimə verin.");
    D.SUBJ.forEach((s) => { if (s.t > i) s.t--; });
    D.T.splice(i, 1);
  } else if (id == "subjects") {
    D.students.forEach((s) => { s.subs = s.subs.filter((x) => x.s != i); s.subs.forEach((x) => { if (x.s > i) x.s--; }); });
    D.SCH = D.SCH.filter((r) => r[2] != i); D.SCH.forEach((r) => { if (r[2] > i) r[2]--; });
    D.tasks = D.tasks.filter((t) => t.s != i); D.tasks.forEach((t) => { if (t.s > i) t.s--; });
    D.SUBJ.splice(i, 1);
  } else D[LISTS[id].key].splice(i, 1);
  save(); render();
}

// ---------- Dəyişikliklər ----------
document.addEventListener("change", (e) => {
  const el = e.target, d = el.dataset;
  if (el.id == "stSel") { cur = +el.value; attSub = 0; return render(); }
  if (el.id == "attSel") { attSub = +el.value; return render(); }
  if (d.date !== undefined) { D.dates[d.date] = el.value; return save(); }
  if (d.me) { st()[d.me] = d.me == "prevSem" ? +el.value : el.value; save(); if (d.me == "name") render(); return; }
  if (d.sub) {
    const [i, f] = d.sub.split(":"), x = st().subs[i], v = +el.value;
    if (f == "s") {
      if (st().subs.some((y, j) => j != i && y.s == v)) { alert("Bu fənn artıq əlavə olunub."); return render(); }
      x.s = v;
    } else if (f == "b") x.b = clamp(v, 0, 100);
    else if (f == "free") x.free = clamp(v, 0, FREE_MAX);
    else if (f == "k0" || f == "k1") x.kol[f == "k0" ? 0 : 1] = clamp(v, 0, KOL_MAX);
    save(); return render();
  }
  if (!d.f) return;
  const [id, i, k] = d.f.split(":");
  D[LISTS[id].key][i][k] = ["teacher", "subject", "number"].includes(d.t) ? +el.value : el.value;
  save();
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; render(); }
  else if (d.add) add(d.add);
  else if (d.del) { const [id, i] = d.del.split(":"); del(id, +i); }
  else if (d.newst) {
    D.students.push({ uid: "s" + Date.now(), name: "Yeni tələbə", email: "", pin: "1234", phone: "", address: "",
      faculty: "RİT Fakültəsi", group: "", course: "", id: "", prevSem: 0, subs: [] });
    cur = D.students.length - 1; save(); render();
  } else if (d.delst) {
    if (D.students.length <= 1) return alert("Ən azı bir tələbə qalmalıdır.");
    if (!confirm("Tələbə silinsin?")) return;
    D.students.splice(cur, 1); cur = 0; attSub = 0; save(); render();
  } else if (d.addsub) {
    st().subs.push({ s: +$("addSub").value, b: 0, lec: "-------", sem: "-------", lab: "-------", free: 0, kol: [0, 0] });
    save(); render();
  } else if (d.delsub) {
    if (!confirm("Fənn tələbədən çıxarılsın?")) return;
    st().subs.splice(+d.delsub, 1); attSub = 0; save(); render();
  } else if (d.att) {
    const x = st().subs[attSub], [k, j] = d.att.split(":"), c = x[k][+j];
    const n = c == "e" ? "q" : c == "q" ? "-" : "e";
    x[k] = x[k].slice(0, +j) + n + x[k].slice(+j + 1);
    save(); render();
  } else if (d.delsubm) {
    const L = loadSubm(); L.splice(+d.delsubm, 1); saveSubm(L); render();
  } else if (b.id == "reset" && confirm("Bütün dəyişikliklər silinsin və nümunə məlumatlar qayıtsın?")) {
    localStorage.removeItem("sh_data2"); localStorage.removeItem("sh_subm"); D = loadData(); cur = 0; render();
  }
});

render();