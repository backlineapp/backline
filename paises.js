// Backline — países.
//
// Una sola app para varios países. Cada país es una versión completa de
// Backline con sus propios grupos y su idioma: al entrar se elige el país y
// solo se ven los grupos de ese país (nunca mezclados). El logo es el mismo
// para todos; el lema y los textos van en el idioma de cada país.
//
// Cómo funciona la elección:
//  - Si solo hay un país publicado (hoy, España), no se pregunta nada.
//  - Quien ya usaba Backline antes de que hubiera países sigue en España sin
//    ver el selector (se puede cambiar desde «Sobre Backline»).
//  - Quien llega con el enlace de un grupo entra directamente en el país de
//    ese grupo (lo resuelve app.js).
//  - El resto ve el logo y el selector de país la primera vez. La elección se
//    guarda en el móvil.
//
// Vista previa: un país con publicado: false no lo ve nadie, salvo quien abra
// la app una vez con ?previa=1 al final de la dirección (para probarlo antes
// de abrirlo a todos). Con ?previa=0 se vuelve a la vista normal.
//
// Este archivo se carga justo después de la pantalla de arranque (index.html)
// para poner el lema en el idioma bueno antes de que se vea.
//
// Orden que usa el resto de la app:
//   Pais.actual()       país elegido ({ codigo, nombre, ... }) o null si falta elegir
//   Pais.lista()        países que se pueden elegir
//   Pais.elegir(codigo) guarda la elección
//   Pais.olvidar()      borra la elección (para volver a ver el selector)
//   Pais.porCodigo(c)   datos de un país

(function () {
  'use strict';

  var PAISES = [
    {
      codigo: 'es',
      nombre: 'España',
      idioma: 'es',
      idiomaNombre: 'Español',
      datos: 'grupos.json',
      todo: 'Toda España',
      lema: 'El backstage de tus grupos favoritos',
      // Pase del selector: escena, palabra para «grupos» y color de la banda.
      escena: 'Escena underground española',
      palabraGrupos: 'grupos',
      color: 'ambar',
      publicado: true
    },
    {
      codigo: 'pt',
      nombre: 'Portugal',
      idioma: 'pt-PT',
      idiomaNombre: 'Português',
      datos: 'grupos-pt.json',
      todo: 'Todo Portugal',
      lema: 'O backstage das tuas bandas favoritas',
      escena: 'Cena underground portuguesa',
      palabraGrupos: 'bandas',
      color: 'cian',
      // Se abre a todos cuando la app esté entera en portugués.
      publicado: false
    }
  ];

  var CLAVE = 'backline.pais';
  var CLAVE_PREVIA = 'backline.previa';

  function leer(clave) {
    try { return localStorage.getItem(clave); } catch (e) { return null; }
  }
  function guardar(clave, valor) {
    try {
      if (valor == null) localStorage.removeItem(clave);
      else localStorage.setItem(clave, valor);
    } catch (e) { /* sin permiso para guardar: no pasa nada */ }
  }

  // ?previa=1 / ?previa=0 en la dirección: activa o quita la vista previa.
  (function () {
    var m = /[?&]previa=([01])\b/.exec(location.search);
    if (m) guardar(CLAVE_PREVIA, m[1] === '1' ? '1' : null);
  })();

  function previa() { return leer(CLAVE_PREVIA) === '1'; }

  function porCodigo(codigo) {
    for (var i = 0; i < PAISES.length; i++) if (PAISES[i].codigo === codigo) return PAISES[i];
    return null;
  }

  function lista() {
    var p = previa();
    return PAISES.filter(function (x) { return x.publicado || p; });
  }

  function disponible(codigo) {
    return lista().some(function (x) { return x.codigo === codigo; });
  }

  function elegir(codigo) {
    if (!disponible(codigo)) return false;
    guardar(CLAVE, codigo);
    aplicarIdioma();
    return true;
  }

  // Para volver a ver el selector (desde «Sobre Backline»). Se guarda una
  // marca para que no se vuelva a elegir España sin preguntar.
  var VOLVER_A_ELEGIR = 'elegir';
  function olvidar() { guardar(CLAVE, VOLVER_A_ELEGIR); }

  function actual() {
    var c = leer(CLAVE);
    return c && disponible(c) ? porCodigo(c) : null;
  }

  // ¿Ya usaba Backline antes de que hubiera países? (vio la bienvenida o sigue grupos)
  function usuarioAnterior() {
    return !!(leer('backline.bienvenida') || leer('backline.seguidos'));
  }

  // Elecciones automáticas, sin preguntar.
  (function () {
    if (actual()) return;
    var paises = lista();
    if (paises.length === 1) guardar(CLAVE, paises[0].codigo);
    else if (usuarioAnterior() && leer(CLAVE) !== VOLVER_A_ELEGIR) guardar(CLAVE, 'es');
  })();

  // Idioma de la página y lema de la pantalla de arranque.
  function aplicarIdioma() {
    var p = actual();
    if (!p) return;
    document.documentElement.lang = p.idioma;
    var lema = document.getElementById('arranque-lema');
    if (lema) lema.textContent = p.lema;
  }
  aplicarIdioma();

  window.Pais = {
    actual: actual,
    lista: lista,
    elegir: elegir,
    olvidar: olvidar,
    porCodigo: porCodigo,
    previa: previa
  };
})();
