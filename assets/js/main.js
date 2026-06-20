/* ===== الكبيسي للعود والهدايا — main.js ===== */
(function () {
  "use strict";

  var WA_NUMBER = "966551592080";

  /* ---- Preloader (always resolves; never hides content on error) ---- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("is-done");
    setTimeout(function () { preloader.style.display = "none"; }, 520);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200); // safety fallback

  /* ---- Header scroll state ---- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 20);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu (full-screen overlay) ---- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  var menuClose = document.getElementById("menuClose");

  function openMenu() {
    if (!menu) return;
    menu.hidden = false;
    // force reflow so the opacity transition runs from the hidden state,
    // then add the class synchronously (no rAF dependency)
    void menu.offsetWidth;
    menu.classList.add("is-open");
    if (burger) burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("is-open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(function () { menu.hidden = true; }, 280);
  }
  if (burger) burger.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (menu) {
    menu.querySelectorAll(".mobile-menu__nav a, .mobile-menu__cta").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (menu && menu.classList.contains("is-open")) closeMenu();
      if (lightbox && lightbox.classList.contains("is-open")) closeLightbox();
    }
  });

  /* ---- Scroll reveal (IntersectionObserver + fallback) ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  function showAll() { revealEls.forEach(function (el) { el.classList.add("is-visible"); }); }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          var el = entry.target;
          setTimeout(function () { el.classList.add("is-visible"); }, (i % 6) * 40);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    // safety: ensure nothing stays hidden
    setTimeout(showAll, 2600);
  } else {
    showAll();
  }

  /* ---- Lightbox ---- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxClose = document.getElementById("lightboxClose");

  function openLightbox(src, alt) {
    if (!lightbox) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(function () { lightbox.hidden = true; lightboxImg.src = ""; }, 240);
  }
  document.querySelectorAll(".gallery__item").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var full = btn.getAttribute("data-full");
      var img = btn.querySelector("img");
      openLightbox(full, img ? img.alt : "");
    });
  });
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });

  /* ---- Toast ---- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-show");
      setTimeout(function () { toast.hidden = true; }, 320);
    }, 4200);
  }

  /* ---- Order form → WhatsApp + localStorage + toast ---- */
  var form = document.getElementById("orderForm");
  function setError(id, show) {
    var err = document.getElementById("err-" + id);
    var input = document.getElementById(id);
    if (err) err.hidden = !show;
    if (input) input.setAttribute("aria-invalid", show ? "true" : "false");
  }
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("name").value.trim();
      var phone = document.getElementById("phone").value.trim();
      var product = document.getElementById("product").value;
      var notes = document.getElementById("notes").value.trim();

      var ok = true;
      if (!name) { setError("name", true); ok = false; } else setError("name", false);
      var phoneOk = /^0?5\d{8}$|^\+?9665\d{8}$/.test(phone.replace(/[\s-]/g, ""));
      if (!phoneOk) { setError("phone", true); ok = false; } else setError("phone", false);
      if (!product) { setError("product", true); ok = false; } else setError("product", false);
      if (!ok) return;

      // Demo persistence (no backend)
      try {
        var orders = JSON.parse(localStorage.getItem("alkabisi_orders") || "[]");
        orders.push({ name: name, phone: phone, product: product, notes: notes, at: new Date().toISOString() });
        localStorage.setItem("alkabisi_orders", JSON.stringify(orders));
      } catch (err) { /* storage may be unavailable */ }

      var msg =
        "السلام عليكم، طلب جديد من موقع الكبيسي للعود والهدايا%0A" +
        "الاسم: " + encodeURIComponent(name) + "%0A" +
        "الجوال: " + encodeURIComponent(phone) + "%0A" +
        "نوع الطلب: " + encodeURIComponent(product) +
        (notes ? "%0Aملاحظات: " + encodeURIComponent(notes) : "");

      showToast("تم تجهيز طلبك، يفتح واتساب الآن لإكمال التفاصيل.");
      var url = "https://wa.me/" + WA_NUMBER + "?text=" + msg;
      setTimeout(function () { window.open(url, "_blank", "noopener"); }, 500);
      form.reset();
    });
  }
})();
