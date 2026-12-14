/* DJ LEDMAN · mídia kit */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var poucoMov = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'leandrodnb@gmail.com';

  /* loader */
  document.body.classList.add('carregando');
  var ld = $('.loader'), n = $('#ld-n'), barra = $('.loader-barra i'), pct = 0, pronto = false, t0 = Date.now();
  window.addEventListener('load', function () { pronto = true; });
  (function sobe() {
    var alvo = pronto ? 100 : 88;
    pct += Math.max(.6, (alvo - pct) * (pronto ? .18 : .05));
    if (pct > alvo) pct = alvo;
    n.textContent = Math.round(pct); barra.style.width = pct + '%';
    if (pct >= 100 && Date.now() - t0 > 1200) {
      setTimeout(function () { ld.classList.add('fim'); document.body.classList.remove('carregando'); entrouHero(); }, 200);
      return;
    }
    setTimeout(sobe, 40);
  })();
  setTimeout(function () { pronto = true; }, 5000);

  /* menu */
  var btnMenu = $('.topo-menu');
  btnMenu.addEventListener('click', function () {
    var aberto = document.body.classList.toggle('menu-aberto');
    btnMenu.setAttribute('aria-expanded', aberto); $('#menu').setAttribute('aria-hidden', !aberto);
  });
  $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('menu-aberto'); btnMenu.setAttribute('aria-expanded', false); }); });

  /* palavras com máscara */
  $$('[data-anim="palavras"]').forEach(function (el) {
    var i = 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w"><i style="transition-delay:' + (i++ * 70) + 'ms">' + w + '</i></span>';
    }).join(' ');
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: .2 });
  function entrouHero() { $$('[data-anim]').forEach(function (el) { io.observe(el); }); }

  /* contadores */
  var ioN = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; ioN.unobserve(e.target);
      var el = e.target, fim = +el.dataset.conta, ini = performance.now(), dur = 1600;
      (function f(t) { var p = Math.min(1, (t - ini) / dur); el.textContent = Math.round(fim * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(ini);
    });
  }, { threshold: .6 });
  $$('[data-conta]').forEach(function (el) { ioN.observe(el); });

  /* copiar release */
  var aviso = $('.aviso'), tAviso;
  function avisar(t) { aviso.textContent = t; aviso.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(function () { aviso.classList.remove('on'); }, 2400); }
  $('#copiar').addEventListener('click', function () {
    var txt = $$('#release p').map(function (p) { return p.textContent.trim(); }).join('\n\n');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { avisar('Release copiado'); }, function () { prompt('Copie o release:', txt); });
    } else prompt('Copie o release:', txt);
  });

  /* galeria: rolagem lateral presa */
  var gal = $('.galeria'), trilho = $('.gal-trilho'), galFixo = $('.gal-fixo');
  function medirGal() {
    var extra = trilho.scrollWidth - innerWidth;
    gal.style.height = (galFixo.offsetHeight + Math.max(0, extra)) + 'px';
  }
  /* cursor "Ver" */
  var cur = $('.cursor-ver');
  $$('.card').forEach(function (c) {
    c.addEventListener('mouseenter', function () { cur.classList.add('on'); });
    c.addEventListener('mouseleave', function () { cur.classList.remove('on'); });
    c.addEventListener('click', function () { abrir(c.dataset.foto, c.querySelector('img').alt); });
  });
  addEventListener('mousemove', function (e) { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; }, { passive: true });

  /* lightbox */
  var lb = $('.lightbox'), lbImg = $('.lightbox img');
  function abrir(src, alt) { lbImg.src = src; lbImg.alt = alt || ''; lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); }
  function fechar() { lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true'); }
  lb.addEventListener('click', fechar);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { fechar(); document.body.classList.remove('menu-aberto'); } });

  /* trajetória */
  var traj = $('.trajetoria'), pontos = $$('.traj-pontos li'), itens = $$('.traj-item'), atual = 0;

  /* rolagem */
  var heroP = $('.hero-palavra'), interv = $('.intervalo-palavra'), leque = $('.leque');
  function rel(el) { var r = el.getBoundingClientRect(); return { r: r, p: -r.top / Math.max(1, r.height - innerHeight) }; }
  function rolar() {
    // galeria
    var g = rel(gal), extra = trilho.scrollWidth - innerWidth;
    var pg = Math.min(1, Math.max(0, g.p));
    trilho.style.transform = 'translate3d(' + (-pg * Math.max(0, extra)) + 'px,0,0)';
    // hero: palavra encolhe um pouco ao sair
    var y = scrollY;
    if (!poucoMov && innerWidth > 860) heroP.style.transform = 'scale(' + Math.max(.88, 1 - y / innerHeight * .12) + ')';
    // intervalo: palavra corre na horizontal
    var ri = interv.parentNode.getBoundingClientRect();
    var pi = 1 - (ri.top + ri.height) / (innerHeight + ri.height);
    if (!poucoMov) interv.style.transform = 'translateX(' + ((.5 - pi) * 24) + 'vw)';
    // trajetória
    var t = rel(traj), pt = Math.min(1, Math.max(0, t.p));
    traj.style.setProperty('--tp', pt);
    var idx = Math.min(pontos.length - 1, Math.floor(pt * pontos.length * .999 + .0001));
    if (idx !== atual) {
      atual = idx;
      pontos.forEach(function (li, i) { li.classList.toggle('on', i <= idx); });
      itens.forEach(function (it, i) { it.classList.toggle('on', i === idx); });
    }
    // leque do booking
    var rl = leque.getBoundingClientRect();
    var pl = Math.min(1, Math.max(0, (innerHeight - rl.top) / (innerHeight * .8)));
    leque.style.setProperty('--lq', poucoMov ? 1 : pl.toFixed(3));
  }
  var pend = false;
  addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(function () { pend = false; rolar(); }); } }, { passive: true });
  addEventListener('resize', function () { medirGal(); rolar(); });
  addEventListener('load', function () { medirGal(); rolar(); });
  medirGal(); rolar();

})();
