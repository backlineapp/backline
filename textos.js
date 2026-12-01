// Backline — textos en el idioma de cada país.
//
// La app está escrita en español. Para cada país en otro idioma hay un
// diccionario «texto en español → texto traducido» (textos-pt.js para
// Portugal). Así España no cambia nada y, si a un texto le faltara la
// traducción, se ve en español en vez de romperse.
//
// Orden que usa el resto de la app:
//   T('Seguir')                          -> 'Seguir' / 'Seguir'
//   T('Sigues a {n} grupos', { n: 3 })   -> rellena {n}
//   T.idioma                             -> 'es' o 'pt-PT'
//   T.fecha(fecha, opciones)             -> fecha escrita en el idioma del país
//   T.aplicar(raiz)                      -> traduce los textos fijos de index.html
//
// Con ?previa=1, los textos que falten por traducir se avisan en la consola
// del navegador («Falta traducir: …») para poder completarlos.

(function () {
  'use strict';

  var pais = window.Pais && Pais.actual();
  var idioma = pais ? pais.idioma : 'es';
  var DICCIONARIOS = window.TEXTOS || {};
  var dic = idioma === 'es' ? null : (DICCIONARIOS[idioma] || {});
  var avisados = {};

  function rellenar(texto, datos) {
    if (!datos) return texto;
    return texto.replace(/\{(\w+)\}/g, function (todo, clave) {
      return datos[clave] != null ? datos[clave] : todo;
    });
  }

  function T(texto, datos) {
    if (texto == null) return '';
    var t = texto;
    if (dic) {
      if (Object.prototype.hasOwnProperty.call(dic, texto)) t = dic[texto];
      else if (!avisados[texto] && window.Pais && Pais.previa()) {
        avisados[texto] = true;
        if (window.console) console.warn('Falta traducir: ' + texto);
      }
    }
    return rellenar(t, datos);
  }

  // Fechas en el idioma del país (meses, días de la semana).
  function fecha(valor, opciones) {
    var d = valor instanceof Date ? valor : new Date(valor);
    try { return d.toLocaleDateString(idioma === 'es' ? 'es-ES' : idioma, opciones); }
    catch (e) { return d.toLocaleDateString('es-ES', opciones); }
  }

  // Textos fijos de index.html: los que llevan data-t (texto), data-t-html
  // (texto con negritas), data-t-aria / data-t-placeholder / data-t-title
  // (atributos). Solo hace algo si el país no es España.
  var ATRIBUTOS = { 'data-t-aria': 'aria-label', 'data-t-placeholder': 'placeholder', 'data-t-title': 'title' };
  function aplicar(raiz) {
    if (!dic) return;
    raiz = raiz || document;
    raiz.querySelectorAll('[data-t]').forEach(function (n) { n.textContent = T(n.textContent.trim()); });
    raiz.querySelectorAll('[data-t-html]').forEach(function (n) {
      var clave = n.getAttribute('data-t-html');
      if (Object.prototype.hasOwnProperty.call(dic, clave)) n.innerHTML = dic[clave];
      else T(clave);
    });
    Object.keys(ATRIBUTOS).forEach(function (marca) {
      raiz.querySelectorAll('[' + marca + ']').forEach(function (n) {
        var attr = ATRIBUTOS[marca];
        n.setAttribute(attr, T(n.getAttribute(attr)));
      });
    });
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', T(desc.getAttribute('content')));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { aplicar(); });
  else aplicar();

  // Mismo texto en español con dos traducciones según dónde va: T.c('grupos', 'Todos')
  // busca primero «grupos|Todos» en el diccionario y, si no está, hace T('Todos').
  T.c = function (contexto, texto, datos) {
    if (dic && Object.prototype.hasOwnProperty.call(dic, contexto + '|' + texto)) return rellenar(dic[contexto + '|' + texto], datos);
    return T(texto, datos);
  };
  T.idioma = idioma;
  T.fecha = fecha;
  T.aplicar = aplicar;
  window.T = T;
})();
