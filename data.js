// ===== Bal qaydaları =====
// Davamiyyət 10, sərbəst iş 10, 2 kollekvium x 15 = 30  →  imtahana giriş maks. 50
const ATT_MAX = 10, FREE_MAX = 10, KOL_MAX = 15;
const WA0 = "https://chat.whatsapp.com/BURAYA";

// s = fənnin nömrəsi (SUBJ siyahısında), b = yekun bal, lec/sem/lab = davamiyyət
// e = iştirak edib, q = qayıb, - = keçilməyib, free = sərbəst iş, kol = [kollekvium 1, kollekvium 2]
const sub = (s, b, lec, sem, lab, free, kol) => ({ s, b, lec, sem, lab, free, kol });

const DEFAULT_DATA = {
  T: [
    { name: "İslamova Dinarə Şirin", email: "d.islamova@mdu.edu.az", phone: "+994 50 111 11 11" },
    { name: "Məmmədova Nərgiz", email: "n.memmedova@mdu.edu.az", phone: "+994 50 222 22 22" },
    { name: "Quliyev Elçin", email: "e.quliyev@mdu.edu.az", phone: "+994 50 333 33 33" },
    { name: "Həsənova Aysel", email: "a.hasanova@mdu.edu.az", phone: "+994 50 444 44 44" },
  ],
  // Fənn kataloqu: t = müəllimin nömrəsi (0-dan başlayır)
  SUBJ: [
    { n: "İnformasiyanın idarə edilməsi", t: 0, room: "309", wa: WA0 },
    { n: "İnsan–kompüter interfeysi", t: 0, room: "309", wa: WA0 },
    { n: "İnformasiya təhlükəsizliyi", t: 1, room: "306", wa: WA0 },
    { n: "Verilənlər bazası", t: 2, room: "210", wa: WA0 },
    { n: "Veb proqramlaşdırma", t: 3, room: "Lab 2", wa: WA0 },
    { n: "Alqoritmlər", t: 2, room: "305", wa: WA0 },
  ],
  dates: ["17.09.2026", "01.10.2026", "15.10.2026", "29.10.2026", "12.11.2026", "26.11.2026", "10.12.2026"],
  // [gün, saat, fənnin nömrəsi]
  SCH: [
    ["Bazar ertəsi", "09:00–10:20", 1], ["Bazar ertəsi", "10:30–11:50", 0],
    ["Çərşənbə axşamı", "09:00–10:20", 3], ["Çərşənbə", "11:00–12:20", 4],
    ["Cümə axşamı", "09:00–10:20", 5], ["Cümə", "10:30–11:50", 2],
  ],
  tasks: [
    { title: "Veb layihə: giriş səhifəsi", s: 4, due: "05.12.2026", desc: "HTML, CSS və JavaScript ilə giriş səhifəsi hazırlayın. Nəticəni GitHub linki ilə göndərin." },
    { title: "ER diaqram hazırla", s: 3, due: "08.12.2026", desc: "Tələbə məlumat bazası üçün ER diaqram çəkin. PDF və ya şəkil kimi göndərin." },
    { title: "Sərbəst iş: təhlükəsizlik hesabatı", s: 2, due: "10.12.2026", desc: "Seçdiyiniz bir təhlükəsizlik mövzusu üzrə 3 səhifəlik hesabat yazın (docs)." },
  ],
  news: [
    ["Arakəsmə imtahan tarixləri elan edildi.", "02.12.2026", "Dekanlıq"],
    ["Fakültədə layihələr sərgisi keçiriləcək.", "27.11.2026", "RİT Fakültəsi"],
    ["Yeni tapşırıq proqramı haqqında məlumat.", "20.11.2026", "Tədris şöbəsi"],
    ["Universitet kitabxanası yeni iş saatları ilə fəaliyyət göstərir.", "15.11.2026", "Kitabxana"],
  ],
  students: [
    {
      uid: "s1", name: "Vüsalə Əliyeva", email: "vusale.aliyeva@mdu.edu.az", pin: "1234",
      phone: "+994 50 000 00 00", address: "Mingəçevir şəhəri, Heydər Əliyev prospekti 12",
      faculty: "RİT Fakültəsi", group: "İT24.1", course: "2-ci kurs", id: "24012345", prevSem: 87,
      subs: [
        sub(0, 94, "eeeqee-", "eqeeee-", "eeeeee-", 9, [14, 13]),
        sub(1, 96, "eeeeee-", "eeeqee-", "eeqeee-", 10, [15, 14]),
        sub(2, 91, "eqeeee-", "eeeeee-", "eeeeee-", 8, [13, 12]),
        sub(3, 98, "eeeeqe-", "eeeeee-", "eeeeee-", 10, [15, 15]),
        sub(4, 90, "eeeeee-", "eeqeee-", "eeeeqe-", 9, [13, 13]),
        sub(5, 94, "eeeeee-", "eeeeee-", "eeeeee-", 10, [14, 14]),
      ],
    },
    {
      uid: "s2", name: "Elnur Hüseynov", email: "elnur.huseynov@mdu.edu.az", pin: "1234",
      phone: "+994 55 000 00 01", address: "Mingəçevir şəhəri, Nizami küçəsi 5",
      faculty: "RİT Fakültəsi", group: "İT24.1", course: "2-ci kurs", id: "24012346", prevSem: 82,
      subs: [
        sub(0, 85, "eqeqee-", "eeeeee-", "eeeqee-", 7, [11, 10]),
        sub(2, 80, "eeeeee-", "eqeeee-", "eeeeee-", 8, [10, 12]),
        sub(3, 88, "eeeeee-", "eeeeee-", "eeqeee-", 9, [12, 13]),
        sub(4, 83, "eqeeee-", "eeeeqe-", "eeeeee-", 8, [11, 11]),
      ],
    },
  ],
};

const clone = (o) => JSON.parse(JSON.stringify(o));
const fmt = (x) => Math.round(x * 10) / 10;

function loadData() {
  try {
    const s = localStorage.getItem("sh_data2");
    if (s) return Object.assign(clone(DEFAULT_DATA), JSON.parse(s));
  } catch (e) {}
  return clone(DEFAULT_DATA);
}
function saveData(d) { try { localStorage.setItem("sh_data2", JSON.stringify(d)); } catch (e) {} }

// Tələbələrin göndərdiyi tapşırıqlar (ayrıca saxlanır ki, admin dəyişiklikləri ilə toqquşmasın)
function loadSubm() { try { return JSON.parse(localStorage.getItem("sh_subm") || "[]"); } catch (e) { return []; } }
function saveSubm(l) { try { localStorage.setItem("sh_subm", JSON.stringify(l)); } catch (e) {} }

// ===== Bal hesablamaları =====
// Davamiyyət balı = 10 x (gəldiyi dərslər / keçirilmiş dərslər)
function attScore(s) {
  let held = 0, came = 0;
  for (const c of s.lec + s.sem + s.lab) { if (c != "-") { held++; if (c == "e") came++; } }
  return held ? fmt((ATT_MAX * came) / held) : ATT_MAX;
}
const kolSum = (s) => fmt((s.kol[0] || 0) + (s.kol[1] || 0));
const entryScore = (s) => fmt(attScore(s) + (s.free || 0) + kolSum(s));