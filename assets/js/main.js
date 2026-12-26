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

/* ——— assinatura-r-digital 1.3.1: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã, mas não a lê enquanto a página ressalta no fim: por isso a cor entra mal o rodapé lá chega, numa tira de 12 px, e já está certa quando
   a faixa aparece. Por baixo da faixa vai mais um bocado da mesma cor, que só se vê no ressalto. Noutros programas do iPhone, sem essa zona, a tira só
   entra quando a faixa a tapa. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-rodape enquanto o rodapé está no ecrã, e assinatura-rd-vista enquanto está a faixa: com a
   primeira sai a barra de compra, com a segunda desviam-se os botões. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var html = document.documentElement, faixa = document.querySelector('.assinatura-rd'), rodape, cedo, tira, cauda, fechada = false, posta = false, pressa = 0, toques, dedo, onde = 0, quando = 0, impulso = 0, largou = 0, calma;
  if (!faixa || !window.IntersectionObserver) return;
  rodape = faixa.closest('footer') || faixa;
  function diz(quem, classe) { new IntersectionObserver(function (es) { html.classList.toggle(classe, es[es.length - 1].isIntersecting); }).observe(quem); }
  diz(rodape, 'assinatura-rd-rodape'); diz(faixa, 'assinatura-rd-vista');
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  cedo = /iPhone.+Version\/(2[6-9]|[3-9]\d)\./.test(navigator.userAgent); // o Safari com a barra por cima da página: desde o iOS 26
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
  // entra na página e sai dela (display), e não só da vista: o Safari só torna a ler quando uma peça fixa entra ou sai
  function por(c) { tira.style.backgroundColor = c; tira.style.display = c ? 'block' : 'none'; }
  function ver() {
    // a faixa tem de fechar a página, de lado a lado. No Safari a tira entra já com 48 px de rodapé: com menos, via-se por baixo dos cantos redondos
    var f = faixa.getBoundingClientRect(), chao = rodape.getBoundingClientRect().top, c,
      fecha = f.bottom + scrollY >= html.scrollHeight - 1 && f.width >= html.clientWidth - 1,
      quer = fecha && (posta && pressa > 0 || (cedo ? chao - pressa * 120 : f.top) <= innerHeight - (cedo ? 48 : 12) + .5); // depois de entrar, fica enquanto a página descer: há notícias mal medidas, e a cor piscava
    if (fecha === fechada && quer === posta) return;
    c = fecha ? cor() : '';
    cauda.style.color = c; cauda.style.display = c ? 'block' : 'none'; // a cauda está sempre posta: a meio de um impulso, o Safari já não a mostrava a tempo
    if (quer !== posta) {
      html.classList.toggle('assinatura-rd-rodape', quer || chao < innerHeight); // já, e não quando o observador avisar: a barra de compra tem de largar o sítio antes de o Safari ler
      por(quer ? c : '');
    }
    fechada = fecha; posta = quer;
  }
  function peca(nome) { var e = document.createElement('i'); e.className = 'assinatura-rd__' + nome; e.setAttribute('aria-hidden', 'true'); return faixa.appendChild(e); }
  tira = peca('tira'); cauda = peca('cauda'); por(''); cauda.style.display = 'none';
  new IntersectionObserver(ver, { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] }).observe(rodape);
  addEventListener('resize', ver);
  // Enquanto encolhe a barra dele, o Safari só diz por onde vai a página de 100 em 100 ms. Num rodapé curto, com um impulso forte, a primeira notícia já
  // vinha do ressalto, tarde demais para ele ler. Por isso conta-se com a pressa do dedo, em px por ms: se o rodapé lá chega antes da notícia seguinte,
  // a cor entra já. Se afinal a página parar antes, sai. Logo depois de levantar o dedo vale a pressa dele: as primeiras notícias ainda vêm atrasadas
  function corre(v) { pressa = Math.max(0, Math.min(v, 12)); ver(); clearTimeout(calma); calma = setTimeout(function () { pressa = 0; if (!toques) dedo = false; ver(); }, 200); }
  addEventListener('scroll', function () {
    var t = performance.now(), v = (scrollY - onde) / Math.max(16, Math.min(t - quando, 100));
    onde = scrollY; quando = t;
    if (dedo && v) corre(t - largou < 200 ? Math.max(v, impulso) : v); else ver();
  }, { passive: true });
  if (cedo) ['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(function (nome, i) {
    addEventListener(nome, function (e) {
      var a;
      if (i < 1) { toques = []; dedo = true; impulso = 0; }
      if (i < 2) { toques = (toques || []).concat([[e.timeStamp, e.touches[0].screenY]]).slice(-4); return; }
      a = toques; toques = null; largou = performance.now();
      if (i < 3 && a && a[1]) impulso = (a[0][1] - a[a.length - 1][1]) / Math.max(16, e.timeStamp - a[0][0]);
      dedo = impulso > .3; // um toque num link não é impulso: o salto que se segue é da própria página
      if (dedo) corre(impulso);
    }, { passive: true });
  });
  // acabou de sair o que estava fixo por cima (a barra de compra, o aviso dos cookies): a tira torna a entrar, para o Safari a ler
  addEventListener('transitionend', function (e) {
    if (posta && e.target.nodeType === 1 && getComputedStyle(e.target).position === 'fixed') { por(''); tira.getBoundingClientRect(); por(cor()); }
  });
})();
/* ——— fim da assinatura-r-digital ——— */
