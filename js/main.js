/* =========================================================
   THAINE NAILS — Interações e animações
   1 Configuração · 2 Utilidades · 3 Menu · 4 Navegação ativa
   5 Galeria (filtro) · 6 Formulário → WhatsApp · 7 Animações GSAP · 10 Modo escuro
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 1. CONFIGURAÇÃO (vem do <body data-...>) ---------- */
  var body = document.body;
  var WHATSAPP = (body.dataset.whatsapp || "").replace(/\D/g, "");
  var INSTAGRAM = (body.dataset.instagram || "").replace("@", "");
  var WA_PLACEHOLDER = /^5500000000000$|^$/.test(WHATSAPP);

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function waLink(text) {
    return "https://wa.me/" + WHATSAPP + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  /* ---------- 2. UTILIDADES ---------- */
  var year = $("#ano");
  if (year) year.textContent = new Date().getFullYear();

  // Botões/links de WhatsApp e Instagram
  var greeting = "Olá, Thaine! Vi o seu site e gostaria de agendar um horário.";
  $$(".js-wa").forEach(function (a) {
    a.href = waLink(greeting);
    a.target = "_blank";
    a.rel = "noopener";
  });
  $$(".js-ig").forEach(function (a) {
    a.href = "https://instagram.com/" + INSTAGRAM;
    a.target = "_blank";
    a.rel = "noopener";
  });
  if (WA_PLACEHOLDER) {
    console.warn("[Thaine Nails] Troque o número em <body data-whatsapp=\"...\"> no index.html.");
  }

  // Header com sombra ao rolar
  var header = $(".site-header");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle("is-scrolled", y > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 3. MENU MOBILE ---------- */
  var toggle = $(".nav-toggle");
  var nav = $("#menu");

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
  }
  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 861px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

  /* ---------- 4. LINK ATIVO NO MENU (IntersectionObserver) ---------- */
  var links = $$(".nav-list a");
  var map = {};
  links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var linkOf = new Map(); // elemento observado -> link do menu
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var link = linkOf.get(en.target);
        if (en.isIntersecting && link) {
          links.forEach(function (l) { l.classList.remove("is-active"); l.removeAttribute("aria-current"); });
          link.classList.add("is-active");
          link.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      // "Home" (#topo) é o cabeçalho fixo, que nunca passa pelo meio da tela: quem representa o Home é o hero
      var s = id === "topo" ? document.querySelector(".hero") : document.getElementById(id);
      if (s) { linkOf.set(s, map[id]); io.observe(s); }
    });
  }

  /* ---------- 5. GALERIA: FILTRO ---------- */
  var filters = $$(".filter");
  var cards = $$(".style-card");

  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.dataset.filter;
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      cards.forEach(function (c) {
        var show = f === "todos" || c.dataset.cat === f;
        c.hidden = !show;
        if (show && window.gsap && !reduceMotion()) {
          window.gsap.fromTo(c, { opacity: 0 }, { opacity: 1, duration: .4, ease: "power1.out", clearProps: "opacity,transform" });
        }
      });
    });
  });

  /* ---------- 6. FORMULÁRIO → WHATSAPP ---------- */
  var form = $("#form-agendamento");
  var status = $("#form-status");
  var dateInput = $("#data");
  var datePicker = $("#data-picker");
  var dateBtn = $(".date-btn");

  // não permite datas passadas (no calendário)
  var t = new Date();
  datePicker.min = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0");

  // Data digitável: máscara dd/mm/aaaa + validação
  function parseDate(str) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(str);
    if (!m) return null;
    var d = +m[1], mo = +m[2], y = +m[3];
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return dt;
  }
  dateInput.addEventListener("input", function () {
    var v = dateInput.value.replace(/\D/g, "").slice(0, 8);
    if (v.length > 4) v = v.slice(0, 2) + "/" + v.slice(2, 4) + "/" + v.slice(4);
    else if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
    dateInput.value = v;
    setError(dateInput, "");
    var dt = parseDate(v);
    datePicker.value = dt ? v.split("/").reverse().join("-") : "";
  });
  dateBtn.addEventListener("click", function () {
    try {
      if (datePicker.showPicker) { datePicker.showPicker(); } else { datePicker.focus(); datePicker.click(); }
    } catch (err) { datePicker.focus(); }
  });
  datePicker.addEventListener("change", function () {
    if (!datePicker.value) return;
    var p = datePicker.value.split("-");
    dateInput.value = p[2] + "/" + p[1] + "/" + p[0];
    setError(dateInput, "");
  });

  function setError(field, msg) {
    var wrap = field.closest(".field");
    var out = $("#erro-" + field.name);
    wrap.classList.toggle("has-error", !!msg);
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (out) out.textContent = msg || "";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = form.nome, servico = form.servico;
    var ok = true;

    if (nome.value.trim().length < 2) { setError(nome, "Informe seu nome."); ok = false; } else setError(nome, "");
    if (!servico.value) { setError(servico, "Escolha um serviço."); ok = false; } else setError(servico, "");
    var dataTxt = form.data.value.trim();
    if (dataTxt) {
      var dt = parseDate(dataTxt);
      var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
      if (!dt) { setError(form.data, "Informe uma data válida (dd/mm/aaaa)."); ok = false; }
      else if (dt < hoje) { setError(form.data, "Escolha uma data a partir de hoje."); ok = false; }
      else setError(form.data, "");
    } else setError(form.data, "");
    if (!ok) { (nome.value.trim().length < 2 ? nome : (!servico.value ? servico : form.data)).focus(); return; }

    var msg = "Olá, Thaine! Me chamo " + nome.value.trim() + " e gostaria de agendar: " + servico.value + ".";
    if (dataTxt) {
      msg += " Dia de preferência: " + dataTxt + ".";
    }
    if (form.obs.value.trim()) msg += " Observações: " + form.obs.value.trim();

    status.classList.toggle("is-warning", WA_PLACEHOLDER);
    status.textContent = WA_PLACEHOLDER
      ? "Atenção: o número de WhatsApp ainda não foi configurado no index.html."
      : "Abrindo o WhatsApp…";
    window.open(waLink(msg), "_blank", "noopener");
  });
  [form.nome, form.servico].forEach(function (f) {
    f.addEventListener("input", function () { setError(f, ""); });
  });

  // Observações: o link do WhatsApp só leva texto, então imagem colada não pode ser anexada aqui.
  // Em vez de "não acontecer nada", avisamos a pessoa como enviar a foto.
  var obs = $("#obs");
  var obsHint = $("#dica-obs");
  obs.addEventListener("paste", function (e) {
    var cd = e.clipboardData;
    if (!cd) return;
    var hasImage = false;
    var items = cd.items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === "file" && /^image\//.test(items[i].type)) { hasImage = true; break; }
    }
    if (!hasImage) return;
    if (!cd.getData("text")) e.preventDefault();
    obsHint.textContent = "Não é possível anexar imagens aqui. Depois que o WhatsApp abrir, é só enviar a foto de referência na conversa com a Thaine.";
    obsHint.hidden = false;
  });
  obs.addEventListener("input", function () { obsHint.hidden = true; });

  /* ---------- 7. ANIMAÇÕES GSAP ---------- */
  function reduceMotion() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  function initGsap() {
    var gsap = window.gsap;
    if (!gsap || !window.ScrollTrigger) return; // sem GSAP: o site segue funcionando normalmente
    gsap.registerPlugin(window.ScrollTrigger);

    var mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", function () {

      // Hero: entrada em sequência
      var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from("[data-hero]", { y: 40, opacity: 0, duration: .9, stagger: .12 })
        .from(".hero-card", { scale: .6, opacity: 0, rotate: -12, duration: 1.1, ease: "back.out(1.4)" }, 0.1)
        .from(".hero-art > svg", { y: 60, opacity: 0, duration: 1 }, 0.3)
        .from(".hn", { y: -26, opacity: 0, scale: .6, transformOrigin: "50% 100%", duration: .6, stagger: .09, ease: "back.out(2)" }, 0.9)
        .from(".sparkle", { scale: 0, opacity: 0, duration: .6, stagger: .12, ease: "back.out(3)" }, 1.1);

      // Mão flutua suavemente
      gsap.to(".hero-art > svg", { y: -12, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1 });
      gsap.to(".hero-card", { rotate: 6, duration: 7, ease: "sine.inOut", yoyo: true, repeat: -1 });

      // Parallax suave dos blobs
      gsap.to(".blob-1", { yPercent: 35, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".blob-2", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      // Revelar elementos ao rolar
      gsap.utils.toArray("[data-reveal]").forEach(function (el) {
        gsap.from(el, {
          y: 50, opacity: 0, duration: .9, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });

      // Entrada animada sem briga com o CSS: cards e unhas têm "transition: transform" no CSS, e isso
      // conflitava com o GSAP (cards ficavam parados no meio da animação, desalinhados).
      // Durante a animação a transição do CSS é desligada e, ao terminar, o CSS volta a mandar (hover etc.).
      function enter(targets, vars) {
        var els = gsap.utils.toArray(targets);
        els.forEach(function (el) { el.style.transition = "none"; });
        vars.clearProps = "opacity,transform";
        vars.onComplete = function () { els.forEach(function (el) { el.style.transition = ""; }); };
        return gsap.from(els, vars);
      }

      // Grupos com stagger (cards, passos, FAQ)
      gsap.utils.toArray("[data-stagger]").forEach(function (group) {
        enter(group.children, {
          y: 60, opacity: 0, duration: .8, stagger: .12, ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 85%", once: true }
        });
      });

      // Galeria: cards entram com stagger (só fade: sem deslocar/escalar os cards, eles nunca saem do lugar
      // nem passam por cima da legenda; clearProps devolve o controle de transform ao CSS, ex.: hover)
      enter(".gallery .style-card", {
        opacity: 0, duration: .6, stagger: .08, ease: "power1.out",
        scrollTrigger: { trigger: ".gallery", start: "top 85%", once: true }
      });

      // Unhas da galeria "pulam" ao entrar
      enter(".gallery .nail", {
        y: 24, opacity: 0, duration: .6, stagger: .02, ease: "back.out(2)",
        scrollTrigger: { trigger: ".gallery", start: "top 80%", once: true }
      });

      // Vidro de esmalte balança
      gsap.fromTo(".bottle", { rotate: -6 }, {
        rotate: 6, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1,
        scrollTrigger: { trigger: ".about", toggleActions: "play pause resume pause" }
      });

      // Passos: números "estouram"
      gsap.from(".step-num", {
        scale: 0, rotate: -90, duration: .7, stagger: .15, ease: "back.out(2)",
        scrollTrigger: { trigger: ".steps", start: "top 82%", once: true }
      });

    });

    // Recalcula posições quando as fontes/imagens terminam de carregar
    window.addEventListener("load", function () { window.ScrollTrigger.refresh(); });
  }

  /* ---------- 8. LOGO E "HOME" → INÍCIO DA PÁGINA ---------- */
  // O cabeçalho é fixo, então o link #topo sozinho não rola a página; aqui a rolagem é feita via JS.
  $$(".site-header .brand, .nav-list a[href=\"#topo\"]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
    });
  });

  /* ---------- 9. FAQ: ANIMAÇÃO DE ABRIR/FECHAR ---------- */
  $$(".faq details").forEach(function (d) {
    var summary = d.querySelector("summary");
    var answer = d.querySelector("p");
    var anim = null;
    var ease = "cubic-bezier(.22, 1, .36, 1)";

    summary.addEventListener("click", function (e) {
      if (reduceMotion() || !d.animate) return; // sem animação: comportamento nativo
      e.preventDefault();
      if (anim) { anim.cancel(); anim = null; }

      var borders = d.offsetHeight - d.clientHeight;
      var closedH = summary.offsetHeight + borders;
      var opening = !d.open;
      var startH = d.offsetHeight;
      var endH;

      d.style.overflow = "hidden";
      if (opening) {
        d.open = true;
        endH = d.offsetHeight;
        if (answer) answer.animate(
          [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 450, easing: ease, delay: 80, fill: "backwards" }
        );
      } else {
        d.setAttribute("data-closing", "");
        endH = closedH;
        if (answer) answer.animate(
          [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }],
          { duration: 250, easing: "ease-in", fill: "forwards" }
        );
      }

      anim = d.animate(
        [{ height: startH + "px" }, { height: endH + "px" }],
        { duration: opening ? 450 : 350, easing: ease }
      );
      anim.onfinish = function () {
        if (!opening) d.open = false;
        d.removeAttribute("data-closing");
        d.style.overflow = "";
        if (answer) answer.getAnimations().forEach(function (an) { an.cancel(); });
        anim = null;
      };
      anim.oncancel = function () { d.removeAttribute("data-closing"); d.style.overflow = ""; };
    });
  });

  /* ---------- 10. MODO ESCURO ---------- */
  var themeBtn = $(".theme-toggle");
  var themeMeta = $('meta[name="theme-color"]');
  var root = document.documentElement;

  function applyTheme(dark) {
    if (dark) { root.setAttribute("data-theme", "dark"); } else { root.removeAttribute("data-theme"); }
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Ativar modo claro" : "Ativar modo escuro");
      themeBtn.setAttribute("title", dark ? "Modo claro" : "Modo escuro");
    }
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#1a0f17" : "#8e2f5a");
  }
  applyTheme(root.getAttribute("data-theme") === "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") !== "dark";
      root.classList.add("theme-transition"); // transição suave só durante a troca
      applyTheme(dark);
      try { localStorage.setItem("thaine-theme", dark ? "dark" : "light"); } catch (e) {}
      window.setTimeout(function () { root.classList.remove("theme-transition"); }, 450);
    });
  }

  // Os scripts do GSAP são "defer"; este arquivo também, então já estão disponíveis aqui.
  initGsap();
})();
