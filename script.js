// Interações do currículo: tema, menu no celular, revelação ao rolar e seção ativa no menu.
(function () {
  'use strict';

  var raiz = document.documentElement;
  var escuroDoSistema = window.matchMedia('(prefers-color-scheme: dark)');
  var semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Tema ----------
  var botaoTema = document.getElementById('alternar-tema');

  function temaAtual() {
    return raiz.dataset.theme || (escuroDoSistema.matches ? 'dark' : 'light');
  }

  function rotularBotaoTema() {
    if (!botaoTema) return;
    var destino = temaAtual() === 'dark' ? 'claro' : 'escuro';
    botaoTema.setAttribute('aria-label', 'Alternar para o tema ' + destino);
  }

  if (botaoTema) {
    botaoTema.addEventListener('click', function () {
      var novo = temaAtual() === 'dark' ? 'light' : 'dark';
      raiz.dataset.theme = novo;
      try { localStorage.setItem('tema', novo); } catch (e) {}
      rotularBotaoTema();
    });
  }
  if (escuroDoSistema.addEventListener) escuroDoSistema.addEventListener('change', rotularBotaoTema);
  rotularBotaoTema();

  // ---------- Menu no celular ----------
  var botaoMenu = document.getElementById('abrir-menu');
  var nav = document.getElementById('nav');

  function fecharMenu() {
    if (!nav || !botaoMenu) return;
    nav.classList.remove('aberto');
    botaoMenu.setAttribute('aria-expanded', 'false');
    botaoMenu.setAttribute('aria-label', 'Abrir menu');
  }

  if (botaoMenu && nav) {
    botaoMenu.addEventListener('click', function () {
      var abrir = !nav.classList.contains('aberto');
      nav.classList.toggle('aberto', abrir);
      botaoMenu.setAttribute('aria-expanded', String(abrir));
      botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
      if (abrir) { var primeiro = nav.querySelector('a'); if (primeiro) primeiro.focus(); }
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) fecharMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('aberto')) { fecharMenu(); botaoMenu.focus(); }
    });
  }

  // ---------- Borda do topo ao rolar ----------
  var topo = document.getElementById('topo');
  function atualizarTopo() { if (topo) topo.classList.toggle('com-sombra', window.scrollY > 8); }
  window.addEventListener('scroll', atualizarTopo, { passive: true });
  atualizarTopo();

  // ---------- Revelação ao rolar ----------
  var revelaveis = document.querySelectorAll('.revelar');
  function revelarTudo() { revelaveis.forEach(function (el) { el.classList.add('visivel'); }); }

  if (semMovimento || !('IntersectionObserver' in window)) {
    revelarTudo();
  } else {
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) { entrada.target.classList.add('visivel'); observador.unobserve(entrada.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revelaveis.forEach(function (el) { observador.observe(el); });
  }
  window.addEventListener('beforeprint', revelarTudo);

  // ---------- Seção ativa no menu ----------
  if (nav && 'IntersectionObserver' in window) {
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var secoes = Object.keys(links).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var ativo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        var link = links[entrada.target.id];
        if (!link) return;
        if (entrada.isIntersecting) {
          Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { ativo.observe(s); });
  }

  // ---------- Ano no rodapé ----------
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
