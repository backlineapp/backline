// Backline — ¿se está usando como app de App Store / Google Play?
//
// La app de las tiendas lleva dentro esta misma web (con Capacitor). Este
// archivo, que se carga el primero, dice si estamos dentro de esa app y
// arregla lo poco que cambia:
//   · Los datos de los grupos se piden siempre a la web publicada (así se
//     ven los grupos nuevos sin actualizar la app). Si no hay conexión, se
//     usa la copia que va dentro de la app.
//   · No se usa el «ayudante» sw.js ni el aviso de «Instalar la app»: la
//     app ya está instalada.
//   · En Android, el gesto de «atrás» vuelve a la pantalla anterior.
//
// Órdenes que usa el resto de la app:
//   Nativa.es                -> true dentro de la app de las tiendas
//   Nativa.plataforma        -> 'ios', 'android' o 'web'
//   Nativa.datos(ruta)       -> fetch de un archivo de datos (grupos.json)

(function () {
  'use strict';

  var WEB = 'https://backlinescene.com/';
  var cap = window.Capacitor;
  var es = !!(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  var plataforma = es && typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'web';

  if (es) document.documentElement.classList.add('nativa', 'nativa-' + plataforma);

  function datos(ruta) {
    if (!es) return fetch(ruta);
    // Primero la web publicada (siempre al día); si falla, la copia de dentro.
    return fetch(WEB + ruta, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r;
    }).catch(function () { return fetch(ruta); });
  }

  // Gesto (o botón) de «atrás» de Android: vuelve a la pantalla anterior,
  // como el gesto de deslizar en el iPhone. En la primera pantalla, en vez de
  // cerrar la app, la manda al fondo (al volver, sigue donde estaba).
  if (es && plataforma === 'android') {
    var app = cap.Plugins && cap.Plugins.App;
    if (app && typeof app.addListener === 'function') {
      app.addListener('backButton', function (e) {
        if (e && e.canGoBack) history.back();
        else if (typeof app.minimizeApp === 'function') app.minimizeApp();
        else if (typeof app.exitApp === 'function') app.exitApp();
      });
    }
  }

  // Enlaces que abren la app (enlaces universales en el iPhone y App Links en
  // Android): si alguien toca un enlace de backlinescene.com con la app
  // instalada, se abre la app en lugar del navegador. Aquí se lleva a la
  // pantalla que toca:
  //   https://backlinescene.com/grupo/<id>    -> ficha del grupo
  //   https://backlinescene.com/#/grupo/<id>  -> igual (enlaces antiguos del kit)
  function rutaDeEnlace(direccion) {
    var u;
    try { u = new URL(direccion); } catch (e) { return null; }
    if (!/^(www\.)?backlinescene\.com$/.test(u.hostname)) return null;
    if (/^#\/./.test(u.hash)) return u.hash;
    var m = u.pathname.match(/^\/grupo\/([^\/]+)/);
    if (m) return '#/grupo/' + m[1];
    return null;
  }

  function abrirEnlace(direccion) {
    var ruta = rutaDeEnlace(direccion);
    if (ruta && location.hash !== ruta) location.hash = ruta;
  }

  if (es) {
    var appEnlaces = cap.Plugins && cap.Plugins.App;
    if (appEnlaces && typeof appEnlaces.addListener === 'function') {
      // Con la app ya abierta (o en segundo plano).
      appEnlaces.addListener('appUrlOpen', function (e) { if (e && e.url) abrirEnlace(e.url); });
      // Con la app cerrada: el enlace que la ha abierto.
      if (typeof appEnlaces.getLaunchUrl === 'function') {
        appEnlaces.getLaunchUrl().then(function (r) { if (r && r.url) abrirEnlace(r.url); }).catch(function () {});
      }
    }
  }

  window.Nativa = { es: es, plataforma: plataforma, datos: datos, WEB: WEB, rutaDeEnlace: rutaDeEnlace };
})();
