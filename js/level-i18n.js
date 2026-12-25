(() => {
  const STORAGE_LANG = "level_lang";
  const STORAGE_REF = "level_ref";
  const DOMINIS_INTERNS = ["level.immo", "www.level.immo", "app.level-i.com"];
  const RTL_CODES = new Set(["ar", "ur"]);
  const CODIS_VALID = new Set([
    "es","ca","eu","gl","ca-VA","ca-IB","oc","an",
    "de","bn","zh-CN","cs","da","ar","tl","fr","hi","it","ja","nl","ur","gn","pl","pt","en","ro","ru","uk","la"
  ]);

  function normalitzarLang(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (CODIS_VALID.has(s)) return s;
    const low = s.toLowerCase();
    if (low === "zh" || low === "zh-cn" || low === "cn") return "zh-CN";
    if (low === "ca-va" || low === "va") return "ca-VA";
    if (low === "ca-ib" || low === "ib" || low === "mallorqui") return "ca-IB";
    return [...CODIS_VALID].find(c => c.toLowerCase() === low) || null;
  }

  function llegirEstat() {
    const params = new URLSearchParams(location.search);
    const ref = (params.get("ref") || params.get("colab") || sessionStorage.getItem(STORAGE_REF) || localStorage.getItem(STORAGE_REF) || "").trim();
    const lang = normalitzarLang(params.get("lang"))
      || normalitzarLang(sessionStorage.getItem(STORAGE_LANG))
      || normalitzarLang(localStorage.getItem(STORAGE_LANG))
      || "es";

    try {
      sessionStorage.setItem(STORAGE_LANG, lang);
      localStorage.setItem(STORAGE_LANG, lang);
      if (ref) {
        sessionStorage.setItem(STORAGE_REF, ref);
        localStorage.setItem(STORAGE_REF, ref);
      }
    } catch (_) {}

    return { lang, ref };
  }

  function aplicarAEnllacos(lang, ref) {
    document.querySelectorAll("a[href]").forEach(a => {
      try {
        const u = new URL(a.href, location.origin);
        if (!DOMINIS_INTERNS.includes(u.hostname)) return;
        u.searchParams.set("lang", lang);
        if (ref) u.searchParams.set("ref", ref);
        if (u.pathname.includes("colaborador") && ref) u.searchParams.set("colab", ref);
        a.href = u.toString();
      } catch (_) {}
    });
  }

  function initLevelI18n() {
    const { lang, ref } = llegirEstat();
    document.documentElement.lang = lang;
    document.documentElement.dir = "ltr";

    document.querySelectorAll("[data-i18n-text]").forEach(el => {
      el.dir = RTL_CODES.has(lang) ? "rtl" : "ltr";
      el.style.unicodeBidi = "isolate";
    });

    aplicarAEnllacos(lang, ref);
    window.LevelI18n = { lang, ref };
  }

  document.addEventListener("DOMContentLoaded", initLevelI18n);
})();