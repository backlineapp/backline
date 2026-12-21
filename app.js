// backline — el backstage de tus grupos favoritos.
// Lee grupos.json y muestra las pantallas: Inicio, Explorar, Conciertos,
// Mis grupos, Ficha de grupo, Concierto, Novedad, ¿Es tu grupo?, Acceso, Panel
// y Kit para grupos.
// La lista de grupos seguidos la gestiona seguidos.js; los conciertos,
// conciertos.js; los discos, vídeos y noticias publicados, novedades.js; el acceso, "¿Es tu grupo?" y el panel, panel.js; los avisos al móvil,
// avisos.js; instalar la app en el móvil, instalar.js; el kit para grupos, kit.js; Supabase, nube.js;
// la comunidad y provincia de cada grupo (filtro por zona), zonas.js.

(function () {
  'use strict';

  // Familias de estilo del filtro. Cada grupo aparece en todas las familias
  // cuyo patrón encaje con su texto de estilos (sin mayúsculas ni tildes).
  var FAMILIAS = [
    { nombre: 'Post-rock', patron: /post-?rock/ },
    { nombre: 'Prog', patron: /prog|canterbury/ },
    { nombre: 'Post-metal', patron: /post-?metal/ },
    { nombre: 'Math rock', patron: /math/ },
    { nombre: 'Stoner', patron: /stoner|desert rock/ },
    { nombre: 'Grunge', patron: /grunge/ },
    { nombre: 'Alternativo', patron: /alternativ/ },
    { nombre: T('Psicodelia'), patron: /psicodel|psicadel|psych|kraut|space rock|acid/ },
    { nombre: 'Shoegaze', patron: /shoegaze|blackgaze|dream pop/ },
    { nombre: 'Doom', patron: /doom/ },
    { nombre: 'Sludge', patron: /sludge/ },
    // "Post-metal" y "post-black" tienen su propia familia; aquí no cuentan.
    { nombre: 'Heavy/Metal', patron: /metal|heavy|djent|black|death|hard rock/, quitar: /post-?(metal|black)/g },
    { nombre: 'Thrash/Speed', patron: /thrash|speed metal|crossover/, quitar: /crossover prog/g },
    { nombre: 'Death metal', patron: /death|grind/ },
    // "Blackgaze" va con Shoegaze y "post-black" con Post-metal.
    { nombre: 'Black metal', patron: /black/, quitar: /post-?black|blackgaze/g },
    { nombre: T('Power/Sinfónico'), patron: /power metal|metal sinfonico|symphonic metal|metal gotico|gothic metal/ },
    { nombre: 'Post-hardcore / Screamo', patron: /post-?hardcore|screamo/ }
  ];

  // Enlaces permitidos, en el orden en que se muestran.
  var ENLACES = [
    { campo: 'bandcamp', texto: 'Bandcamp' },
    { campo: 'spotify', texto: 'Spotify' },
    { campo: 'apple_music', texto: 'Apple Music' },
    { campo: 'youtube', texto: 'YouTube' },
    { campo: 'web', texto: 'Web' }
  ];

  // Icono de cada enlace en la ficha.
  var ICONOS = { bandcamp: '♪', spotify: '♫', apple_music: '♬', youtube: '▷', web: '◎' };

  // Palabras que no cuentan para las iniciales: "El Altar del Holocausto" -> "AH".
  var PALABRAS_VACIAS = /^(el|la|los|las|lo|de|del|y|the|of|and|a)$/i;

  // Nunca se enlaza a redes sociales, aunque llegaran en los datos. Al
  // publicar, la app avisa y no deja usar estos enlaces. La misma lista está
  // en supabase/6-novedades.sql: si se cambia aquí, cambiarla allí.
  var REDES_SOCIALES = [
    { nombre: 'Facebook', patron: /(^|\.)(facebook\.com|fb\.com|fb\.me|fb\.watch)$/ },
    { nombre: 'Instagram', patron: /(^|\.)(instagram\.com|instagr\.am)$/ },
    { nombre: 'X', patron: /(^|\.)(x\.com|twitter\.com|t\.co)$/ },
    { nombre: 'TikTok', patron: /(^|\.)tiktok\.com$/ },
    { nombre: 'Threads', patron: /(^|\.)threads\.(net|com)$/ },
    { nombre: 'Snapchat', patron: /(^|\.)snapchat\.com$/ },
    { nombre: 'Bluesky', patron: /(^|\.)bsky\.app$/ },
    { nombre: 'LinkedIn', patron: /(^|\.)linkedin\.com$/ },
    { nombre: 'Pinterest', patron: /(^|\.)pinterest\.com$/ },
    { nombre: 'VK', patron: /(^|\.)vk\.com$/ }
  ];

  // Dirección pública de la app: la que se comparte (también desde la app de las tiendas).
  var DIRECCION = 'https://backlinescene.com/';

  // Con cuántos grupos seguidos aparece el buscador de Mis grupos.
  var BUSCADOR_MIOS_DESDE = 8;

  // Lanzamientos que muestra Inicio de una vez; "Ver más" añade otros tantos.
  var POR_TANDA = 30;

  // Filtros de Inicio y lo que dice cada uno cuando no hay nada que enseñar.
  var FILTROS_INICIO = [
    { valor: 'todo', nombre: T('Todo'), vacio: T('Tus grupos aún no han publicado nada') },
    { valor: 'disco', nombre: T('Discos'), vacio: T('Tus grupos aún no han publicado discos') },
    { valor: 'video', nombre: T('Vídeos'), vacio: T('Tus grupos aún no han publicado vídeos') },
    { valor: 'noticia', nombre: T('Noticias'), vacio: T('Tus grupos aún no han publicado noticias') },
    { valor: 'concierto', nombre: T('Conciertos'), vacio: T('Tus grupos no tienen conciertos anunciados') }
  ];
  // Donde se guarda en el móvil el último filtro elegido en Inicio.
  var CLAVE_INICIO = 'backline-inicio';

  // Nombre de cada pantalla, para el botón de volver desde la ficha, un concierto o una novedad.
  var NOMBRES = {
    inicio: T('Inicio'), explorar: T('Explorar'), conciertos: T('Conciertos'), 'mis-grupos': T('Mis grupos'),
    acceso: T('Acceso'), panel: T('Mi panel'), sobre: T('Sobre Backline'),
    'lo-mejor': window.LoMejor ? T('Lo mejor de {anio}', { anio: LoMejor.ANIO }) : 'Lo mejor'
  };

  // Pantallas de detalle (se vuelve de ellas a la pantalla de origen) y
  // pestaña de la barra que se ilumina en las que no son pestaña.
  var DETALLES = { ficha: true, concierto: true, novedad: true };
  var PESTANA_DE = { acceso: 'mis-grupos', panel: 'mis-grupos', sobre: 'mis-grupos', 'lo-mejor': 'explorar' };
  // "¿Es tu grupo?" cuelga de la ficha: no cambia la pantalla de origen.
  var DE_LA_FICHA = { gestionar: true };

  var grupos = [];
  // País elegido (paises.js). null si aún falta elegirlo en el arranque.
  var pais = Pais.actual();
  // Pinta el país en la cabecera (se define junto al selector de país).
  var pintarCabeceraPais = function () {};
  // Filtros de Explorar. zona: '' (todo el país), 'c:Andalucía' (una
  // comunidad; en Portugal, un distrito) o 'p:Cádiz' (una provincia).
  // La zona se recuerda en el móvil, aparte para cada país.
  var CLAVE_ZONA = 'backline-zona';
  var estado = { texto: '', familia: null, zona: '', orden: 'az' };

  // Grupos con conciertos próximos (se llena cuando se piden).
  var gruposConConcierto = {};
  var conciertosListos = false;
  // Cuántos lanzamientos se ven ahora mismo en Inicio.
  var visiblesInicio = POR_TANDA;
  // Posición de la lista en cada pantalla, para volver al mismo sitio.
  var scrolls = { inicio: 0, explorar: 0, conciertos: 0, 'mis-grupos': 0 };
  // Pantalla desde la que se abrió la ficha o el concierto ('inicio', 'explorar'... o null).
  var origen = null;
  var pantallaActual = null;
  // Discos, vídeos, noticias y próximos conciertos publicados por los grupos
  // que sigo (la última respuesta de Supabase), para pintar Inicio al momento
  // al volver. "listas" y "fechasListas": si ya ha respondido Supabase.
  var datosInicio = { grupos: '', novedades: [], fechas: [], listas: false, fechasListas: false };
  // Filtro elegido en Inicio y si se ocultan los discos de Bandcamp. Se
  // recuerda en el móvil; la primera vez: Todo, con el interruptor apagado.
  var filtroInicio = leerFiltroInicio();
  var turnoInicio = 0;
  var turnoFicha = 0;

  var el = {
    inicio: document.getElementById('pantalla-inicio'),
    listaInicio: document.getElementById('lista-inicio'),
    controlesInicio: document.getElementById('controles-inicio'),
    filtrosInicio: document.getElementById('filtros-inicio'),
    soloGrupos: document.getElementById('solo-grupos'),
    verMas: document.getElementById('ver-mas'),
    sinGruposInicio: document.getElementById('sin-grupos-inicio'),
    pestanaInicio: document.getElementById('pestana-inicio'),
    explorar: document.getElementById('pantalla-explorar'),
    conciertos: document.getElementById('pantalla-conciertos'),
    listaConciertos: document.getElementById('lista-conciertos'),
    concierto: document.getElementById('pantalla-concierto'),
    contenidoConcierto: document.getElementById('concierto'),
    novedad: document.getElementById('pantalla-novedad'),
    contenidoNovedad: document.getElementById('novedad'),
    acceso: document.getElementById('pantalla-acceso'),
    contenidoAcceso: document.getElementById('acceso'),
    panel: document.getElementById('pantalla-panel'),
    contenidoPanel: document.getElementById('panel'),
    kit: document.getElementById('pantalla-kit'),
    loMejor: document.getElementById('pantalla-lo-mejor'),
    contenidoLoMejor: document.getElementById('lo-mejor'),
    tarjetaLoMejor: document.getElementById('tarjeta-lo-mejor'),
    sobre: document.getElementById('pantalla-sobre'),
    atajoApoyo: document.getElementById('atajo-apoyo'),
    contenidoSobre: document.getElementById('sobre'),
    contenidoKit: document.getElementById('kit'),
    gestionar: document.getElementById('pantalla-gestionar'),
    contenidoGestionar: document.getElementById('gestionar'),
    pestanaConciertos: document.getElementById('pestana-conciertos'),
    enlaceAcceso: document.getElementById('enlace-acceso'),
    pieInstalar: document.getElementById('pie-instalar'),
    enlaceInstalar: document.getElementById('enlace-instalar'),
    misGrupos: document.getElementById('pantalla-mis-grupos'),
    ficha: document.getElementById('pantalla-ficha'),
    buscador: document.getElementById('buscador'),
    filtros: document.getElementById('filtros'),
    contador: document.getElementById('contador'),
    zona: document.getElementById('zona'),
    zonaBoton: document.getElementById('zona-boton'),
    zonaTexto: document.getElementById('zona-texto'),
    lista: document.getElementById('lista'),
    ordenExplorar: document.getElementById('orden-explorar'),
    contadorMios: document.getElementById('contador-mis-grupos'),
    buscadorMios: document.getElementById('buscador-mis-grupos'),
    cajaBuscadorMios: document.getElementById('caja-buscador-mis-grupos'),
    listaMios: document.getElementById('lista-mis-grupos'),
    sinGrupos: document.getElementById('sin-grupos'),
    avisosMios: document.getElementById('avisos-mis-grupos'),
    pestanaExplorar: document.getElementById('pestana-explorar'),
    pestanaMisGrupos: document.getElementById('pestana-mis-grupos'),
    puntoMisGrupos: document.getElementById('punto-mis-grupos'),
    contenidoFicha: document.getElementById('ficha'),
    volver: document.querySelectorAll('button.volver'),
    aviso: document.getElementById('aviso'),
    arranque: document.getElementById('arranque'),
    bienvenida: document.getElementById('bienvenida'),
    bienvenidaEntrar: document.getElementById('bienvenida-entrar')
  };

  // ---------- Utilidades ----------

  // Pasa a minúsculas y quita tildes: "Canción" -> "cancion".
  function normalizar(texto) {
    return String(texto || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .trim();
  }

  function crear(etiqueta, clase, texto) {
    var nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto != null) nodo.textContent = texto;
    return nodo;
  }

  function familiasDe(estilos) {
    var base = normalizar(estilos);
    return FAMILIAS.filter(function (f) {
      var texto = f.quitar ? base.replace(f.quitar, '') : base;
      return f.patron.test(texto);
    }).map(function (f) { return f.nombre; });
  }

  // Separa "Disco A (2020), Disco B (2018, directo)" en una lista.
  // Solo corta en comas o punto y coma que van justo después de un paréntesis
  // cerrado, para no partir títulos que llevan comas.
  function separarDiscos(texto) {
    var discos = [];
    var actual = '';
    var nivel = 0;
    texto = String(texto || '');
    for (var i = 0; i < texto.length; i++) {
      var c = texto[i];
      if (c === '(') nivel++;
      if (c === ')') nivel = Math.max(0, nivel - 1);
      if ((c === ',' || c === ';') && nivel === 0 && /\)\s*$/.test(actual)) {
        discos.push(actual.trim());
        actual = '';
        continue;
      }
      actual += c;
    }
    if (actual.trim()) discos.push(actual.trim());
    return discos;
  }

  // Nombre de la red social de un enlace ("Instagram"...) o '' si no es de ninguna.
  function redSocial(url) {
    var sitio;
    try { sitio = new URL(url).hostname.toLowerCase().replace(/\.$/, ''); } catch (e) { return ''; }
    for (var i = 0; i < REDES_SOCIALES.length; i++) {
      if (REDES_SOCIALES[i].patron.test(sitio)) return REDES_SOCIALES[i].nombre;
    }
    return '';
  }

  function urlPermitida(url) {
    try {
      var u = new URL(url);
      return (u.protocol === 'https:' || u.protocol === 'http:') && !redSocial(url);
    } catch (e) {
      return false;
    }
  }

  // Forma de comparar dos enlaces al mismo disco ("https://www.x.com/a/" = "http://x.com/a").
  function mismoEnlace(url) {
    try {
      var u = new URL(url);
      return u.hostname.toLowerCase().replace(/^www\./, '') + u.pathname.replace(/\/+$/, '').toLowerCase();
    } catch (e) {
      return '';
    }
  }

  function iniciales(nombre) {
    var palabras = String(nombre || '')
      .split(/\s+/)
      .map(function (p) { return p.replace(/[^0-9A-Za-zÀ-ÖØ-öø-ÿ]/g, ''); })
      .filter(Boolean);
    var utiles = palabras.filter(function (p) { return !PALABRAS_VACIAS.test(p); });
    if (!utiles.length) utiles = palabras;
    return utiles.slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase() || '?';
  }

  // Bandcamp sirve la misma portada en varios tamaños según el número final
  // de la dirección: _16 es la grande (700 px), _2 una mediana (350 px)
  // y _7 una pequeña (160 px).
  function portadaTamano(url, numero) {
    return /bcbits\.com\/img\/a\d+_\d+\.jpg$/.test(url) ? url.replace(/_\d+\.jpg$/, '_' + numero + '.jpg') : url;
  }

  function cuadroIniciales(grupo, clase) {
    var caja = crear('div', 'portada iniciales' + (clase ? ' ' + clase : ''), iniciales(grupo.nombre));
    caja.setAttribute('aria-hidden', 'true');
    return caja;
  }

  // Portada enlazada directamente desde Bandcamp (no se guarda en la app).
  // Si no carga, se prueba el tamaño grande y, si tampoco, la alternativa
  // (iniciales del grupo o una nota musical).
  function imagenPortada(grupo, opciones) {
    return imagen(grupo.portada, opciones);
  }

  function imagen(original, opciones) {
    if (!original || !urlPermitida(original)) return opciones.alternativa();
    var img = document.createElement('img');
    img.className = opciones.clase || '';
    img.alt = opciones.alt || '';
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    if (opciones.perezosa) img.loading = 'lazy';
    img.src = opciones.pequena ? portadaTamano(original, 7)
      : opciones.mediana ? portadaTamano(original, 2)
      : original;
    img.addEventListener('error', function () {
      if (img.src !== original) {
        img.src = original;
      } else if (img.parentNode) {
        img.parentNode.replaceChild(opciones.alternativa(), img);
      }
    });
    return img;
  }

  // "ECOS (2026)" -> { titulo: "ECOS", detalle: "2026" }
  function partirDisco(texto) {
    var m = /^(.*\S)\s*\(([^()]*)\)\s*$/.exec(texto);
    return m ? { titulo: m[1], detalle: m[2] } : { titulo: texto, detalle: '' };
  }

  function anioDe(texto) {
    var m = /(\d{4})/.exec(texto);
    return m ? parseInt(m[1], 10) : 0;
  }

  // ¿Tiene el grupo su discografía en lista (con portadas)?
  function tieneLista(grupo) {
    return Array.isArray(grupo.discos) && grupo.discos.length > 0;
  }

  // Lanzamientos de un grupo, de más nuevo a más antiguo. Si el grupo no
  // tiene lista, se sacan del texto de "discografia" (sin portada ni enlace).
  // Con el mismo año se respeta el orden de la lista original.
  function lanzamientosDe(grupo) {
    var lista = tieneLista(grupo)
      ? grupo.discos.map(function (d) {
        return { titulo: d.titulo, anio: anioDe(d.anio), tipo: d.tipo, enlace: d.enlace, portada: d.portada };
      })
      : separarDiscos(grupo.discografia).map(function (texto) {
        var partes = partirDisco(texto);
        return { titulo: partes.titulo, anio: anioDe(partes.detalle) };
      });
    return lista
      .map(function (d, i) { d.grupo = grupo; d.orden = i; return d; })
      .sort(function (a, b) { return (b.anio - a.anio) || (a.orden - b.orden); });
  }

  // Cuadro con una nota musical cuando un disco no tiene portada.
  function nota() {
    var n = crear('div', 'portada iniciales nota', '♪');
    n.setAttribute('aria-hidden', 'true');
    return n;
  }

  // Portada de un lanzamiento, en tamaño mediano para las cuadrículas.
  function portadaLanzamiento(d) {
    return imagen(d.portada, { clase: 'portada', mediana: true, perezosa: true, alternativa: nota });
  }

  // ---------- Compartir ----------

  // Abre el menú de compartir del móvil (WhatsApp, Telegram...). Si el
  // navegador no lo tiene, copia el enlace y lo dice abajo.
  function compartir(titulo, texto, ruta) {
    var url = DIRECCION + ruta;
    if (navigator.share) {
      navigator.share({ title: titulo, text: texto, url: url }).catch(function () { /* cancelado: nada */ });
      return;
    }
    copiar(url).then(function () {
      Avisos.breve(T('Enlace copiado. Ya puedes pegarlo donde quieras.'));
    }, function () {
      Avisos.breve(T('No se ha podido copiar el enlace: {url}', { url: url }));
    });
  }

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto);
    return new Promise(function (resolver, fallar) {
      var area = document.createElement('textarea');
      area.value = texto;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      area.remove();
      if (ok) resolver(); else fallar();
    });
  }

  var ICONO_COMPARTIR = '<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true">' +
    '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // Botón cuadrado con el icono de compartir, junto a Seguir y la campanita.
  function botonCompartir(grupo) {
    var b = crear('button', 'campanita compartir');
    b.type = 'button';
    b.innerHTML = ICONO_COMPARTIR;
    b.setAttribute('aria-label', T('Compartir la ficha de {grupo}', { grupo: grupo.nombre }));
    b.title = T('Compartir');
    b.addEventListener('click', function () {
      compartir(grupo.nombre + ' · Backline',
        T('{grupo} en Backline, el backstage de tus grupos favoritos.', { grupo: grupo.nombre + (grupo.estilos ? ' (' + grupo.estilos + ')' : '') }),
        'grupo/' + encodeURIComponent(grupo.id));
    });
    return b;
  }

  // Enlace que abre fuera de la app, en una pestaña nueva.
  function enlaceExterno(url, clase) {
    var a = crear('a', clase);
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  // ---------- Pantalla de arranque ----------

  // ¿Es la primera vez? Si no ha visto la bienvenida y no sigue a nadie.
  function esPrimeraVez() {
    try { return !localStorage.getItem('backline.bienvenida'); } catch (e) { return false; }
  }

  function marcarBienvenidaVista() {
    try { localStorage.setItem('backline.bienvenida', '1'); } catch (e) { /* sin permiso */ }
  }

  // Al quitar el arranque, si es la primera vez se muestra la bienvenida.
  function quitarArranque() {
    var a = el.arranque;
    // Mientras se elige el país, el arranque no se quita.
    if (!pais || !a || a.classList.contains('saliendo') || a.classList.contains('eligiendo')) return;
    a.classList.add('saliendo');
    setTimeout(function () {
      a.hidden = true;
      var sigoAlguno = grupos.some(function (g) { return Seguidos.sigo(g.id); });
      // Quien llega con el enlace de una ficha o del kit va directo a esa
      // pantalla, sin bienvenida: viene a ver ese grupo.
      var llegaConEnlace = /^#\/(grupo|kit)\//.test(location.hash);
      if (esPrimeraVez() && !sigoAlguno && !llegaConEnlace && el.bienvenida) {
        el.bienvenida.hidden = false;
      } else {
        Instalar.alEntrar();
      }
    }, 400);
  }

  // Cerrar la bienvenida y pasar a Explorar.
  function cerrarBienvenida() {
    marcarBienvenidaVista();
    if (!el.bienvenida) return;
    el.bienvenida.classList.add('saliendo');
    setTimeout(function () {
      el.bienvenida.hidden = true;
      // Si llegó con el enlace de una ficha (o del kit de un grupo), se queda
      // en esa pantalla. Solo se va a Explorar si no traía ninguna.
      if (!location.hash || location.hash === '#/') location.hash = '#/explorar';
      Instalar.alEntrar();
    }, 400);
  }

  if (el.bienvenidaEntrar) {
    el.bienvenidaEntrar.addEventListener('click', cerrarBienvenida);
  }

  if (el.arranque) {
    el.arranque.addEventListener('click', quitarArranque);
    el.arranque.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') quitarArranque();
    });
  }

  // Con el país ya elegido: el arranque se va solo a los 2,6 s (o al tocarlo).
  // Los textos se cargan en el idioma del país al abrir la app. Si se acaba
  // de elegir un país con otro idioma, se abre de nuevo (una vez) y, al
  // volver, el arranque no se repite.
  var CLAVE_RECIEN = 'backline.recien-elegido';
  function recargarSiCambiaIdioma() {
    var p = Pais.actual();
    if (!p || p.idioma === T.idioma) return false;
    try { sessionStorage.setItem(CLAVE_RECIEN, '1'); } catch (e) { /* sin permiso: se verá el arranque otra vez */ }
    location.replace(location.href);
    return true;
  }
  function recienElegido() {
    try {
      if (!sessionStorage.getItem(CLAVE_RECIEN)) return false;
      sessionStorage.removeItem(CLAVE_RECIEN);
      return true;
    } catch (e) { return false; }
  }

  function arrancar() {
    if (el.arranque && recienElegido()) quitarArranque();
    else if (el.arranque) setTimeout(quitarArranque, 2600);
    else Instalar.alEntrar();
  }

  // Selector de país: logo y un «pase de backstage» por país. Sale la primera
  // vez (si hay más de un país) y al tocar el país en la cabecera (cambio:
  // true), con una × para cerrarlo sin cambiar nada.
  function mostrarSelectorPais(cambio) {
    var a = el.arranque;
    var lema = document.getElementById('arranque-lema');
    var pista = document.getElementById('arranque-pista');
    var caja = document.getElementById('arranque-paises');
    var botones = document.getElementById('arranque-botones');
    var cerrar = document.getElementById('arranque-cerrar');
    if (!a || !caja || !botones) { Pais.elegir('es'); pais = Pais.actual(); cargarGrupos(); arrancar(); return; }
    a.hidden = false;
    a.classList.remove('saliendo');
    a.classList.add('eligiendo');
    a.removeAttribute('role');
    a.removeAttribute('tabindex');
    a.removeAttribute('aria-label');
    if (lema) lema.hidden = true;
    if (pista) pista.hidden = true;
    botones.textContent = '';
    Pais.lista().forEach(function (p) {
      var b = crear('button', 'pase pase-' + p.color);
      b.type = 'button';
      b.lang = p.idioma;
      b.setAttribute('aria-label', p.nombre);
      if (cambio && pais && pais.codigo === p.codigo) b.classList.add('pase-actual');
      // Pase en vertical: ranura del cordón, nombre del país y banda «All access».
      var cuerpo = crear('span', 'pase-cuerpo');
      cuerpo.appendChild(crear('span', 'pase-nombre', p.nombre));
      b.appendChild(cuerpo);
      b.appendChild(crear('span', 'pase-banda', 'ALL ACCESS'));
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (cambio) {
          if (pais && pais.codigo === p.codigo) { cerrarSelectorPais(); return; }
          // Otro país: se guarda y se abre la app de nuevo, desde el principio.
          if (Pais.elegir(p.codigo)) location.replace(location.pathname + location.search);
          return;
        }
        if (!Pais.elegir(p.codigo)) return;
        // País en otro idioma: se abre de nuevo para cargar sus textos.
        if (recargarSiCambiaIdioma()) return;
        pais = Pais.actual();
        a.classList.remove('eligiendo');
        cargarGrupos();
        quitarArranque();
      });
      botones.appendChild(b);
    });
    if (cerrar) {
      cerrar.hidden = !cambio;
      cerrar.onclick = function (e) { e.stopPropagation(); cerrarSelectorPais(); };
    }
    if (cambio) {
      // Tecla Escape: cerrar sin cambiar.
      document.addEventListener('keydown', function alPulsar(e) {
        if (e.key !== 'Escape') return;
        document.removeEventListener('keydown', alPulsar);
        if (a.classList.contains('eligiendo')) cerrarSelectorPais();
      });
    }
    caja.hidden = false;
  }

  // Cerrar el selector abierto desde la cabecera, sin cambiar de país.
  function cerrarSelectorPais() {
    var a = el.arranque;
    a.classList.add('saliendo');
    setTimeout(function () {
      a.hidden = true;
      a.classList.remove('saliendo', 'eligiendo');
      document.getElementById('arranque-paises').hidden = true;
      document.getElementById('arranque-cerrar').hidden = true;
      var lema = document.getElementById('arranque-lema');
      var pista = document.getElementById('arranque-pista');
      if (lema) lema.hidden = false;
      if (pista) pista.hidden = false;
    }, 400);
  }

  // País en la cabecera (ES, PT…): solo si hay más de un país.
  (function () {
    var boton = document.getElementById('pais-boton');
    if (!boton) return;
    function pintar() {
      if (!pais || Pais.lista().length < 2) { boton.hidden = true; return; }
      document.getElementById('pais-codigo').textContent = pais.codigo.toUpperCase();
      boton.setAttribute('aria-label', T('País: {pais}. Cambiar de país', { pais: pais.nombre }));
      boton.hidden = false;
    }
    boton.addEventListener('click', function () { mostrarSelectorPais(true); });
    pintarCabeceraPais = pintar;
    pintar();
  })();

  // "Instalar la app" al pie de Mis grupos. Si ya está instalada, no se ve.
  el.pieInstalar.hidden = Instalar.instalada();
  el.enlaceInstalar.addEventListener('click', function () { Instalar.mostrar(); });

  // ---------- Lo de Bandcamp junto a lo publicado en Backline ----------

  // Mezcla los lanzamientos de grupos.json (Bandcamp) de un grupo con lo que
  // ha publicado desde "Mi panel" (pubs: discos, vídeos y noticias).
  // Un disco publicado con el mismo enlace que uno de Bandcamp (o, si el grupo
  // solo tiene la discografía en texto, con el mismo título) sale una sola
  // vez: el publicado, que trae fecha exacta.
  // Cada elemento: { clave, orden, grupo, disco (de Bandcamp) | pub }.
  function mezclar(grupo, pubs) {
    var discos = pubs.filter(function (p) { return p.tipo === 'disco'; });
    var enlaces = discos.map(function (p) { return mismoEnlace(p.enlace); }).filter(Boolean);
    var titulos = discos.map(function (p) { return normalizar(p.titulo); });
    var lista = [];
    lanzamientosDe(grupo).forEach(function (d) {
      if (d.enlace && enlaces.indexOf(mismoEnlace(d.enlace)) !== -1) return;
      if (!tieneLista(grupo) && titulos.indexOf(normalizar(d.titulo)) !== -1) return;
      // De Bandcamp solo se sabe el año: va detrás de lo publicado ese mismo año.
      lista.push({ clave: d.anio ? d.anio + '-00' : '', orden: d.orden, grupo: grupo, disco: d });
    });
    pubs.forEach(function (p) {
      lista.push({ clave: Novedades.claveOrden(p), orden: -1, grupo: grupo, pub: p });
    });
    return lista;
  }

  // Lo más reciente arriba. Mismo año en Bandcamp: primero lo más nuevo de
  // cada grupo, y luego por nombre de grupo.
  function ordenarMezcla(lista) {
    return lista.sort(function (a, b) {
      return (a.clave < b.clave ? 1 : a.clave > b.clave ? -1 : 0) || (a.orden - b.orden) ||
        a.grupo.nombre.localeCompare(b.grupo.nombre, 'es');
    });
  }

  function casilla(item, conGrupo) {
    if (item.concierto) return Conciertos.casilla(item.concierto, item.cuantas);
    return item.pub ? Novedades.tarjeta(item.pub, conGrupo) : tarjetaLanzamiento(item.disco, conGrupo);
  }

  // ---------- Pantalla Inicio ----------

  // Lo último de los grupos que sigo: discos de Bandcamp y lo que publican
  // en Backline (discos, vídeos, noticias y próximos conciertos), mezclado y
  // ordenado por fecha (lo más reciente arriba). Se ve de 30 en 30.
  // Se pinta al momento con lo que ya se sabe y, cuando responde Supabase,
  // otra vez con lo último publicado.
  function pintarInicio(sinPedir) {
    var mios = grupos.filter(function (g) { return Seguidos.sigo(g.id); });
    var ids = mios.map(function (g) { return g.id; }).join(',');
    if (datosInicio.grupos !== ids) {
      datosInicio = { grupos: ids, novedades: [], fechas: [], listas: false, fechasListas: false };
    }
    dibujarInicio(mios);
    if (sinPedir || !mios.length) return;
    var mio = ++turnoInicio;
    var pedidos = mios.map(function (g) { return g.id; });
    var alLlegar = function (cambio) {
      if (datosInicio.grupos !== ids) return;
      cambio();
      if (mio === turnoInicio && pantallaActual === 'inicio') dibujarInicio(mios);
    };
    Nube.novedades(pedidos).then(function (lista) {
      alLlegar(function () { datosInicio.novedades = lista; datosInicio.listas = true; });
    }, function () {
      // Sin conexión: Inicio se ve igual, con lo de Bandcamp.
      alLlegar(function () { datosInicio.listas = true; });
    });
    Nube.proximasFechas(pedidos).then(function (fechas) {
      alLlegar(function () { datosInicio.fechas = fechas; datosInicio.fechasListas = true; });
    }, function () {
      alLlegar(function () { datosInicio.fechasListas = true; });
    });
  }

  // Conciertos para Inicio: uno por publicación (una gira sale una vez, con
  // su próxima fecha), colocados por el día en que se publicaron.
  function conciertosInicio(fechas, mios) {
    var porId = {};
    mios.forEach(function (g) { porId[g.id] = g; });
    var porPublicacion = {};
    var lista = [];
    fechas.forEach(function (f) {
      var id = f.publicacion.id;
      if (porPublicacion[id]) { porPublicacion[id].cuantas++; return; }
      var grupo = porId[f.publicacion.grupo_id];
      if (!grupo) return;
      // Las fechas llegan ordenadas: la primera es la más próxima.
      porPublicacion[id] = { clave: f.publicacion.creado || '', orden: -1, grupo: grupo, concierto: f, cuantas: 1 };
      lista.push(porPublicacion[id]);
    });
    return lista;
  }

  // 'disco', 'video', 'noticia' o 'concierto'.
  function tipoInicio(item) {
    if (item.concierto) return 'concierto';
    return item.pub ? item.pub.tipo : 'disco';
  }

  function dibujarInicio(mios) {
    var porGrupo = {};
    datosInicio.novedades.forEach(function (p) { (porGrupo[p.grupo_id] = porGrupo[p.grupo_id] || []).push(p); });
    var todos = [];
    mios.forEach(function (g) { todos = todos.concat(mezclar(g, porGrupo[g.id] || [])); });
    todos = todos.concat(conciertosInicio(datosInicio.fechas, mios)).filter(function (item) {
      if (filtroInicio.soloGrupos && item.disco) return false;
      return filtroInicio.tipo === 'todo' || tipoInicio(item) === filtroInicio.tipo;
    });
    ordenarMezcla(todos);

    el.listaInicio.textContent = '';
    el.sinGruposInicio.hidden = mios.length > 0;
    el.controlesInicio.hidden = !mios.length;
    el.listaInicio.hidden = !mios.length;
    pintarFiltrosInicio();

    if (mios.length && !todos.length) {
      el.listaInicio.appendChild(crear('li', 'vacio', mensajeVacioInicio()));
    }

    var trozo = document.createDocumentFragment();
    var visibles = todos.slice(0, visiblesInicio);

    // Agrupar items consecutivos del mismo grupo y mismo día.
    // La clave de agrupación es grupo.id + los primeros 10 chars de la clave
    // de orden (YYYY-MM-DD). Los discos de Bandcamp (clave "2024-00") no se
    // agrupan porque no tienen día exacto.
    var i = 0;
    while (i < visibles.length) {
      var item = visibles[i];
      var dia = item.clave.slice(0, 10);
      var agrupable = dia.length === 10 && dia.charAt(7) !== '0'; // tiene día real

      // Contar cuántos items seguidos son del mismo grupo y mismo día.
      var j = i + 1;
      if (agrupable) {
        while (j < visibles.length &&
               visibles[j].grupo.id === item.grupo.id &&
               visibles[j].clave.slice(0, 10) === dia) {
          j++;
        }
      }

      if (j - i >= 2 && agrupable) {
        // Grupo de 2+: envolver en un contenedor con cabecera.
        var li = crear('li', 'grupo-dia');
        var cab = crear('a', 'grupo-dia-cabecera', item.grupo.nombre);
        cab.href = '#/grupo/' + encodeURIComponent(item.grupo.id);
        li.appendChild(cab);
        var sub = crear('ul', 'rejilla grupo-dia-lista');
        for (var k = i; k < j; k++) {
          var c = casilla(visibles[k], false); // sin repetir el nombre del grupo
          if (c) sub.appendChild(c);
        }
        li.appendChild(sub);
        trozo.appendChild(li);
      } else {
        var c2 = casilla(item, true);
        if (c2) trozo.appendChild(c2);
      }
      i = j;
    }

    el.listaInicio.appendChild(trozo);
    el.verMas.hidden = todos.length <= visiblesInicio;
  }

  // Mensaje cuando el filtro elegido no tiene nada (o aún no ha respondido Supabase).
  function mensajeVacioInicio() {
    var tipo = filtroInicio.tipo;
    var esperando = tipo === 'concierto' ? !datosInicio.fechasListas
      : tipo === 'todo' ? !datosInicio.listas || !datosInicio.fechasListas
      : !datosInicio.listas;
    if (esperando) return T('Cargando…');
    var op = FILTROS_INICIO.filter(function (f) { return f.valor === tipo; })[0] || FILTROS_INICIO[0];
    // Solo los discos pueden venir de Bandcamp: con el interruptor, se aclara.
    return op.vacio + (filtroInicio.soloGrupos && (tipo === 'todo' || tipo === 'disco') ? T(' en Backline.') : '.');
  }

  function pintarFiltrosInicio() {
    el.filtrosInicio.textContent = '';
    FILTROS_INICIO.forEach(function (op) {
      var b = crear('button', 'filtro', op.nombre);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(filtroInicio.tipo === op.valor));
      b.addEventListener('click', function () {
        if (filtroInicio.tipo === op.valor) return;
        filtroInicio.tipo = op.valor;
        cambiarFiltroInicio();
      });
      el.filtrosInicio.appendChild(b);
    });
    el.soloGrupos.checked = filtroInicio.soloGrupos;
  }

  function cambiarFiltroInicio() {
    guardarFiltroInicio();
    visiblesInicio = POR_TANDA;
    pintarInicio(true);
  }

  function leerFiltroInicio() {
    var guardado = {};
    try { guardado = JSON.parse(localStorage.getItem(CLAVE_INICIO)) || {}; } catch (e) { /* sin permiso: lo de siempre */ }
    var valido = FILTROS_INICIO.some(function (f) { return f.valor === guardado.tipo; });
    return { tipo: valido ? guardado.tipo : 'todo', soloGrupos: guardado.soloGrupos === true };
  }

  function guardarFiltroInicio() {
    try { localStorage.setItem(CLAVE_INICIO, JSON.stringify(filtroInicio)); } catch (e) { /* sin permiso para guardar: no pasa nada */ }
  }

  // Casilla de la cuadrícula de discos. En la ficha toda la casilla abre el
  // enlace; en Inicio, la portada abre el enlace y el nombre lleva a la ficha.
  function tarjetaLanzamiento(d, conGrupo) {
    var li = crear('li', 'lanzamiento ' + d.grupo._acento);
    var enlace = d.enlace && urlPermitida(d.enlace) ? d.enlace : null;
    var caja = conGrupo ? li : (enlace ? enlaceExterno(enlace, 'lanzamiento-enlace') : li);

    var portada = portadaLanzamiento(d);
    if (conGrupo && enlace) {
      var a = enlaceExterno(enlace, 'lanzamiento-portada');
      a.setAttribute('aria-label', T('Escuchar {titulo} de {grupo}', { titulo: d.titulo, grupo: d.grupo.nombre }));
      a.appendChild(portada);
      caja.appendChild(a);
    } else {
      var marco = crear('div', 'lanzamiento-portada');
      marco.appendChild(portada);
      caja.appendChild(marco);
    }

    caja.appendChild(crear('div', 'lanzamiento-titulo', d.titulo));
    if (conGrupo) {
      var g = crear('a', 'lanzamiento-grupo', d.grupo.nombre);
      g.href = '#/grupo/' + encodeURIComponent(d.grupo.id);
      caja.appendChild(g);
    }
    if (d.anio) caja.appendChild(crear('div', 'lanzamiento-anio', String(d.anio)));

    if (caja !== li) li.appendChild(caja);
    return li;
  }

  // ---------- Pantalla 1: Explorar ----------

  function pintarFiltros() {
    el.filtros.textContent = '';
    // Los estilos, en orden alfabético ("Todos" siempre el primero).
    var opciones = [{ nombre: T('Todos'), valor: null }].concat(
      FAMILIAS.map(function (f) { return { nombre: f.nombre, valor: f.nombre }; })
        .sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }); })
    );
    opciones.forEach(function (op) {
      var b = crear('button', 'filtro', op.nombre);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(estado.familia === op.valor));
      b.addEventListener('click', function () {
        estado.familia = op.valor;
        pintarFiltros();
        pintarLista();
      });
      el.filtros.appendChild(b);
    });
  }

  // Opciones de orden en Explorar.
  var ORDENES = [
    { valor: 'az', nombre: 'A–Z' },
    { valor: 'recientes', nombre: T('Recién llegados') },
    { valor: 'conciertos', nombre: T('Con conciertos') }
  ];

  function pintarOrdenExplorar() {
    el.ordenExplorar.textContent = '';
    ORDENES.forEach(function (op) {
      // "Con conciertos" se oculta si aún no hay datos.
      if (op.valor === 'conciertos' && !conciertosListos) return;
      var b = crear('button', 'filtro', op.nombre);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(estado.orden === op.valor));
      b.addEventListener('click', function () {
        if (estado.orden === op.valor) return;
        estado.orden = op.valor;
        pintarOrdenExplorar();
        pintarLista();
      });
      el.ordenExplorar.appendChild(b);
    });
  }

  function pintarLista() {
    var busqueda = normalizar(estado.texto);
    var visibles = grupos.filter(function (g) {
      if (busqueda && g._nombre.indexOf(busqueda) === -1) return false;
      if (estado.familia && g._familias.indexOf(estado.familia) === -1) return false;
      if (estado.zona && !enZona(g, estado.zona)) return false;
      return true;
    });

    // Aplicar orden.
    if (estado.orden === 'recientes') {
      // Los últimos del JSON (los añadidos más recientemente) van primero.
      visibles = visibles.slice().sort(function (a, b) { return b._ordenOriginal - a._ordenOriginal; });
    } else if (estado.orden === 'conciertos') {
      // Primero los que tienen conciertos próximos; el resto, detrás en A-Z.
      var con = visibles.filter(function (g) { return gruposConConcierto[g.id]; });
      var sin = visibles.filter(function (g) { return !gruposConConcierto[g.id]; });
      // Los que tienen concierto, por fecha del concierto más próximo.
      con.sort(function (a, b) {
        return (gruposConConcierto[a.id] || '').localeCompare(gruposConConcierto[b.id] || '');
      });
      visibles = con.concat(sin);
    }

    el.contador.textContent = visibles.length === 1 ? T('1 grupo') : T('{n} grupos', { n: visibles.length });
    el.lista.textContent = '';

    if (!visibles.length) {
      var vacio = crear('li', 'vacio', T('No hay grupos que coincidan.'));
      // Con estilo o zona elegidos, un atajo para volver a verlos todos.
      if (estado.familia || estado.zona) {
        var quitar = crear('button', 'quitar-filtros', T('Quitar filtros'));
        quitar.type = 'button';
        quitar.addEventListener('click', function () {
          estado.familia = null;
          cambiarZona('');
          pintarFiltros();
          pintarLista();
        });
        vacio.appendChild(quitar);
      }
      el.lista.appendChild(vacio);
      return;
    }

    el.lista.appendChild(filas(visibles, true));
  }

  // ---------- Filtro por zona (Explorar) ----------

  // ¿Es el grupo de esa zona? Una comunidad incluye a los grupos de sus
  // provincias y a los que solo dicen la comunidad ("Galicia").
  function enZona(g, zona) {
    if (!g._zona) return false;
    var tipo = zona.slice(0, 2);
    var nombre = zona.slice(2);
    return tipo === 'p:' ? g._zona.provincia === nombre : g._zona.comunidad === nombre;
  }

  // Opciones del selector: todo el país («Toda España») y, por orden alfabético, cada
  // comunidad con grupos. Si tiene varias provincias, va como grupo de
  // opciones: «Toda Andalucía» y cada provincia. Cada opción lleva cuántos grupos tiene.
  function pintarZonas() {
    var comunidades = {};
    grupos.forEach(function (g) {
      if (!g._zona) return;
      var c = comunidades[g._zona.comunidad] = comunidades[g._zona.comunidad] || { total: 0, provincias: {} };
      c.total++;
      if (g._zona.provincia) c.provincias[g._zona.provincia] = (c.provincias[g._zona.provincia] || 0) + 1;
    });
    var orden = function (a, b) { return a.localeCompare(b, 'es'); };
    var opcion = function (valor, texto, n) {
      var o = crear('option', null, texto + ' (' + n + ')');
      o.value = valor;
      return o;
    };
    el.zona.textContent = '';
    el.zona.appendChild(opcion('', pais.todo, grupos.length));
    Object.keys(comunidades).sort(orden).forEach(function (nombre) {
      var c = comunidades[nombre];
      var provincias = Object.keys(c.provincias);
      var sinProvincia = c.total - provincias.reduce(function (s, p) { return s + c.provincias[p]; }, 0);
      // Si no hay nada que elegir dentro (una sola provincia con grupos, o
      // solo grupos sin provincia), la comunidad va como una sola opción.
      if (Zonas.provinciasDe(nombre).length < 2 || provincias.length + (sinProvincia ? 1 : 0) < 2) {
        el.zona.appendChild(opcion('c:' + nombre, nombre, c.total));
        return;
      }
      var grupo = document.createElement('optgroup');
      grupo.label = nombre;
      grupo.appendChild(opcion('c:' + nombre, T('Toda {zona}', { zona: nombre }), c.total));
      Object.keys(c.provincias).sort(orden).forEach(function (p) {
        grupo.appendChild(opcion('p:' + p, p, c.provincias[p]));
      });
      el.zona.appendChild(grupo);
    });
    // Una zona guardada que ya no tiene grupos se olvida.
    if (estado.zona && !el.zona.querySelector('option[value="' + estado.zona.replace(/"/g, '') + '"]')) estado.zona = '';
    el.zona.value = estado.zona;
    pintarBotonZona();
  }

  function pintarBotonZona() {
    el.zonaTexto.textContent = estado.zona ? estado.zona.slice(2) : pais.todo;
    el.zonaBoton.classList.toggle('activa', !!estado.zona);
  }

  function cambiarZona(valor) {
    estado.zona = valor;
    el.zona.value = valor;
    pintarBotonZona();
    try { localStorage.setItem(claveZona(), valor); } catch (e) { /* sin permiso para guardar: no pasa nada */ }
  }

  // España guarda la zona como siempre; los demás países, cada uno aparte.
  function claveZona() {
    return pais && pais.codigo !== 'es' ? CLAVE_ZONA + '-' + pais.codigo : CLAVE_ZONA;
  }

  function leerZona() {
    try { return localStorage.getItem(claveZona()) || ''; } catch (e) { return ''; }
  }

  // Fila de un grupo (portada, nombre, estilo · ciudad). La usan Explorar y Mis grupos.
  // En Explorar lleva además un botón pequeño para seguir al grupo sin entrar
  // en su ficha (en Mis grupos no, para no quitar filas sin querer).
  function filaGrupo(g, conSeguir) {
    var li = document.createElement('li');
    var a = crear('a', 'tarjeta ' + g._acento + (conSeguir ? ' con-seguir' : ''));
    a.href = '#/grupo/' + encodeURIComponent(g.id);
    a.appendChild(imagenPortada(g, {
      clase: 'portada',
      pequena: true,
      perezosa: true,
      alternativa: function () { return cuadroIniciales(g); }
    }));
    var texto = crear('div', 'tarjeta-texto');
    texto.appendChild(crear('h3', 'tarjeta-nombre', g.nombre));
    texto.appendChild(crear('p', 'tarjeta-detalle', g.estilos));
    // La ciudad, en su propia línea para que no se corte detrás de estilos largos.
    if (g.ciudad) texto.appendChild(crear('p', 'tarjeta-ciudad', g.ciudad));
    a.appendChild(texto);
    if (!conSeguir) {
      var flecha = crear('span', 'flecha', '›');
      flecha.setAttribute('aria-hidden', 'true');
      a.appendChild(flecha);
    }
    li.appendChild(a);
    if (conSeguir) {
      li.className = 'fila-seguir';
      li.appendChild(botonSeguirMini(g));
    }
    return li;
  }

  // Botón pequeño de la lista: "Seguir" o, si ya lo sigues, una marca ✓.
  function botonSeguirMini(grupo) {
    var b = crear('button', 'seguir-mini ' + grupo._acento);
    b.type = 'button';
    function actualizar() {
      var sigo = Seguidos.sigo(grupo.id);
      b.textContent = sigo ? '✓' : T('Seguir');
      b.setAttribute('aria-pressed', String(sigo));
      b.setAttribute('aria-label', T(sigo ? 'Dejar de seguir a {grupo}' : 'Seguir a {grupo}', { grupo: grupo.nombre }));
    }
    b.addEventListener('click', function () {
      // Al seguir (no al dejar de seguir), se ofrecen los avisos una vez.
      if (Seguidos.alternar(grupo.id) && window.Avisos && Avisos.ofrecer) Avisos.ofrecer(grupo);
      actualizar();
    });
    actualizar();
    return b;
  }

  function filas(lista, conSeguir) {
    var trozo = document.createDocumentFragment();
    lista.forEach(function (g) { trozo.appendChild(filaGrupo(g, conSeguir)); });
    return trozo;
  }

  // ---------- Pantalla 2: Mis grupos ----------

  // Mismo orden alfabético que Explorar. Si un grupo seguido ya no está en
  // grupos.json, no se muestra, pero sigue guardado.
  // Con muchos grupos seguidos aparece un buscador por nombre.
  var textoMios = '';

  function pintarMisGrupos() {
    actualizarAcceso();
    Avisos.pintar(el.avisosMios);
    pintarListaMios();
  }

  function pintarListaMios() {
    var mios = grupos.filter(function (g) { return Seguidos.sigo(g.id); });
    var conBuscador = mios.length >= BUSCADOR_MIOS_DESDE;
    if (!conBuscador && textoMios) { textoMios = ''; el.buscadorMios.value = ''; if (typeof actualizarBorrarMios === 'function') actualizarBorrarMios(); }
    el.cajaBuscadorMios.hidden = !conBuscador;
    var busqueda = normalizar(textoMios);
    var visibles = busqueda ? mios.filter(function (g) { return g._nombre.indexOf(busqueda) !== -1; }) : mios;
    el.listaMios.textContent = '';
    el.sinGrupos.hidden = mios.length > 0;
    el.contadorMios.hidden = !mios.length;
    el.contadorMios.textContent = busqueda
      ? T('{n} de {total} grupos', { n: visibles.length, total: mios.length })
      : mios.length === 1 ? T('Sigues 1 grupo') : T('Sigues {n} grupos', { n: mios.length });
    if (busqueda && !visibles.length) {
      el.listaMios.appendChild(crear('li', 'vacio', T('Ninguno de tus grupos se llama así.')));
      return;
    }
    el.listaMios.appendChild(filas(visibles));
  }

  // ---------- Pantalla 3: Ficha de grupo ----------

  function pintarFicha(grupo) {
    var f = el.contenidoFicha;
    f.textContent = '';
    f.className = 'ficha';

    if (!grupo) {
      f.appendChild(crear('p', 'aviso', T('No encontramos este grupo.')));
      return;
    }
    f.className = 'ficha ' + grupo._acento;

    // Cabecera: portada grande, nombre, estilos y ciudad
    var perfil = crear('div', 'perfil');
    var imagen = crear('div', 'perfil-imagen');
    function cabeceraSinPortada() {
      imagen.classList.add('sin-portada');
      var s = crear('span', null, iniciales(grupo.nombre));
      s.setAttribute('aria-hidden', 'true');
      return s;
    }
    imagen.appendChild(imagenPortada(grupo, {
      alt: T('Portada del último disco de {grupo}', { grupo: grupo.nombre }),
      alternativa: cabeceraSinPortada
    }));
    perfil.appendChild(imagen);

    var datos = crear('div', 'perfil-datos');
    datos.appendChild(crear('h1', 'perfil-nombre', grupo.nombre));
    datos.appendChild(crear('p', 'perfil-estilos', grupo.estilos));
    if (grupo.ciudad) datos.appendChild(crear('p', 'perfil-ciudad', grupo.ciudad));
    // Seguir y, si lo sigo, la campanita para silenciar sus avisos.
    var botones = crear('div', 'perfil-botones');
    botones.appendChild(botonSeguir(grupo));
    botones.appendChild(Avisos.campanita(grupo));
    botones.appendChild(botonCompartir(grupo));
    datos.appendChild(botones);
    perfil.appendChild(datos);
    f.appendChild(perfil);

    // ¿Es tu grupo? -> pedir gestionar la ficha o que se retire. Va justo debajo
    // de la cabecera para que un grupo que ve su ficha sepa qué hacer. Si ya la
    // gestiona quien ha entrado, lleva a su panel. Si otra persona ya la gestiona,
    // no aparece. Si no se puede saber (sin conexión), se deja ver.
    var cuenta = Nube.cuenta();
    var gestiona = !!(cuenta && (cuenta.grupos || []).indexOf(grupo.id) !== -1);
    var cajaReclamar = crear('div', 'ficha-reclamar');
    f.appendChild(cajaReclamar);
    function ponerReclamar() {
      var reclamar = crear('a', 'reclamar');
      reclamar.href = gestiona ? '#/panel' : '#/gestionar/' + encodeURIComponent(grupo.id);
      reclamar.appendChild(crear('span', 'reclamar-pregunta', gestiona ? T('Gestionas esta ficha') : T('¿Es tu grupo?')));
      reclamar.appendChild(crear('span', 'reclamar-accion', gestiona ? T('Ir a mi panel') + ' \u2192' : T('Gestiona o retira tu ficha') + ' \u2192'));
      cajaReclamar.appendChild(reclamar);
    }
    if (gestiona) {
      ponerReclamar();
    } else {
      Nube.gruposConGestor().then(function (con) {
        if (!con[grupo.id]) ponerReclamar();
      }, ponerReclamar);
    }

    // Escúchalos
    var enlaces = ENLACES.filter(function (e) {
      return grupo[e.campo] && urlPermitida(grupo[e.campo]);
    });
    if (enlaces.length) {
      f.appendChild(crear('h2', null, T('Escúchalos')));
      var caja = crear('div', 'enlaces');
      enlaces.forEach(function (e) {
        var a = crear('a', 'enlace');
        a.href = grupo[e.campo];
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        var icono = crear('span', 'enlace-icono', ICONOS[e.campo]);
        icono.setAttribute('aria-hidden', 'true');
        a.appendChild(icono);
        a.appendChild(crear('span', 'enlace-texto', e.texto));
        var salida = crear('span', 'enlace-salida', '↗');
        salida.setAttribute('aria-hidden', 'true');
        a.appendChild(salida);
        caja.appendChild(a);
      });
      f.appendChild(caja);
    }

    // Próximos conciertos (solo aparece si hay alguno)
    var cajaConciertos = crear('div', 'ficha-conciertos');
    f.appendChild(cajaConciertos);
    Conciertos.rellenarFicha(cajaConciertos, grupo);

    // Novedades (vídeos y noticias publicados en Backline; solo si hay alguna)
    var cajaNovedades = crear('div', 'ficha-novedades');
    f.appendChild(cajaNovedades);

    // Discografía: primero la de grupos.json y, cuando responde Supabase,
    // junto con los discos publicados en Backline.
    var cajaDiscos = crear('div', 'ficha-discos');
    f.appendChild(cajaDiscos);
    pintarDiscografia(cajaDiscos, grupo, []);
    var mio = ++turnoFicha;
    Nube.novedades([grupo.id]).then(function (pubs) {
      if (mio !== turnoFicha) return;
      Novedades.rellenarFicha(cajaNovedades, pubs);
      var discos = pubs.filter(function (p) { return p.tipo === 'disco'; });
      if (discos.length) pintarDiscografia(cajaDiscos, grupo, discos);
    }, function () { /* sin conexión: la ficha se ve igual, con lo de Bandcamp */ });
  }

  // Discografía de la ficha, separando discos y singles. publicados: los
  // discos y singles publicados en Backline (se mezclan con los de Bandcamp).
  function pintarDiscografia(f, grupo, publicados) {
    f.textContent = '';
    if (tieneLista(grupo) || publicados.length) {
      var lanzamientos = ordenarMezcla(mezclar(grupo, publicados));
      var esSingle = function (item) {
        return item.pub ? item.pub.formato === 'single' : item.disco.tipo === 'single';
      };
      [
        { titulo: T('Discos'), lista: lanzamientos.filter(function (d) { return !esSingle(d); }) },
        { titulo: T('Singles'), lista: lanzamientos.filter(esSingle) }
      ].forEach(function (seccion) {
        if (!seccion.lista.length) return;
        f.appendChild(crear('h2', null, seccion.titulo + ' · ' + seccion.lista.length));
        var rejilla = crear('ul', 'rejilla');
        seccion.lista.forEach(function (d) {
          var c = casilla(d, false);
          if (c) rejilla.appendChild(c);
        });
        f.appendChild(rejilla);
      });
      return;
    }
    // Sin lista: el texto de "discografia", como antes. La portada va en el
    // disco más reciente.
    var discos = separarDiscos(grupo.discografia);
    if (!discos.length) return;
    var masReciente = 0;
    discos.forEach(function (d, i) {
      if (anioDe(d) > anioDe(discos[masReciente])) masReciente = i;
    });

    f.appendChild(crear('h2', null, T('Discografía') + ' · ' + discos.length));
    var ul = crear('ul', 'discos');
    discos.forEach(function (d, i) {
      var partes = partirDisco(d);
      var li = crear('li', 'disco');
      li.appendChild(i === masReciente
        ? imagenPortada(grupo, { clase: 'portada', pequena: true, alternativa: nota })
        : nota());
      var texto = crear('div', 'disco-texto');
      texto.appendChild(crear('div', 'disco-titulo', partes.titulo));
      if (partes.detalle) texto.appendChild(crear('div', 'disco-detalle', partes.detalle));
      li.appendChild(texto);
      ul.appendChild(li);
    });
    f.appendChild(ul);
  }

  // Botón "Seguir" / "Siguiendo". Al pulsarlo se sigue o se deja de seguir.
  function botonSeguir(grupo) {
    var b = crear('button', 'seguir');
    b.type = 'button';
    function actualizar() {
      var sigo = Seguidos.sigo(grupo.id);
      b.textContent = sigo ? T('Siguiendo') : T('Seguir');
      b.setAttribute('aria-pressed', String(sigo));
      b.setAttribute('aria-label', T(sigo ? 'Dejar de seguir a {grupo}' : 'Seguir a {grupo}', { grupo: grupo.nombre }));
    }
    b.addEventListener('click', function () {
      // Al seguir (no al dejar de seguir), se ofrecen los avisos una vez.
      if (Seguidos.alternar(grupo.id) && window.Avisos && Avisos.ofrecer) Avisos.ofrecer(grupo);
      actualizar();
    });
    actualizar();
    return b;
  }

  // ---------- Navegación entre pantallas ----------

  function mostrar(pantalla) {
    // Guardamos por dónde iba la lista que dejamos atrás.
    if (scrolls.hasOwnProperty(pantallaActual)) scrolls[pantallaActual] = window.scrollY;
    if (DETALLES[pantalla] && !DETALLES[pantallaActual] && !DE_LA_FICHA[pantallaActual]) origen = pantallaActual;
    pantallaActual = pantalla;

    ['inicio', 'explorar', 'conciertos', 'misGrupos', 'ficha', 'concierto', 'novedad', 'gestionar', 'acceso', 'panel', 'kit', 'sobre', 'loMejor'].forEach(function (k) {
      var nombre = k === 'misGrupos' ? 'mis-grupos' : k === 'loMejor' ? 'lo-mejor' : k;
      el[k].hidden = pantalla !== nombre;
    });

    // En la ficha, en un concierto y en una novedad se ilumina la pestaña desde la que se llegó.
    var pestana = DETALLES[pantalla] || DE_LA_FICHA[pantalla] ? (origen || 'explorar') : pantalla;
    pestana = PESTANA_DE[pestana] || pestana;
    marcarPestana(el.pestanaInicio, pestana === 'inicio');
    marcarPestana(el.pestanaExplorar, pestana === 'explorar');
    marcarPestana(el.pestanaConciertos, pestana === 'conciertos');
    marcarPestana(el.pestanaMisGrupos, pestana === 'mis-grupos');
    Array.prototype.forEach.call(el.volver, function (b) {
      b.textContent = '← ' + NOMBRES[origen || 'explorar'];
    });
  }

  function marcarPestana(pestana, activa) {
    if (activa) pestana.setAttribute('aria-current', 'page');
    else pestana.removeAttribute('aria-current');
  }

  function alCambiarRuta() {
    var ruta = location.hash.replace(/^#\/?/, '');
    var partes = ruta.split('/');

    // Al abrir la app sin pantalla concreta: Inicio si sigo a algún grupo,
    // Explorar si no. Se cambia la dirección sin añadir un paso al historial.
    if (!partes[0]) {
      var sigoAlguno = grupos.some(function (g) { return Seguidos.sigo(g.id); });
      var destino = sigoAlguno ? '#/inicio' : '#/explorar';
      history.replaceState(null, '', destino);
      partes = [destino.slice(2)];
    }

    if (partes[0] === 'grupo' && partes[1]) {
      var id = decodeURIComponent(partes[1]);
      var grupo = grupos.filter(function (g) { return g.id === id; })[0];
      if (!grupo) irAlPaisDelGrupo(id);
      pintarFicha(grupo);
      document.title = grupo ? grupo.nombre + ' · Backline' : 'Backline';
      mostrar('ficha');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'inicio') {
      pintarInicio();
      document.title = T('Inicio') + ' · Backline';
      mostrar('inicio');
      window.scrollTo(0, scrolls.inicio);
      return;
    }

    if (partes[0] === 'conciertos') {
      Conciertos.pintarPestana(el.listaConciertos);
      document.title = T('Conciertos') + ' · Backline';
      mostrar('conciertos');
      window.scrollTo(0, scrolls.conciertos);
      return;
    }

    if (partes[0] === 'concierto' && partes[1]) {
      document.title = T('Concierto') + ' · Backline';
      Conciertos.pintarDetalle(el.contenidoConcierto, decodeURIComponent(partes[1]), function (titulo) {
        document.title = titulo + ' · Backline';
      });
      mostrar('concierto');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'novedad' && partes[1]) {
      document.title = T('Novedad') + ' · Backline';
      Novedades.pintarDetalle(el.contenidoNovedad, decodeURIComponent(partes[1]), function (titulo) {
        document.title = titulo + ' · Backline';
      });
      mostrar('novedad');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'gestionar' && partes[1]) {
      var idG = decodeURIComponent(partes[1]);
      var grupoG = grupos.filter(function (g) { return g.id === idG; })[0];
      if (!grupoG) irAlPaisDelGrupo(idG);
      // Si se llega desde la ficha, "volver" es como el botón atrás del móvil.
      var desdeFicha = pantallaActual === 'ficha';
      Panel.pintarGestionar(el.contenidoGestionar, grupoG, function () {
        if (desdeFicha && history.length > 1) history.back();
        else location.hash = grupoG ? '#/grupo/' + encodeURIComponent(grupoG.id) : '#/explorar';
      });
      document.title = (grupoG ? T('¿Es tu grupo?') + ' · ' + grupoG.nombre : T('¿Es tu grupo?')) + ' · Backline';
      mostrar('gestionar');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'acceso') {
      Panel.pintarAcceso(el.contenidoAcceso);
      document.title = T('Acceso') + ' · Backline';
      mostrar('acceso');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'panel') {
      Panel.pintarPanel(el.contenidoPanel, partes);
      document.title = T('Mi panel') + ' · Backline';
      mostrar('panel');
      window.scrollTo(0, 0);
      return;
    }

    // Kit para grupos: no es pestaña, se llega por enlace o desde "Mi panel".
    if (partes[0] === 'kit') {
      var grupoK = Kit.pintar(el.contenidoKit, partes[1] ? decodeURIComponent(partes[1]) : '', pantallaActual === 'panel');
      if (partes[1] && !grupoK) irAlPaisDelGrupo(decodeURIComponent(partes[1]));
      document.title = (grupoK ? T('Kit de {grupo}', { grupo: grupoK.nombre }) : T('Kit para grupos')) + ' · Backline';
      mostrar('kit');
      window.scrollTo(0, 0);
      return;
    }

    // Lo mejor del año (lo-mejor.js): cuelga de Explorar, no es pestaña.
    if (partes[0] === 'lo-mejor' && window.LoMejor && LoMejor.hay(pais.codigo)) {
      LoMejor.pintar(el.contenidoLoMejor, pais.codigo);
      document.title = T('Lo mejor de {anio}', { anio: LoMejor.ANIO }) + ' · Backline';
      mostrar('lo-mejor');
      window.scrollTo(0, 0);
      return;
    }

    if (partes[0] === 'sobre') {
      mostrar('sobre');
      window.scrollTo(0, 0);
      Sobre.pintar(el.contenidoSobre, partes[1] === 'apoyo');
      document.title = T('Sobre Backline');
      return;
    }

    if (partes[0] === 'mis-grupos') {
      pintarMisGrupos();
      document.title = T('Mis grupos') + ' · Backline';
      mostrar('mis-grupos');
      window.scrollTo(0, scrolls['mis-grupos']);
      return;
    }

    document.title = 'Backline';
    mostrar('explorar');
    window.scrollTo(0, scrolls.explorar);
  }

  // Atajo «Apoyar» junto al título de Inicio: solo si el apoyo está activo (sobre.js).
  if (el.atajoApoyo && window.Sobre) el.atajoApoyo.hidden = !Sobre.APOYO.activo;

  Array.prototype.forEach.call(el.volver, function (b) {
    b.addEventListener('click', function () {
      // Si veníamos de una lista, volvemos atrás como el botón del móvil.
      if (origen && history.length > 1) {
        history.back();
      } else {
        location.hash = '#/' + (origen || 'explorar');
      }
    });
  });

  // Pulsar la pestaña de la pantalla en la que ya estás te lleva arriba del todo.
  [['inicio', el.pestanaInicio], ['explorar', el.pestanaExplorar],
   ['conciertos', el.pestanaConciertos], ['mis-grupos', el.pestanaMisGrupos]].forEach(function (par) {
    par[1].addEventListener('click', function (e) {
      if (pantallaActual !== par[0]) return; // desde otra pantalla (p. ej. una ficha): navega como siempre
      e.preventDefault();
      scrolls[par[0]] = 0;
      var suave = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      window.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' });
    });
  });

  // Si la lista cambia en otra pestaña del navegador, Inicio y Mis grupos se actualizan.
  Seguidos.alCambiar(function () {
    if (pantallaActual === 'mis-grupos') pintarMisGrupos();
    if (pantallaActual === 'inicio') pintarInicio();
    if (pantallaActual === 'conciertos') Conciertos.pintarPestana(el.listaConciertos);
  });

  // El enlace discreto de Mis grupos lleva al panel si ha entrado el
  // administrador o alguien que gestiona un grupo. Al administrador le
  // muestra, en rojo, cuántas solicitudes tiene pendientes, junto a
  // "Mi panel" y en la pestaña Mis grupos de abajo.
  var pidiendoPendientes = 0;
  function numeroPestana(n) {
    el.puntoMisGrupos.textContent = n ? String(n) : '';
    el.puntoMisGrupos.hidden = !n;
    if (n) el.pestanaMisGrupos.setAttribute('aria-label', n === 1 ? T('Mis grupos, 1 solicitud pendiente') : T('Mis grupos, {n} solicitudes pendientes', { n: n }));
    else el.pestanaMisGrupos.removeAttribute('aria-label');
  }
  function actualizarAcceso() {
    var cuenta = Nube.cuenta();
    var conPanel = !!(cuenta && (cuenta.admin || grupos.some(function (g) {
      return (cuenta.grupos || []).indexOf(g.id) !== -1;
    })));
    el.enlaceAcceso.textContent = conPanel ? T('Mi panel') : T('Acceso');
    el.enlaceAcceso.href = conPanel ? '#/panel' : '#/acceso';
    // Quien gestiona un grupo lo ve destacado; para el resto es un enlace discreto.
    el.enlaceAcceso.classList.toggle('con-panel', conPanel);
    el.enlaceAcceso.removeAttribute('aria-label');
    var mio = ++pidiendoPendientes;
    if (!cuenta || !cuenta.admin) {
      numeroPestana(0);
      return;
    }
    Nube.contarPendientes().then(function (n) {
      if (mio !== pidiendoPendientes) return;
      numeroPestana(n);
      if (!n) return;
      var punto = crear('span', 'punto', String(n));
      punto.setAttribute('aria-hidden', 'true');
      el.enlaceAcceso.appendChild(document.createTextNode(' '));
      el.enlaceAcceso.appendChild(punto);
      el.enlaceAcceso.setAttribute('aria-label', n === 1 ? T('Mi panel, 1 solicitud pendiente') : T('Mi panel, {n} solicitudes pendientes', { n: n }));
    }, function () { /* sin conexión: sin número */ });
  }
  Nube.alCambiarCuenta(actualizarAcceso);
  // Al volver a la app (por ejemplo, después de un aviso), el número se pone al día.
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') actualizarAcceso();
  });

  el.soloGrupos.addEventListener('change', function () {
    filtroInicio.soloGrupos = el.soloGrupos.checked;
    cambiarFiltroInicio();
  });

  el.verMas.addEventListener('click', function () {
    visiblesInicio += POR_TANDA;
    pintarInicio(true);
  });

  // Botón ✕ dentro de un buscador: borra lo escrito y deja el cursor listo para escribir otro nombre.
  function botonBorrar(entrada) {
    var b = crear('button', 'buscador-borrar', '\u2715');
    b.type = 'button';
    b.setAttribute('aria-label', T('Borrar la búsqueda'));
    function actualizar() { b.hidden = !entrada.value; }
    b.addEventListener('click', function () {
      entrada.value = '';
      entrada.dispatchEvent(new Event('input', { bubbles: true }));
      entrada.focus();
    });
    entrada.addEventListener('input', actualizar);
    entrada.parentNode.appendChild(b);
    actualizar();
    return actualizar;
  }
  var actualizarBorrarMios = botonBorrar(el.buscadorMios);
  botonBorrar(el.buscador);

  el.buscador.addEventListener('input', function () {
    estado.texto = el.buscador.value;
    pintarLista();
  });

  el.buscadorMios.addEventListener('input', function () {
    textoMios = el.buscadorMios.value;
    pintarListaMios();
  });

  el.zona.addEventListener('change', function () {
    cambiarZona(el.zona.value);
    pintarLista();
  });

  // ---------- Arranque ----------

  // Piezas comunes que usan conciertos.js, novedades.js, panel.js y kit.js.
  var piezas = {
    crear: crear,
    urlPermitida: urlPermitida,
    redSocial: redSocial,
    enlaceExterno: enlaceExterno,
    cuadroIniciales: cuadroIniciales,
    grupoPorId: function (id) { return grupos.filter(function (g) { return g.id === id; })[0] || null; },
    todosLosGrupos: function () { return grupos; },
    gruposSeguidos: function () { return grupos.filter(function (g) { return Seguidos.sigo(g.id); }); },
    compartir: compartir,
    actualizarAcceso: function () { actualizarAcceso(); }
  };
  Conciertos.iniciar(piezas);
  Novedades.iniciar(piezas);
  Panel.iniciar(piezas);
  Kit.iniciar(piezas);

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // Busca en qué país está un grupo (para enlaces y avisos de grupos de otro
  // país). Devuelve el código del país o null.
  function paisDelGrupo(id) {
    var paises = Pais.lista();
    return paises.reduce(function (anterior, p) {
      return anterior.then(function (hallado) {
        if (hallado) return hallado;
        return fetch(p.datos).then(function (r) { return r.ok ? r.json() : { grupos: [] }; })
          .then(function (d) {
            return (d.grupos || []).some(function (g) { return g.id === id; }) ? p.codigo : null;
          }, function () { return null; });
      });
    }, Promise.resolve(null));
  }

  // Se abre un grupo que no es del país elegido: si es de otro país
  // disponible, se cambia a ese país y se abre allí.
  function irAlPaisDelGrupo(id) {
    if (!pais || Pais.lista().length < 2) return;
    paisDelGrupo(id).then(function (c) {
      if (c && c !== pais.codigo && Pais.elegir(c)) location.reload();
    });
  }

  function cargarGrupos() {
    estado.zona = leerZona();
    pintarCabeceraPais();
    fetch(pais.datos)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (datos) {
        grupos = (datos.grupos || [])
          .map(function (g, i) {
            g._nombre = normalizar(g.nombre);
            g._familias = familiasDe(g.estilos);
            g._zona = Zonas.zonaDe(g.ciudad, pais.codigo);
            g._ordenOriginal = i; // para saber cuáles son los más nuevos
            return g;
          })
          .sort(function (a, b) { return a.nombre.localeCompare(b.nombre, 'es'); })
          .map(function (g, i) {
            g._acento = i % 2 ? 'acento-ambar' : 'acento-cian';
            return g;
          });
        pintarFiltros();
        pintarZonas();
        pintarOrdenExplorar();
        pintarLista();
        if (window.LoMejor && el.tarjetaLoMejor) LoMejor.tarjeta(el.tarjetaLoMejor, pais.codigo);
        window.addEventListener('hashchange', alCambiarRuta);
        alCambiarRuta();

        // Pedir conciertos próximos de todos los grupos para Explorar.
        Nube.proximasFechas(null).then(function (fechas) {
          fechas.forEach(function (f) {
            var id = f.publicacion.grupo_id;
            // Guardar la fecha más próxima de cada grupo.
            if (!gruposConConcierto[id] || f.fecha < gruposConConcierto[id]) {
              gruposConConcierto[id] = f.fecha;
            }
          });
          conciertosListos = true;
          pintarOrdenExplorar();
          if (estado.orden === 'conciertos') pintarLista();
        }, function () { /* sin conexión: no pasa nada, el orden "Con conciertos" no aparece */ });
      })
      .catch(function () {
        el.aviso.textContent = T('No se han podido cargar los grupos. Revisa la conexión y vuelve a intentarlo.');
        el.aviso.hidden = false;
      });
  }

  // Arranque: con país elegido, se cargan sus grupos. Sin país: si llega con
  // el enlace de un grupo, se entra en el país de ese grupo; si no, selector.
  (function empezar() {
    if (pais) { cargarGrupos(); arrancar(); return; }
    var m = /^#\/(?:grupo|kit|gestionar)\/([^\/?#]+)/.exec(location.hash);
    if (!m) { mostrarSelectorPais(); return; }
    paisDelGrupo(decodeURIComponent(m[1])).then(function (c) {
      if (c && Pais.elegir(c)) {
        if (recargarSiCambiaIdioma()) return;
        pais = Pais.actual(); cargarGrupos(); arrancar();
      }
      else mostrarSelectorPais();
    });
  })();

  // Guarda la app en el móvil para que cargue rápido y se pueda instalar.
  // sw.js guarda cada versión entera; cuando hay una nueva completa, la
  // activa de golpe y aquí se recarga la pantalla una sola vez.
  if ('serviceWorker' in navigator) {
    var habiaVersion = !!navigator.serviceWorker.controller;
    var recargando = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      // La primera vez que se instala no hace falta recargar: ya es la versión nueva.
      if (!habiaVersion || recargando) return;
      recargando = true;
      location.reload();
    });
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (registro) {
        // Al volver a la app (por ejemplo, desde otra app del móvil) se mira si hay versión nueva.
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') registro.update().catch(function () {});
        });
      }).catch(function () {});
    });
  }
})();
