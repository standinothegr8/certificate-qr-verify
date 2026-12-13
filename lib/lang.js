/* Language switch (English / Myanmar).
   Static text: two elements, one marked data-l="en" and one data-l="my"; CSS shows the one matching <html lang>.
   Text set from scripts: L("English", "မြန်မာ"). Pages may listen for the "langchange" event to redraw. */
(function () {
  var KEY = "certLang", root = document.documentElement, lang = "en", btn = null;
  try { lang = localStorage.getItem(KEY) || ((navigator.language || "").toLowerCase().indexOf("my") === 0 ? "my" : "en"); } catch (e) {}
  root.lang = lang === "my" ? "my" : "en";
  window.L = function (en, my) { return root.lang === "my" ? my : en; };
  window.setLang = function (l) {
    root.lang = l === "my" ? "my" : "en";
    try { localStorage.setItem(KEY, root.lang); } catch (e) {}
    if (btn) btn.textContent = root.lang === "my" ? "English" : "မြန်မာ";
    document.dispatchEvent(new Event("langchange"));
  };
  document.addEventListener("DOMContentLoaded", function () {
    var slot = document.querySelector("[data-langslot]") || document.querySelector("header");
    if (!slot) return;
    btn = document.createElement("button");
    btn.type = "button"; btn.className = "navlink langbtn";
    btn.textContent = root.lang === "my" ? "English" : "မြန်မာ";
    btn.setAttribute("aria-label", "Change language / ဘာသာစကား ပြောင်းရန်");
    btn.addEventListener("click", function () { window.setLang(root.lang === "my" ? "en" : "my"); });
    slot.appendChild(btn);
  });
})();
