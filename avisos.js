// Backline — avisos al móvil (notificaciones), sin cuentas ni datos personales.
//
// Este archivo hace tres cosas:
//   1. El recuadro de arriba de Mis grupos: activar o desactivar los avisos
//      (el permiso se pide solo al pulsar el botón, nunca al abrir la app).
//      En un iPhone sin la app instalada dice que hay que instalarla (si no,
//      iOS no deja recibir avisos) y abre el recuadro de instalar.js, que es
//      el único sitio donde se explican los pasos.
//   2. La campanita de cada ficha, para silenciar un grupo sin dejar de seguirlo.
//   3. Mantener al día lo que sabe Supabase de este móvil: solo su
//      "dirección de avisos" y la lista de grupos que sigue sin silenciar.
//      Ni correo ni nombre. Si en el móvil hay una sesión iniciada, Supabase
//      apunta de qué cuenta es (lo decide la base de datos, no la app): así
//      avisa al administrador de cada solicitud nueva, y a quien pidió
//      gestionar una ficha cuando se le aprueba.
//
// Los avisos los manda Supabase (supabase/functions/enviar-avisos) y los
// muestra sw.js. Al tocar uno, sw.js abre la app en ese concierto, disco,
// vídeo o noticia.
//
// Órdenes que usa el resto de la app:
//   Avisos.pintar(contenedor)  -> pinta el recuadro de Mis grupos
//   Avisos.campanita(grupo)    -> botón de la campanita para la ficha
//   Avisos.ofrecer(grupo)      -> al seguir el primer grupo: ofrece activar
//                                 los avisos (una sola vez)
//   Avisos.tarjetaPanel(caja)  -> en Mi panel de los grupos: tarjeta para
//                                 activar los avisos si este móvil no los tiene

