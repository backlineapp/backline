// Zonas de España para el filtro de Explorar: comunidad autónoma y provincia
// de cada grupo, sacadas del texto de su ciudad en grupos.json.
//
// Cómo se reconoce la zona de "ciudad" (sin mayúsculas ni tildes):
//  1. Si es una comunidad ("Galicia", "País Vasco"...), el grupo va en esa
//     comunidad, sin provincia concreta.
//  2. Si lleva la provincia entre paréntesis ("Algeciras (Cádiz)"), esa.
//  3. Si es una ciudad conocida ("Vigo", "Pamplona"...), su provincia.
//  4. Si el texto contiene el nombre de una provincia ("Sierra de Cádiz"), esa.
// Si no se reconoce ("España"), el grupo solo sale en "Toda España".
// Para un grupo nuevo de una ciudad que no esté aquí, basta con añadirla a CIUDADES.

(function () {
  'use strict';

  // Provincia -> comunidad. El nombre es el que se ve en el filtro.
  var PROVINCIAS = {
    'Almería': 'Andalucía', 'Cádiz': 'Andalucía', 'Córdoba': 'Andalucía', 'Granada': 'Andalucía',
    'Huelva': 'Andalucía', 'Jaén': 'Andalucía', 'Málaga': 'Andalucía', 'Sevilla': 'Andalucía',
    'Huesca': 'Aragón', 'Teruel': 'Aragón', 'Zaragoza': 'Aragón',
    'Asturias': 'Asturias',
    'Illes Balears': 'Illes Balears',
    'Las Palmas': 'Canarias', 'Santa Cruz de Tenerife': 'Canarias',
    'Cantabria': 'Cantabria',
    'Albacete': 'Castilla-La Mancha', 'Ciudad Real': 'Castilla-La Mancha', 'Cuenca': 'Castilla-La Mancha',
    'Guadalajara': 'Castilla-La Mancha', 'Toledo': 'Castilla-La Mancha',
    'Ávila': 'Castilla y León', 'Burgos': 'Castilla y León', 'León': 'Castilla y León',
    'Palencia': 'Castilla y León', 'Salamanca': 'Castilla y León', 'Segovia': 'Castilla y León',
    'Soria': 'Castilla y León', 'Valladolid': 'Castilla y León', 'Zamora': 'Castilla y León',
    'Barcelona': 'Cataluña', 'Girona': 'Cataluña', 'Lleida': 'Cataluña', 'Tarragona': 'Cataluña',
    'Alicante': 'Comunidad Valenciana', 'Castellón': 'Comunidad Valenciana', 'Valencia': 'Comunidad Valenciana',
    'Badajoz': 'Extremadura', 'Cáceres': 'Extremadura',
    'A Coruña': 'Galicia', 'Lugo': 'Galicia', 'Ourense': 'Galicia', 'Pontevedra': 'Galicia',
    'Madrid': 'Madrid',
    'Murcia': 'Murcia',
    'Navarra': 'Navarra',
    'Álava': 'País Vasco', 'Bizkaia': 'País Vasco', 'Gipuzkoa': 'País Vasco',
    'La Rioja': 'La Rioja',
    'Ceuta': 'Ceuta', 'Melilla': 'Melilla'
  };

  // Otras formas de escribir una provincia o comunidad.
  var OTROS_NOMBRES = {
    'vizcaya': 'Bizkaia', 'guipuzcoa': 'Gipuzkoa', 'araba': 'Álava', 'la coruna': 'A Coruña',
    'coruna': 'A Coruña', 'baleares': 'Illes Balears', 'islas baleares': 'Illes Balears',
    'mallorca': 'Illes Balears', 'menorca': 'Illes Balears', 'ibiza': 'Illes Balears', 'eivissa': 'Illes Balears',
    'gran canaria': 'Las Palmas', 'lanzarote': 'Las Palmas', 'fuerteventura': 'Las Palmas',
    'tenerife': 'Santa Cruz de Tenerife', 'la palma': 'Santa Cruz de Tenerife',
    'gerona': 'Girona', 'lerida': 'Lleida', 'orense': 'Ourense', 'castello': 'Castellón',
    'castellon de la plana': 'Castellón', 'alacant': 'Alicante', 'nafarroa': 'Navarra',
    'comunidad de madrid': 'Madrid', 'region de murcia': 'Murcia', 'principado de asturias': 'Asturias'
  };

  // Comunidades escritas tal cual en "ciudad" (sin provincia concreta).
  var COMUNIDADES = {
    'andalucia': 'Andalucía', 'aragon': 'Aragón', 'canarias': 'Canarias', 'islas canarias': 'Canarias',
    'castilla-la mancha': 'Castilla-La Mancha', 'castilla la mancha': 'Castilla-La Mancha',
    'castilla y leon': 'Castilla y León', 'cataluna': 'Cataluña', 'catalunya': 'Cataluña',
    'comunidad valenciana': 'Comunidad Valenciana', 'pais valenciano': 'Comunidad Valenciana',
    'extremadura': 'Extremadura', 'galicia': 'Galicia', 'pais vasco': 'País Vasco', 'euskadi': 'País Vasco',
    'euskal herria': 'País Vasco'
  };

  // Ciudades y comarcas -> provincia.
  var CIUDADES = {
    'pamplona': 'Navarra', 'iruna': 'Navarra', 'tudela': 'Navarra', 'estella': 'Navarra',
    'vigo': 'Pontevedra', 'santiago de compostela': 'A Coruña', 'ferrol': 'A Coruña',
    'bilbao': 'Bizkaia', 'getxo': 'Bizkaia', 'barakaldo': 'Bizkaia', 'durango': 'Bizkaia',
    'vitoria': 'Álava', 'vitoria-gasteiz': 'Álava', 'gasteiz': 'Álava',
    'san sebastian': 'Gipuzkoa', 'donostia': 'Gipuzkoa', 'donostia-san sebastian': 'Gipuzkoa',
    'irun': 'Gipuzkoa', 'zarautz': 'Gipuzkoa', 'azkoitia': 'Gipuzkoa', 'urretxu': 'Gipuzkoa', 'zestoa': 'Gipuzkoa',
    'santander': 'Cantabria', 'torrelavega': 'Cantabria',
    'oviedo': 'Asturias', 'gijon': 'Asturias', 'aviles': 'Asturias',
    'jerez': 'Cádiz', 'jerez de la frontera': 'Cádiz', 'algeciras': 'Cádiz', 'sanlucar de barrameda': 'Cádiz',
    'antequera': 'Málaga', 'marbella': 'Málaga', 'los palacios': 'Sevilla', 'dos hermanas': 'Sevilla',
    'mancha real': 'Jaén', 'linares': 'Jaén', 'ubeda': 'Jaén',
    'xativa': 'Valencia', 'gandia': 'Valencia', 'denia': 'Alicante', 'elche': 'Alicante', 'benidorm': 'Alicante',
    'rojales': 'Alicante', 'benicarlo': 'Castellón',
    'terrassa': 'Barcelona', 'sabadell': 'Barcelona', 'badalona': 'Barcelona', 'manresa': 'Barcelona',
    'mataro': 'Barcelona', 'hospitalet': 'Barcelona', "l'hospitalet de llobregat": 'Barcelona',
    'roda de ter': 'Barcelona', 'la floresta': 'Barcelona', 'polinya': 'Barcelona', 'vic': 'Barcelona',
    'reus': 'Tarragona', 'banyoles': 'Girona', 'figueres': 'Girona', 'calonge': 'Girona',
    'mostoles': 'Madrid', 'alcala de henares': 'Madrid', 'getafe': 'Madrid', 'leganes': 'Madrid',
    'fuenlabrada': 'Madrid', 'alcorcon': 'Madrid', 'humanes de madrid': 'Madrid',
    'talavera de la reina': 'Toledo', 'argamasilla de alba': 'Ciudad Real', 'alcazar de san juan': 'Ciudad Real',
    'puertollano': 'Ciudad Real', 'el bierzo': 'León', 'ponferrada': 'León',
    'palma': 'Illes Balears', 'palma de mallorca': 'Illes Balears',
    'cartagena': 'Murcia', 'lorca': 'Murcia', 'merida': 'Badajoz', 'logrono': 'La Rioja'
  };

  function normalizar(texto) {
    return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  // Índice de nombres normalizados -> provincia.
  var NOMBRES = {};
  Object.keys(PROVINCIAS).forEach(function (p) { NOMBRES[normalizar(p)] = p; });
  Object.keys(OTROS_NOMBRES).forEach(function (k) { NOMBRES[k] = OTROS_NOMBRES[k]; });
  // Para buscar dentro del texto: los nombres más largos primero
  // ("ciudad real" antes que "real"...).
  var BUSCABLES = Object.keys(NOMBRES).sort(function (a, b) { return b.length - a.length; });

  function deProvincia(provincia) {
    return provincia ? { comunidad: PROVINCIAS[provincia], provincia: provincia } : null;
  }

  // Lo que se reconoce en un trozo de texto: comunidad, provincia o ciudad.
  function reconocer(texto) {
    if (!texto) return null;
    if (COMUNIDADES[texto]) return { comunidad: COMUNIDADES[texto], provincia: null };
    if (NOMBRES[texto]) return deProvincia(NOMBRES[texto]);
    if (CIUDADES[texto]) return deProvincia(CIUDADES[texto]);
    return null;
  }

  // ---------- Portugal: distritos (y las regiones de Azores y Madeira) ----------
  // En Portugal el filtro es de un solo nivel: el distrito va en «comunidad»
  // y no hay provincia.
  var DISTRITOS_PT = ['Aveiro', 'Beja', 'Braga', 'Bragança', 'Castelo Branco', 'Coimbra', 'Évora', 'Faro',
    'Guarda', 'Leiria', 'Lisboa', 'Portalegre', 'Porto', 'Santarém', 'Setúbal', 'Viana do Castelo',
    'Vila Real', 'Viseu', 'Açores', 'Madeira'];
  // Ciudad (sin mayúsculas ni tildes) -> distrito. Para un grupo de una ciudad
  // que no esté aquí, basta con añadirla.
  var CIUDADES_PT = {
    'lisbon': 'Lisboa', 'amadora': 'Lisboa', 'sintra': 'Lisboa', 'cascais': 'Lisboa', 'oeiras': 'Lisboa',
    'loures': 'Lisboa', 'odivelas': 'Lisboa', 'vila franca de xira': 'Lisboa', 'mafra': 'Lisboa',
    'torres vedras': 'Lisboa', 'alverca': 'Lisboa', 'alverca do ribatejo': 'Lisboa',
    'almada': 'Setúbal', 'seixal': 'Setúbal', 'barreiro': 'Setúbal', 'montijo': 'Setúbal', 'palmela': 'Setúbal',
    'sesimbra': 'Setúbal',
    'vila nova de gaia': 'Porto', 'gaia': 'Porto', 'matosinhos': 'Porto', 'maia': 'Porto', 'gondomar': 'Porto',
    'valongo': 'Porto', 'pacos de ferreira': 'Porto', 'povoa de varzim': 'Porto', 'vila do conde': 'Porto', 'santo tirso': 'Porto',
    'amarante': 'Porto', 'penafiel': 'Porto', 'paredes': 'Porto', 'felgueiras': 'Porto', 'trofa': 'Porto',
    'guimaraes': 'Braga', 'barcelos': 'Braga', 'vila nova de famalicao': 'Braga', 'famalicao': 'Braga',
    'vizela': 'Braga', 'esposende': 'Braga', 'fafe': 'Braga',
    'ponte de lima': 'Viana do Castelo', 'caminha': 'Viana do Castelo',
    'chaves': 'Vila Real', 'lamego': 'Viseu', 'mirandela': 'Bragança',
    'covilha': 'Castelo Branco', 'fundao': 'Castelo Branco', 'figueira da foz': 'Coimbra',
    'ovar': 'Aveiro', 'espinho': 'Aveiro', 'vale de cambra': 'Aveiro', 'santa maria da feira': 'Aveiro', 'agueda': 'Aveiro', 'ilhavo': 'Aveiro',
    'marinha grande': 'Leiria', 'pombal': 'Leiria', 'caldas da rainha': 'Leiria', 'alcobaca': 'Leiria',
    'peniche': 'Leiria', 'obidos': 'Leiria',
    'tomar': 'Santarém', 'abrantes': 'Santarém', 'entroncamento': 'Santarém',
    'portimao': 'Faro', 'lagos': 'Faro', 'loule': 'Faro', 'olhao': 'Faro', 'tavira': 'Faro',
    'funchal': 'Madeira', 'ponta delgada': 'Açores', 'angra do heroismo': 'Açores'
  };
  DISTRITOS_PT.forEach(function (d) { CIUDADES_PT[normalizar(d)] = d; });

  function zonaDePortugal(ciudad) {
    var texto = normalizar(ciudad);
    if (!texto) return null;
    // "Cidade (Distrito)": vale lo de dentro del paréntesis o lo de fuera.
    var m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(texto);
    var trozos = m ? [m[2], m[1]] : [texto];
    for (var i = 0; i < trozos.length; i++) {
      if (CIUDADES_PT[trozos[i]]) return { comunidad: CIUDADES_PT[trozos[i]], provincia: null };
    }
    return null;
  }

  // { comunidad, provincia } de un texto de ciudad, o null si no se reconoce.
  // provincia es null cuando solo se sabe la comunidad. pais: 'es' (o nada) o 'pt'.
  function zonaDe(ciudad, pais) {
    if (pais === 'pt') return zonaDePortugal(ciudad);
    var texto = normalizar(ciudad);
    if (!texto) return null;
    var m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(texto);
    var antes = m ? m[1] : texto;
    var dentro = m ? m[2] : '';
    var zona = reconocer(dentro) || reconocer(antes) || reconocer(texto);
    if (zona) return zona;
    // Último intento: un nombre de provincia dentro del texto, como palabra entera.
    for (var i = 0; i < BUSCABLES.length; i++) {
      var nombre = BUSCABLES[i];
      var pos = antes.indexOf(nombre);
      if (pos === -1) continue;
      var antesOk = pos === 0 || /[\s,\/-]/.test(antes[pos - 1]);
      var fin = pos + nombre.length;
      var despuesOk = fin === antes.length || /[\s,\/-]/.test(antes[fin]);
      if (antesOk && despuesOk) return deProvincia(NOMBRES[nombre]);
    }
    return null;
  }

  // ¿Cuántas provincias tiene una comunidad? (para no repetir "Navarra · Navarra")
  function provinciasDe(comunidad) {
    return Object.keys(PROVINCIAS).filter(function (p) { return PROVINCIAS[p] === comunidad; });
  }

  // Todas las comunidades, por orden alfabético.
  function comunidades() {
    var vistas = {};
    Object.keys(PROVINCIAS).forEach(function (p) { vistas[PROVINCIAS[p]] = true; });
    return Object.keys(vistas).sort(function (a, b) { return a.localeCompare(b, 'es'); });
  }

  // Zona de un concierto por su provincia (la lista de conciertos.js dice
  // "Baleares" donde aquí pone "Illes Balears"). null si es de fuera de España.
  function zonaDeProvincia(provincia) {
    if (!provincia) return null;
    var n = normalizar(provincia);
    var p = NOMBRES[n] || CIUDADES[n];
    return p ? deProvincia(p) : null;
  }

  // ¿Está esa zona dentro del filtro? filtro: '' (todo), 'c:Comunidad' o 'p:Provincia'.
  function dentro(zona, filtro) {
    if (!filtro) return true;
    if (!zona) return false;
    return filtro.slice(0, 2) === 'p:' ? zona.provincia === filtro.slice(2) : zona.comunidad === filtro.slice(2);
  }

  // Botón de zona como el de Explorar: icono, texto y flecha, con el selector
  // del móvil invisible encima. opciones(select) rellena el selector.
  // Devuelve { nodo, select, marcar(valor) }.
  var ICONO_ZONA = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">' +
    '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
    '<circle cx="12" cy="10" r="2.3" fill="currentColor"/></svg>';
  var ICONO_FLECHA = '<svg class="zona-flecha" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">' +
    '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function crearBoton(etiqueta, textoTodo, alCambiar) {
    var nodo = document.createElement('label');
    nodo.className = 'zona-boton';
    nodo.insertAdjacentHTML('beforeend', ICONO_ZONA);
    var texto = document.createElement('span');
    texto.className = 'zona-texto';
    nodo.appendChild(texto);
    nodo.insertAdjacentHTML('beforeend', ICONO_FLECHA);
    var select = document.createElement('select');
    select.setAttribute('aria-label', etiqueta);
    nodo.appendChild(select);
    function marcar(valor) {
      select.value = valor;
      texto.textContent = valor ? valor.slice(2) : textoTodo;
      nodo.classList.toggle('activa', !!valor);
    }
    select.addEventListener('change', function () {
      marcar(select.value);
      alCambiar(select.value);
    });
    return { nodo: nodo, select: select, marcar: marcar };
  }

  // Opciones con todas las comunidades y provincias de España (sin números),
  // para elegir zona aunque todavía no haya nada en ella.
  // pais: 'es' (o nada) o 'pt'. En Portugal, los distritos (un solo nivel).
  function opcionesTodas(select, textoTodo, pais) {
    var opcion = function (valor, texto) {
      var o = document.createElement('option');
      o.value = valor;
      o.textContent = texto;
      return o;
    };
    select.textContent = '';
    select.appendChild(opcion('', textoTodo));
    if (pais === 'pt') {
      DISTRITOS_PT.slice().sort(function (a, b) { return a.localeCompare(b, 'pt'); })
        .forEach(function (d) { select.appendChild(opcion('c:' + d, d)); });
      return;
    }
    comunidades().forEach(function (c) {
      var provincias = provinciasDe(c).sort(function (a, b) { return a.localeCompare(b, 'es'); });
      if (provincias.length < 2) {
        select.appendChild(opcion('c:' + c, c));
        return;
      }
      var grupo = document.createElement('optgroup');
      grupo.label = c;
      grupo.appendChild(opcion('c:' + c, window.T ? T('Toda {zona}', { zona: c }) : 'Toda ' + c));
      provincias.forEach(function (p) { grupo.appendChild(opcion('p:' + p, p)); });
      select.appendChild(grupo);
    });
  }

  window.Zonas = {
    zonaDe: zonaDe,
    zonaDeProvincia: zonaDeProvincia,
    dentro: dentro,
    provinciasDe: provinciasDe,
    comunidades: comunidades,
    crearBoton: crearBoton,
    opcionesTodas: opcionesTodas,
    normalizar: normalizar
  };
})();
