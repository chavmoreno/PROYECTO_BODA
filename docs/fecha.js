// Cuenta regresiva de la portada y menú "Agregar al calendario".
(function () {
  var cuenta = document.getElementById('cuenta');
  var meta = new Date(cuenta.dataset.fecha).getTime();
  var timer;

  function poner(u, n, uno, varios) {
    var el = cuenta.querySelector('[data-u="' + u + '"]');
    el.textContent = n;
    el.nextElementSibling.textContent = n === 1 ? uno : varios;
  }

  function pintar() {
    var seg = Math.ceil((meta - Date.now()) / 1000);
    // Al llegar la hora la cuenta desaparece y queda solo la fecha.
    if (!(seg > 0)) { cuenta.hidden = true; clearInterval(timer); return; }
    poner('dias', Math.floor(seg / 86400), 'día', 'días');
    poner('horas', Math.floor(seg % 86400 / 3600), 'hora', 'horas');
    poner('min', Math.floor(seg % 3600 / 60), 'min', 'min');
    poner('seg', seg % 60, 'seg', 'seg');
    cuenta.hidden = false;
  }
  timer = setInterval(pintar, 1000);
  pintar();

  // El menú se cierra al elegir una opción, al tocar afuera o con Esc.
  var cal = document.getElementById('calendario');
  document.addEventListener('click', function (e) {
    if (cal.open && (!cal.contains(e.target) || e.target.closest('a'))) cal.open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cal.open) { cal.open = false; cal.querySelector('summary').focus(); }
  });
})();