(function () {
  'use strict';

  // Lo último que se envió a Supabase, para no repetirlo en cada cambio.
  var CLAVE = 'backline.avisos';
  // Aunque nada cambie, se vuelve a enviar de vez en cuando, por si el
  // móvil ha cambiado su dirección de avisos sin decir nada.
  var REPASO = 7 * 24 * 3600 * 1000;

  var ocupado = false;
  var turno = 0;
  var contenedorActual = null;
  var espera = null;

  // ---------- Qué permite este móvil ----------

  function soportado() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  }

  function esIphone() {
    return /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function instalada() {
    return navigator.standalone === true ||
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }

  // El ayudante de la app (sw.js), ya activo. Si no llega en 10 s, error.
  function registro() {
    return new Promise(function (resolver, rechazar) {
      var t = setTimeout(function () { rechazar(new Error(T('La app aún se está preparando. Vuelve a intentarlo en un momento.'))); }, 10000);
      navigator.serviceWorker.ready.then(function (r) { clearTimeout(t); resolver(r); }, rechazar);
    });
  }

  function suscripcionActual() {
    if (!soportado() || Notification.permission !== 'granted') return Promise.resolve(null);
    return registro().then(function (r) { return r.pushManager.getSubscription(); }).catch(function () { return null; });
  }

  // ---------- Memoria del móvil ----------

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; }
  }

  function escribir(datos) {
    try {
      if (datos) localStorage.setItem(CLAVE, JSON.stringify(datos));
      else localStorage.removeItem(CLAVE);
    } catch (e) { /* sin permiso para guardar: se enviará otra vez la próxima */ }
  }

  // ---------- Hablar con Supabase ----------

  // Texto en base64url -> bytes (así viene la clave pública).
  function bytes(texto) {
    var b = String(texto).replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    var crudo = atob(b);
    var salida = new Uint8Array(crudo.length);
    for (var i = 0; i < crudo.length; i++) salida[i] = crudo.charCodeAt(i);
    return salida;
  }

  function mismaClave(sus, clave) {
    var actual = sus.options && sus.options.applicationServerKey;
    if (!actual) return true;
    var a = new Uint8Array(actual);
    var b = bytes(clave);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  // Identificador de la cuenta con la sesión iniciada ('' si no hay).
  function idCuenta() {
    var cuenta = Nube.cuenta();
    return (cuenta && cuenta.id) || '';
  }

  function esAdmin() {
    var cuenta = Nube.cuenta();
    return !!(cuenta && cuenta.admin);
  }

  // Envía a Supabase la lista de grupos de este móvil (si ha cambiado, o si
  // se ha entrado o salido con una cuenta).
  function enviarLista(sus, forzar) {
    var json = sus.toJSON();
    var grupos = Seguidos.idsConAvisos();
    var firma = json.endpoint + '|' + grupos.slice().sort().join(',') + '|' + idCuenta() + (esAdmin() ? '|admin' : '') + (quiereNovedades() ? '|novedades' : '');
    var ultimo = leer();
    if (!forzar && ultimo.firma === firma && Date.now() - (ultimo.enviado || 0) < REPASO) return Promise.resolve();
    return Nube.apuntarAvisos(json, grupos).then(function () {
      // Si este móvil quiere las novedades de Backline, se vuelve a decir
      // (por si es una suscripción nueva, que empieza sin ellas).
      if (quiereNovedades()) return Nube.avisosNovedades(json, true).catch(function () {});
    }).then(function () {
      escribir({ firma: firma, enviado: Date.now() });
    });
  }

  // ---------- Novedades de Backline (casilla del recuadro) ----------
  // Los comunicados de Backline llegan a quien gestiona una ficha y, si
  // marca la casilla, a cualquier fan. Empieza sin marcar.
  var CLAVE_NOVEDADES = 'backline.novedades';

  function quiereNovedades() {
    try { return localStorage.getItem(CLAVE_NOVEDADES) === '1'; } catch (e) { return false; }
  }

  function casillaNovedades(sus) {
    var etiqueta = crear('label', 'avisos-casilla');
    var casilla = crear('input');
    casilla.type = 'checkbox';
    casilla.checked = quiereNovedades();
    etiqueta.appendChild(casilla);
    etiqueta.appendChild(crear('span', '', T('Recibir también las novedades de Backline')));
    casilla.addEventListener('change', function () {
      var si = casilla.checked;
      casilla.disabled = true;
      Nube.avisosNovedades(sus.toJSON(), si).then(function () {
        try {
          if (si) localStorage.setItem(CLAVE_NOVEDADES, '1');
          else localStorage.removeItem(CLAVE_NOVEDADES);
        } catch (e) { /* nada */ }
        casilla.disabled = false;
        avisoBreve(si ? T('Te avisaremos de las novedades de Backline.') : T('Ya no recibirás las novedades de Backline.'));
      }, function () {
        casilla.checked = !si;
        casilla.disabled = false;
        avisoBreve(T('No se ha podido guardar. Vuelve a intentarlo.'));
      });
    });
    return etiqueta;
  }

  // Al seguir, dejar de seguir o silenciar: se envía la lista nueva al poco
  // rato (si se tocan varios grupos seguidos, se envía una sola vez).
  function alCambiarSeguidos() {
    clearTimeout(espera);
    espera = setTimeout(function () {
      suscripcionActual().then(function (sus) {
        if (sus) return enviarLista(sus, false);
      }).catch(function () { /* sin conexión: se reintenta al abrir la app */ });
    }, 1500);
  }

  function pedirPermiso() {
    // Safari antiguo usa un aviso de vuelta en lugar de una promesa.
    return new Promise(function (resolver) {
      var r = Notification.requestPermission(resolver);
      if (r && r.then) r.then(resolver);
    });
  }

  function activar() {
    if (ocupado) return;
    ocupado = true;
    pintarDeNuevo(T('Activando avisos…'));
    // El permiso se pide lo primero, justo al pulsar (iPhone lo exige así).
    pedirPermiso()
      .then(function (permiso) {
        if (permiso !== 'granted') throw new Error('sin-permiso');
        return Promise.all([registro(), Nube.claveAvisos()]);
      })
      .then(function (r) {
        var reg = r[0];
        var clave = r[1];
        return reg.pushManager.getSubscription().then(function (sus) {
          // Si la suscripción es de una clave antigua, se cambia por una nueva.
          if (sus && !mismaClave(sus, clave)) return sus.unsubscribe().then(function () { return null; });
          return sus;
        }).then(function (sus) {
          return sus || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(clave) });
        });
      })
      .then(function (sus) { return Nube.listo.then(function () { return enviarLista(sus, true); }); })
      .then(function () {
        ocupado = false;
        pintarDeNuevo('');
      }, function (e) {
        ocupado = false;
        var texto = e && e.message === 'sin-permiso'
          ? T('No has dado permiso para los avisos.')
          : (e && e.message) || T('No se han podido activar los avisos.');
        pintarDeNuevo(texto, true);
      });
  }

  function desactivar() {
    if (ocupado) return;
    ocupado = true;
    pintarDeNuevo(T('Desactivando avisos…'));
    suscripcionActual()
      .then(function (sus) {
        if (!sus) return;
        // Primero se borra de Supabase; aunque falle, se cancela en el móvil
        // (y Supabase lo borrará solo la próxima vez que intente avisar).
        return Nube.borrarAvisos(sus.toJSON()).catch(function () {})
          .then(function () { return sus.unsubscribe(); });
      })
      .then(function () {
        escribir(null);
        ocupado = false;
        pintarDeNuevo('');
      }, function () {
        ocupado = false;
        pintarDeNuevo(T('No se han podido desactivar los avisos. Vuelve a intentarlo.'), true);
      });
  }

  // ---------- Recuadro de Mis grupos ----------

  function crear(etiqueta, clase, texto) {
    var nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }

  function boton(texto, clase, alPulsar) {
    var b = crear('button', clase, texto);
    b.type = 'button';
    b.disabled = ocupado;
    b.addEventListener('click', alPulsar);
    return b;
  }

  var ICONO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
    '<path d="M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 1.8 6H4.2S6 14.5 6 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M10 19.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  var ICONO_SILENCIO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' +
    '<path d="M6 10a6 6 0 0 1 12 0c0 4.5 1.8 6 1.8 6H4.2S6 14.5 6 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M10 19.5a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M4 3.5l16 17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  // El recuadro se puede plegar tocando el título: queda una sola línea.
  // Se recuerda plegado mientras no cambie lo que dice (si pasa de
  // "bloqueados" a "activados", vuelve a verse entero).
  var CLAVE_PLEGADO = 'backline.avisos-plegado';

  function leerPlegado() {
    try { return localStorage.getItem(CLAVE_PLEGADO) || ''; } catch (e) { return ''; }
  }

  function guardarPlegado(titulo) {
    try {
      if (titulo) localStorage.setItem(CLAVE_PLEGADO, titulo);
      else localStorage.removeItem(CLAVE_PLEGADO);
    } catch (e) { /* sin permiso: no pasa nada */ }
  }

  var FLECHA = '<svg class="avisos-flecha" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">' +
    '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function caja(titulo, texto) {
    var c = crear('details', 'avisos-caja');
    c.open = leerPlegado() !== titulo;
    var cabecera = crear('summary', 'avisos-cabecera');
    var icono = crear('span', 'avisos-icono');
    icono.innerHTML = ICONO;
    cabecera.appendChild(icono);
    cabecera.appendChild(crear('p', 'avisos-titulo', titulo));
    cabecera.insertAdjacentHTML('beforeend', FLECHA);
    c.appendChild(cabecera);
    if (texto) c.appendChild(crear('p', 'avisos-texto', texto));
    c.addEventListener('toggle', function () { guardarPlegado(c.open ? '' : titulo); });
    return c;
  }

  function instalarPrimero() {
    var c = caja(T('Recibe un aviso cuando tus grupos publiquen algo'),
      T('En iPhone, los avisos solo llegan si Backline está instalada en la pantalla de inicio. Instálala, ábrela desde su icono y vuelve aquí para activarlos.'));
    c.appendChild(boton(T('Cómo instalarla'), 'boton', function () { Instalar.mostrar(); }));
    c.appendChild(crear('p', 'avisos-nota', T('Si al abrirla desde el icono no ves tus grupos, síguelos otra vez desde allí.')));
    return c;
  }

  function pintarEstado(contenedor, sus, texto, esError) {
    contenedor.textContent = '';
    var c;
    if (sus) {
      c = caja(T('Avisos activados'),
        T('Te avisaremos cuando tus grupos publiquen conciertos, discos, vídeos o noticias. Nunca de noche. Para silenciar un grupo, toca la campanita de su ficha.'));
      c.classList.add('activos');
      if (esAdmin()) c.appendChild(crear('p', 'avisos-nota', T('Como administrador, también te avisaremos de cada solicitud nueva para gestionar o retirar una ficha.')));
      else c.appendChild(casillaNovedades(sus));
      c.appendChild(boton(T('Desactivar avisos'), 'boton-texto', desactivar));
    } else if (Notification.permission === 'denied') {
      c = caja(T('Avisos bloqueados'),
        T('Has bloqueado los avisos de Backline en este móvil. Para recibirlos, permítelos en los ajustes del navegador o del móvil y vuelve aquí.'));
    } else {
      c = caja(T('Recibe un aviso cuando tus grupos publiquen algo'),
        T('Conciertos, discos, vídeos y noticias de los grupos que sigues. Como mucho uno al día por grupo, sin cuenta y nunca de noche.'));
      c.appendChild(boton(T('Activar avisos'), 'boton', activar));
    }
    if (texto) c.appendChild(crear('p', 'avisos-mensaje' + (esError ? ' error' : ''), texto));
    contenedor.appendChild(c);
  }

  function pintar(contenedor, texto, esError) {
    contenedorActual = contenedor;
    var mio = ++turno;
    if (!soportado()) {
      contenedor.textContent = '';
      // iPhone sin instalar: se explica cómo instalarla. Otros navegadores sin
      // avisos: no se muestra nada.
      if (esIphone() && !instalada()) contenedor.appendChild(instalarPrimero());
      return;
    }
    suscripcionActual().then(function (sus) {
      if (mio !== turno) return;
      pintarEstado(contenedor, sus, texto, esError);
    });
  }

  function pintarDeNuevo(texto, esError) {
    if (contenedorActual && contenedorActual.isConnected) pintar(contenedorActual, texto, esError);
  }

  // ---------- Campanita de la ficha ----------

  var mensajeCorto = null;
  var tiempoMensaje = null;

  function avisoBreve(texto) {
    if (!mensajeCorto) {
      mensajeCorto = crear('p', 'aviso-breve');
      mensajeCorto.setAttribute('role', 'status');
      document.body.appendChild(mensajeCorto);
    }
    mensajeCorto.textContent = texto;
    mensajeCorto.classList.add('visible');
    clearTimeout(tiempoMensaje);
    tiempoMensaje = setTimeout(function () { mensajeCorto.classList.remove('visible'); }, 2600);
  }

  // Solo se ve si sigues al grupo.
  function campanita(grupo) {
    var b = crear('button', 'campanita');
    b.type = 'button';
    function actualizar() {
      var sigo = Seguidos.sigo(grupo.id);
      var callado = Seguidos.silenciado(grupo.id);
      b.hidden = !sigo;
      b.innerHTML = callado ? ICONO_SILENCIO : ICONO;
      b.setAttribute('aria-pressed', String(callado));
      b.setAttribute('aria-label', T(callado ? 'Volver a recibir avisos de {grupo}' : 'Silenciar los avisos de {grupo}', { grupo: grupo.nombre }));
      b.title = callado ? T('Avisos silenciados') : T('Silenciar avisos');
    }
    b.addEventListener('click', function () {
      var callado = Seguidos.alternarSilencio(grupo.id);
      actualizar();
      avisoBreve(callado
        ? T('No recibirás avisos de {grupo}. Lo sigues siguiendo.', { grupo: grupo.nombre })
        : T('Volverás a recibir avisos de {grupo}.', { grupo: grupo.nombre }));
    });
    Seguidos.alCambiar(function () { if (b.isConnected) actualizar(); });
    actualizar();
    return b;
  }

  // ---------- Ofrecer los avisos al seguir el primer grupo ----------
  // Una sola vez por móvil: si dice «Ahora no», no se vuelve a preguntar
  // (siempre puede activarlos en Mis grupos).
  var CLAVE_OFRECIDO = 'backline.avisos-ofrecido';

  function yaOfrecido() {
    try { return localStorage.getItem(CLAVE_OFRECIDO) === '1'; } catch (e) { return true; }
  }

  function marcarOfrecido() {
    try { localStorage.setItem(CLAVE_OFRECIDO, '1'); } catch (e) { /* nada */ }
  }

  function ofrecer(grupo) {
    if (yaOfrecido() || ocupado || !soportado() || Notification.permission === 'denied') return;
    suscripcionActual().then(function (sus) {
      if (sus || yaOfrecido() || document.querySelector('.avisos-oferta')) return;
      marcarOfrecido();
      var hoja = crear('div', 'avisos-oferta');
      hoja.setAttribute('role', 'dialog');
      hoja.setAttribute('aria-live', 'polite');
      var icono = crear('span', 'avisos-icono');
      icono.innerHTML = ICONO;
      hoja.appendChild(icono);
      hoja.appendChild(crear('p', 'avisos-oferta-texto', T('¿Te avisamos cuando {grupo} publique algo o anuncie un concierto?', { grupo: grupo.nombre })));
      var botones = crear('div', 'avisos-oferta-botones');
      function cerrar() { if (hoja.parentNode) hoja.parentNode.removeChild(hoja); }
      botones.appendChild(boton(T('Ahora no'), 'boton-secundario', cerrar));
      var si = boton(T('Activar avisos'), 'boton', function () {
        cerrar();
        activar();
        avisoBreve(T('Activando avisos…'));
      });
      si.disabled = false;
      botones.appendChild(si);
      hoja.appendChild(botones);
      document.body.appendChild(hoja);
    });
  }

  // ---------- Tarjeta de Mi panel (grupos) ----------
  // Solo si este móvil no tiene los avisos: así el grupo se entera de cuándo
  // se aprueba algo y de las novedades de Backline.
  function tarjetaPanel(contenedor) {
    if (!soportado()) {
      if (esIphone() && !instalada()) contenedor.appendChild(instalarPrimero());
      return;
    }
    suscripcionActual().then(function (sus) {
      if (sus || !contenedor.isConnected || Notification.permission === 'denied') return;
      // Al activarlos, este recuadro pasa a decir «Avisos activados».
      contenedorActual = contenedor;
      contenedor.textContent = '';
      var c = caja(T('Activa los avisos en este móvil'),
        T('Te avisaremos cuando se apruebe algo de tu ficha, de las novedades de Backline para grupos y de lo que publiquen los grupos que sigues. Nunca de noche.'));
      c.open = true;
      c.appendChild(boton(T('Activar avisos'), 'boton', activar));
      contenedor.appendChild(c);
    });
  }

  // ---------- Arranque ----------

  Seguidos.alCambiar(alCambiarSeguidos);
  // Al entrar o salir con una cuenta: se repasa de quién es el móvil.
  Nube.alCambiarCuenta(function () {
    alCambiarSeguidos();
    if (!ocupado) pintarDeNuevo('');
  });

  // Al abrir la app (con la sesión ya cargada), se repasa que Supabase tenga
  // la lista al día.
  Nube.listo.then(suscripcionActual).then(function (sus) {
    if (sus) return enviarLista(sus, false);
  }).catch(function () { /* sin conexión: ya se enviará */ });

  // Al tocar un aviso con la app ya abierta, sw.js pide ir a esa pantalla.
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.tipo === 'abrir' && typeof d.ruta === 'string' && /^#\/[a-z0-9/_-]*$/i.test(d.ruta)) {
        location.hash = d.ruta;
      }
    });
  }

  window.Avisos = {
    pintar: function (contenedor) { pintar(contenedor, '', false); },
    campanita: campanita,
    ofrecer: ofrecer,
    tarjetaPanel: tarjetaPanel,
    breve: avisoBreve
  };
})();
