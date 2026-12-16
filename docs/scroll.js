// Efectos al bajar por la página:
//  1. La portada se hace pequeña y se desvanece.
//  2. Los textos se van escribiendo letra por letra. Los botones, los enlaces y el
//     formulario quedan siempre visibles.
// Si la persona pidió menos movimiento en su dispositivo, no se aplica nada.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var hero = document.getElementById('inicio');
  var nav = document.querySelector('.nav-wrap');

  function limitar(n) { return Math.min(1, Math.max(0, n)); }

  // Envuelve cada letra en un <span> sin tocar etiquetas internas (<em>, etc.).
  // El lector de pantalla recibe el texto completo una sola vez.
  function separar(el) {
    // Un <br> cuenta como espacio para el lector de pantalla.
    var copia = el.cloneNode(true);
    copia.querySelectorAll('br').forEach(function (b) { b.replaceWith(' '); });
    var texto = copia.textContent;
    var visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    while (el.firstChild) visual.appendChild(el.firstChild);
    var letras = [];
    (function recorrer(nodo) {
      Array.prototype.slice.call(nodo.childNodes).forEach(function (h) {
        if (h.nodeType !== 3) { recorrer(h); return; }
        var partes = document.createDocumentFragment();
        Array.from(h.textContent).forEach(function (c) {
          var s = document.createElement('span');
          s.className = 'letra';
          s.textContent = c;
          letras.push(s);
          partes.appendChild(s);
        });
        nodo.replaceChild(partes, h);
      });
    })(visual);
    var lector = document.createElement('span');
    lector.className = 'sr-only';
    lector.textContent = texto;
    el.classList.add('escribe');
    el.appendChild(lector);
    el.appendChild(visual);
    return { el: el, letras: letras, n: 0, cursor: letras.length > 60 || /H[1-6]/.test(el.tagName) && !el.classList.contains('hotel-nombre') };
  }

  var textos = Array.from(document.querySelectorAll(
    '.historia-frase, .titulo, .vestimenta-text p, .detalle > p, .detalle-titulo, .hotel-nombre, ' +
    '.hotel-dato > span:last-child, .hora, .evento-nombre, .lead, .rsvp-nota, .footer-names, .footer-fecha')).map(separar);
  // La firma se escribe justo después de la frase, como una sola secuencia.
  textos.forEach(function (t) {
    var firma = t.el.nextElementSibling;
    if (firma && firma.classList.contains('firma')) t.letras = t.letras.concat(separar(firma).letras);
  });

  function cuantas(t, arriba, alto, resta) {
    // Empieza al asomarse por abajo y termina cuando llega a la parte media.
    var inicio = alto * 0.96;
    // Si la página se acaba antes de llegar ahí, termina con lo que queda de scroll.
    var fin = Math.max(alto * (t.letras.length > 60 ? 0.46 : 0.68), Math.min(arriba - resta, inicio - 1));
    return Math.round(limitar((inicio - arriba) / (inicio - fin)) * t.letras.length);
  }

  function escribir(t, n) {
    if (n === t.n) return;
    for (var i = Math.min(n, t.n); i < Math.max(n, t.n); i++) t.letras[i].classList.toggle('lista', i < n);
    // El cursor solo acompaña a títulos y párrafos, para no llenar las listas de cursores.
    if (t.cursor) {
      if (t.n) t.letras[t.n - 1].classList.remove('cursor');
      if (n && n < t.letras.length) t.letras[n - 1].classList.add('cursor');
    }
    t.n = n;
  }

  function pintar() {
    pendiente = false;
    var y = window.scrollY;
    var alto = window.innerHeight;
    var h = hero.offsetHeight;
    // En celulares chicos la portada es más alta que la pantalla: espera a que se vea completa.
    var p = limitar((y - Math.max(0, h - alto)) / Math.min(h, alto));
    hero.style.transform = p ? 'translateY(' + (p * h * 0.05).toFixed(1) + 'px) scale(' + (1 - p * 0.16).toFixed(4) + ')' : '';
    hero.style.borderRadius = p ? Math.min(28, p * 120).toFixed(1) + 'px' : '';
    hero.style.opacity = p ? limitar(1 - p * 1.15).toFixed(3) : '';
    nav.style.opacity = p ? limitar(1 - p * 2).toFixed(3) : '';
    var resta = document.documentElement.scrollHeight - alto - y;
    // Primero se mide todo y después se escribe, para que el scroll vaya fluido.
    textos.map(function (t) { return cuantas(t, t.el.getBoundingClientRect().top, alto, resta); })
      .forEach(function (n, i) { escribir(textos[i], n); });
  }

  var pendiente = false;
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } }
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', pedir);
  window.addEventListener('load', pedir);
  pintar();
})();
