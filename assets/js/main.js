/* ============================================================
   HV Limpezas — main.js  (vanilla, no dependencies)
   ============================================================ */
/* As visitas do site: a página e de onde se veio, sem cookies nem nada guardado no browser. Recarregar ou voltar atrás não é outra visita. */
try { if (!navigator.webdriver) navigator.sendBeacon('/visita', JSON.stringify({ c: location.pathname, o: /^(reload|back_forward)$/.test((performance.getEntriesByType('navigation')[0] || {}).type) ? location.hostname : document.referrer ? new URL(document.referrer).hostname : '' })); } catch (e) { /* contar nunca estraga a página */ }

(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header scroll state ---------- */
  var header = $('.header');
  var onScroll = function () {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 18);
    var tt = $('.to-top'); if (tt) tt.classList.toggle('show', window.scrollY > 620);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav (with focus management) ---------- */
  var toggle = $('.nav-toggle');
  var navEl = $('.nav');
  var mainEl = $('#main');
  var footerEl = $('.footer');
  var isMobileNav = function () { return toggle && getComputedStyle(toggle).display !== 'none'; };

  var openNav = function () {
    document.body.classList.add('nav-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Fechar menu');
    if (isMobileNav()) {
      if (mainEl) mainEl.setAttribute('inert', '');
      if (footerEl) footerEl.setAttribute('inert', '');
      var first = $('.nav__links a', navEl);
      if (first) setTimeout(function () { first.focus(); }, 60);
    }
  };
  var closeNav = function (restoreFocus) {
    if (!document.body.classList.contains('nav-open')) return;
    document.body.classList.remove('nav-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menu'); }
    if (mainEl) mainEl.removeAttribute('inert');
    if (footerEl) footerEl.removeAttribute('inert');
    if (restoreFocus && toggle) toggle.focus();
  };
  if (toggle) {
    toggle.addEventListener('click', function () {
      if (document.body.classList.contains('nav-open')) closeNav(true); else openNav();
    });
  }
  $$('.nav a[href]').forEach(function (a) { a.addEventListener('click', function () { closeNav(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeNav(true);
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Active nav link (scroll spy) ---------- */
  var navLinks = $$('.nav__links a[href^="#"]');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) {
            a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false');
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Gallery lightbox ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var items = $$('.gallery__item');
    var imgEl = $('.lightbox__img', lb);
    var countEl = $('.lightbox__count', lb);
    var idx = 0;
    var srcs = items.map(function (it) {
      var im = $('img', it);
      return { src: it.getAttribute('data-full') || im.getAttribute('src'), alt: im.getAttribute('alt') };
    });
    var render = function () {
      imgEl.setAttribute('src', srcs[idx].src);
      imgEl.setAttribute('alt', srcs[idx].alt);
      if (countEl) countEl.textContent = (idx + 1) + ' / ' + srcs.length;
    };
    var open = function (i) { idx = i; render(); if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', ''); };
    var move = function (d) { idx = (idx + d + srcs.length) % srcs.length; render(); };
    items.forEach(function (it, i) {
      it.addEventListener('click', function () { open(i); });
      it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    $('.lightbox__close', lb).addEventListener('click', function () { lb.close(); });
    $('.lightbox__next', lb).addEventListener('click', function () { move(1); });
    $('.lightbox__prev', lb).addEventListener('click', function () { move(-1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__stage')) lb.close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.open) return;
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    });
  }

  /* ---------- Cookie consent + Google Maps gate ---------- */
  var KEY = 'hv-cookie-consent';
  var store = {
    get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  };
  var bar = $('.cookiebar');
  var mapWrap = $('#map');

  var loadMap = function () {
    if (!mapWrap || mapWrap.classList.contains('is-active')) return;
    var src = mapWrap.getAttribute('data-map-src');
    if (!src) return;
    var f = document.createElement('iframe');
    f.setAttribute('src', src);
    f.setAttribute('title', 'Mapa da localização da HV Limpezas em Mozelos');
    f.setAttribute('loading', 'lazy');
    f.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
    f.setAttribute('allowfullscreen', '');
    mapWrap.insertBefore(f, mapWrap.firstChild);
    mapWrap.classList.add('is-active');
  };
  var unloadMap = function () {
    if (!mapWrap) return;
    var f = $('iframe', mapWrap);
    if (f) f.remove();
    mapWrap.classList.remove('is-active');
  };
  /* O aviso e o botão de subir saem de cena quando a última linha do rodapé (identificação da empresa e botão do
     Livro de Reclamações) chega até eles: nunca a tapam, e a página acaba no rodapé, sem espaço vazio por baixo. */
  var ultimaLinha = $('.footer__bottom');
  var fimDoRodape = function () {
    if (!ultimaLinha) return;
    var r = ultimaLinha.getBoundingClientRect(), alto = window.innerHeight;
    [bar, $('.to-top')].forEach(function (el) {
      if (!el || el.hidden) return;
      // e ficam fora até ao fim da página: por baixo dessa linha só há a faixa da R-Digital
      var q = el.getBoundingClientRect();
      el.classList.toggle('no-fim', r.top < alto && r.left < q.right && r.right > q.left);
    });
  };
  window.addEventListener('scroll', fimDoRodape, { passive: true });
  window.addEventListener('resize', fimDoRodape);
  if ('ResizeObserver' in window) new ResizeObserver(fimDoRodape).observe(document.body);
  var showBar = function () { if (bar) { bar.hidden = false; fimDoRodape(); requestAnimationFrame(function () { bar.classList.add('is-visible'); }); } };
  var hideBar = function () { if (bar) { bar.classList.remove('is-visible'); setTimeout(function () { bar.hidden = true; }, 460); } };

  var accept = function () { store.set('accepted'); loadMap(); hideBar(); };
  var reject = function () { store.set('rejected'); unloadMap(); hideBar(); };

  // init
  var consent = store.get();
  if (consent === 'accepted') { loadMap(); }
  else if (consent !== 'rejected') { setTimeout(showBar, 700); }

  $$('[data-cookie="accept"]').forEach(function (b) { b.addEventListener('click', accept); });
  $$('[data-cookie="reject"]').forEach(function (b) { b.addEventListener('click', reject); });
  $$('[data-cookie="settings"]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); showBar(); }); });

  /* ---------- To-top ---------- */
  var tt = $('.to-top');
  if (tt) tt.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: (matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth') });
  });

  /* ---------- Services "ver mais" (mobile) ---------- */
  var moreBtn = $('.services-more');
  var servicesGrid = $('.services-grid');
  if (moreBtn && servicesGrid) {
    moreBtn.addEventListener('click', function () {
      var open = servicesGrid.classList.toggle('is-open');
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      moreBtn.textContent = open ? 'Ver menos serviços' : 'Ver mais serviços';
    });
  }

  /* ---------- Galeria "ver mais" ---------- */
  var galBtn = $('.gallery-more');
  var galGrid = $('.gallery');
  if (galBtn && galGrid) {
    galBtn.addEventListener('click', function () {
      var open = galGrid.classList.toggle('is-open');
      galBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      galBtn.textContent = open ? 'Ver menos trabalhos' : 'Ver mais trabalhos';
    });
  }

  /* ---------- Year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ——— assinatura-r-digital 1.2.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã: quando a faixa lá chega, aparece dentro dela uma tira de 8 px da mesma cor, por baixo das letras, que não se nota, e a faixa segue
   até ao fim. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão, com margem aos lados, não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-vista enquanto a faixa está no ecrã: o que o site tiver preso ao fundo (WhatsApp, voltar ao
   topo) desvia-se dela com uma regra na folha dele. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var faixa = document.querySelector('.assinatura-rd'), tira, espera = false;
  if (!faixa || !window.IntersectionObserver) return;
  new IntersectionObserver(function (es) { document.documentElement.classList.toggle('assinatura-rd-vista', es[es.length - 1].isIntersecting); }).observe(faixa);
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está fixo no ecrã e a esbater-se: a barrinha das propostas, o aviso dos cookies, o botão do WhatsApp
  function aSair() {
    return (document.getAnimations ? document.getAnimations() : []).filter(function (a) {
      return a.transitionProperty && a.playState === 'running' && a.effect && a.effect.target && getComputedStyle(a.effect.target).position === 'fixed';
    });
  }
  function entrar() {
    var saem = aSair();
    if (!saem.length) { espera = false; ver(true); return; }
    Promise.all(saem.map(function (a) { return a.finished.catch(function () {}); })).then(function () { requestAnimationFrame(entrar); });
  }
  function ver(agora) {
    // a faixa cobre a tira e fecha a página. Não se pergunta se ela chega ao fundo do ecrã: no regresso do ressalto ainda não chegou, e a cor piscava
    var f = faixa.getBoundingClientRect(), t = tira.getBoundingClientRect(),
      quer = f.top <= t.top + .5 && f.bottom + scrollY >= document.documentElement.scrollHeight - 1 && f.width >= t.width - 1;
    if (quer === (tira.style.visibility === 'visible')) return;
    // para entrar, espera dois desenhos do ecrã e que saia o que se está a esbater: com a sombra dele por cima, o Safari ficava na cor da página e não relia
    if (quer && agora !== true) { if (!espera) { espera = true; requestAnimationFrame(function () { requestAnimationFrame(entrar); }); } return; }
    if (quer) tira.style.backgroundColor = cor();
    tira.style.visibility = quer ? 'visible' : '';
  }
  tira = document.createElement('i'); tira.className = 'assinatura-rd__tira'; tira.setAttribute('aria-hidden', 'true'); faixa.appendChild(tira);
  new IntersectionObserver(ver, { threshold: [0, .2, .4, .6, .8, 1] }).observe(faixa);
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver);
})();
/* ——— fim da assinatura-r-digital ——— */
