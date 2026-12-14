// Backline — «Lo mejor de 2026» dentro de la app (#/lo-mejor).
//
// Una selección de 12 discos del año por país, elegida por Ignacio como
// crítico, con una frase suya por disco. Es una pantalla aparte, fuera de
// Inicio: no toca «lo que el grupo publica, el fan lo ve». Sin números ni
// ranking. Cada disco lleva a escucharlo (Bandcamp o Apple Music) y a la
// ficha del grupo dentro de la app.
//
// Los mismos datos están en las páginas web lo-mejor-2026.html y
// o-melhor-2026.html: si se cambia algo aquí, cambiarlo también allí.
//
// Orden que usa el resto de la app:
//   LoMejor.hay(codigoPais)                 ¿hay lista para ese país?
//   LoMejor.tarjeta(contenedor, codigoPais) tarjeta de acceso (en Explorar)
//   LoMejor.pintar(contenedor, codigoPais)  la pantalla completa

(function () {
  'use strict';

  var ANIO = 2026;
  var LISTAS = {
    es: [
    {
      "id": "quaoar",
      "grupo": "Quaoar",
      "disco": "Five Friends Floating",
      "estilos": "Rock progresivo / Stoner / Grunge",
      "ciudad": "Bilbao",
      "enlace": "https://quaoar.bandcamp.com/album/five-friends-floating-2",
      "portada": "https://f4.bcbits.com/img/a3884003755_10.jpg",
      "frase": "11 años después vuelven con esta joya. Otra más. 6 temazos redondos."
    },
    {
      "id": "annacrusa",
      "grupo": "Annacrusa",
      "disco": "Perder la fe",
      "estilos": "Rock alternativo / Rock progresivo / Rock experimental",
      "ciudad": "Castellón de la Plana",
      "enlace": "https://annacrusa.bandcamp.com/album/perder-la-fe",
      "portada": "https://f4.bcbits.com/img/a1389708757_10.jpg",
      "frase": "Auténtica maravilla de disco. No sé ni qué hacen en Backline; deberían estar llenando estadios."
    },
    {
      "id": "the-toucan-puffins",
      "grupo": "The Toucan Puffins",
      "disco": "The Toucan Puffins and the Giant Muffin",
      "estilos": "Rock progresivo / Prog folk",
      "ciudad": "Madrid",
      "enlace": "https://thetoucanpuffins.bandcamp.com/album/the-toucan-puffins-and-the-giant-muffin",
      "portada": "https://f4.bcbits.com/img/a2408594084_10.jpg",
      "frase": "¿Qué es esto? ¿En serio tenemos esto aquí y nadie se ha dado cuenta? ¡Pog rock mundial!"
    },
    {
      "id": "le-temps-du-loup",
      "grupo": "Le Temps du Loup",
      "disco": "Herida",
      "estilos": "Post-rock / Post-metal",
      "ciudad": "Madrid",
      "enlace": "https://letempsduloup.bandcamp.com/album/herida",
      "portada": "https://f4.bcbits.com/img/a3165814267_10.jpg",
      "frase": "¿En serio tengo que justificar que estos monstruos estén en este listado? Discazo y punto."
    },
    {
      "id": "syberia",
      "grupo": "Syberia",
      "disco": "Quan tot s'apagui",
      "estilos": "Post-rock / Post-metal instrumental",
      "ciudad": "Barcelona",
      "enlace": "https://syberia.bandcamp.com/album/quan-tot-sapagui",
      "portada": "https://f4.bcbits.com/img/a2832811043_10.jpg",
      "frase": "Ni post-rock ni post-metal ni nada: potencia rock es lo que hacen estos tíos. Brutal."
    },
    {
      "id": "el-altar-del-holocausto",
      "grupo": "El Altar del Holocausto",
      "disco": "ECOS",
      "estilos": "Post-rock instrumental / Doom / Post-metal",
      "ciudad": "Salamanca",
      "enlace": "https://elaltardelholocausto.bandcamp.com/album/ecos",
      "portada": "https://f4.bcbits.com/img/a3241812903_10.jpg",
      "frase": "A estos ni los presento. Vaya disco se han sacado de la manga esa que tienen. Si queda alguien por ahí que no los haya visto en directo… que vuele. Tienen uno de los mejores directos que se pueden encontrar ahora mismo."
    },
    {
      "id": "le-mur",
      "grupo": "Le Mur",
      "disco": "BRUTO",
      "estilos": "Rock alternativo / Post-rock",
      "ciudad": "Murcia",
      "enlace": "https://lemuralternative.bandcamp.com/album/bruto",
      "portada": "https://f4.bcbits.com/img/a0437945656_10.jpg",
      "frase": "Muy bruto este disco. Adictivo por la mezcla de estilos, sorpresas, letras. Lo tiene todo."
    },
    {
      "id": "mientras-las-abejas-duermen",
      "grupo": "Mientras las abejas duermen",
      "disco": "MLAD",
      "estilos": "Psicodélico / Stoner / Doom",
      "ciudad": "Sierra de Cádiz",
      "enlace": "https://mientraslasabejasduermen.bandcamp.com/album/mlad",
      "portada": "https://f4.bcbits.com/img/a2017494592_10.jpg",
      "frase": "¿Rock progresivo, stoner, psicodelia, shoegaze, stoner, heavy, y todo a la vez? Imposible. Sujétame el cubata…"
    },
    {
      "id": "kirson",
      "grupo": "Kirson",
      "disco": "KATABASIS",
      "estilos": "Stoner / Grunge / Rock alternativo",
      "ciudad": "Zamora",
      "enlace": "https://kirson.bandcamp.com/album/katabasis",
      "portada": "https://f4.bcbits.com/img/a2224247269_10.jpg",
      "frase": "¿Masters of Reality viven ahora en Zamora? Esto suena auténtico por los cuatro costados. Ojo a esta banda."
    },
    {
      "id": "un-lugar-tranquilo",
      "grupo": "Un Lugar Tranquilo",
      "disco": "Eterno Retorno",
      "estilos": "Post-hardcore / Emo / Indie rock",
      "ciudad": "Madrid",
      "enlace": "https://unlugartranquilo.bandcamp.com/album/eterno-retorno",
      "portada": "https://f4.bcbits.com/img/a2932978360_10.jpg",
      "frase": "¿Un EP de 2 canciones aquí? Sí, porque sí. Y porque son 2 pedazo de canciones que prometen algo grande que hace falta ya."
    },
    {
      "id": "teksuo",
      "grupo": "Teksuo",
      "disco": "The Glow Before I Go",
      "estilos": "Metal alternativo / Metalcore",
      "ciudad": "Asturias",
      "enlace": "https://teksuo.bandcamp.com/album/the-glow-before-i-go",
      "portada": "https://f4.bcbits.com/img/a3882318271_10.jpg",
      "frase": "5 discos y por aquí sin enterarnos… No tenemos perdón. Ellos dicen metalcore, pero por aquí decimos tremendo."
    },
    {
      "id": "lina-morgan-freeman",
      "grupo": "Lina Morgan Freeman",
      "disco": "Luz",
      "estilos": "Metal moderno / Metal melódico",
      "ciudad": "Valencia",
      "enlace": "https://music.apple.com/es/album/luz/1847010765",
      "portada": "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/eb/67/e1/eb67e12a-f76d-c32f-3982-fad31d6b7121/artwork.jpg/600x600bb.jpg",
      "frase": "¿Alguien se puede creer que esto sea un disco debut? Pues lo es, y es increíble. Ahí lo dejo, no pienso decir nada más."
    }
  ],
    pt: [
    {
      "id": "daymoon",
      "grupo": "Daymoon",
      "disco": "WEDNESDAY",
      "estilos": "Rock progressivo / Art rock",
      "ciudad": "Sintra",
      "enlace": "https://daymoon.bandcamp.com/album/wednesday",
      "portada": "https://f4.bcbits.com/img/a1920736913_10.jpg",
      "frase": "Uma mistura interessante de quase tudo o que se pode tocar, mas sem bateria. Sim, sem bateria."
    },
    {
      "id": "mostly-nothing",
      "grupo": "Mostly Nothing",
      "disco": "Optimistic",
      "estilos": "Rock progressivo / Metal progressivo instrumental",
      "ciudad": "Guimarães",
      "enlace": "https://mostlynothing.bandcamp.com/album/optimistic",
      "portada": "https://f4.bcbits.com/img/a1881523358_10.jpg",
      "frase": "Músico de formação clássica que passou a guitarrista de rock progressivo e daí a paisagens sonoras. Não há melhor forma de o descrever."
    },
    {
      "id": "apotheus",
      "grupo": "Apotheus",
      "disco": "The Complex Permutation",
      "estilos": "Metal progressivo melódico",
      "ciudad": "Paços de Ferreira",
      "enlace": "https://apotheus.bandcamp.com/album/the-complex-permutation",
      "portada": "https://f4.bcbits.com/img/a4018426405_10.jpg",
      "frase": "Complicado, o conceito deste disco; muito fácil de explicar, a música destes tipos: prog metal brilhante."
    },
    {
      "id": "this-penguin-can-fly",
      "grupo": "This Penguin Can Fly",
      "disco": "Now",
      "estilos": "Post-rock / Math rock / Prog",
      "ciudad": "Guimarães",
      "enlace": "https://thispenguincanfly.bandcamp.com/album/now",
      "portada": "https://f4.bcbits.com/img/a0241570754_10.jpg",
      "frase": "Então achas que sabes do que se trata isto do post-rock? Experimenta isto."
    },
    {
      "id": "first-breath-after-coma",
      "grupo": "First Breath After Coma",
      "disco": "A Residência",
      "estilos": "Post-rock / Indie",
      "ciudad": "Leiria",
      "enlace": "https://fbac.bandcamp.com/album/a-resid-ncia",
      "portada": "https://f4.bcbits.com/img/a1053895381_10.jpg",
      "frase": "Alguém me ajude a definir este disco. Bem, melhor não: é tão bom que tanto me faz o que seja."
    },
    {
      "id": "alcatune",
      "grupo": "ALCATUNE",
      "disco": "Re-entry Guidance For A Crash",
      "estilos": "Post-rock / Ambient",
      "ciudad": "Lisboa",
      "enlace": "https://alcatune.bandcamp.com/album/re-entry-guidance-for-a-crash",
      "portada": "https://f4.bcbits.com/img/a1309202154_10.jpg",
      "frase": "Porque é que esta banda não joga nas grandes ligas? Este disco entra-te diretamente nas veias."
    },
    {
      "id": "thrownness",
      "grupo": "Thrownness",
      "disco": "Marrow Part II: A Fire Through The Ether",
      "estilos": "Sludge / Post-metal",
      "ciudad": "Lisboa",
      "enlace": "https://thrownnessofficial.bandcamp.com/album/marrow-part-ii-a-fire-through-the-ether",
      "portada": "https://f4.bcbits.com/img/a0880726012_10.jpg",
      "frase": "Apenas três canções. Longas. Paciência, se quiseres sair dessa escuridão. Se calhar, não queres."
    },
    {
      "id": "lord-of-confusion",
      "grupo": "Lord of Confusion",
      "disco": "The Weight Of Life",
      "estilos": "Doom metal / Psicadelismo",
      "ciudad": "Leiria",
      "enlace": "https://lordofconfusion.bandcamp.com/album/the-weight-of-life",
      "portada": "https://f4.bcbits.com/img/a2877653998_10.jpg",
      "frase": "Do mais sombrio que vais ouvir este ano e, não sei como, viciante."
    },
    {
      "id": "orangotango",
      "grupo": "ORANGOTANGO",
      "disco": "Empyrean",
      "estilos": "Rock progressivo / Psicadelismo / Stoner",
      "ciudad": "Porto",
      "enlace": "https://orangotango.bandcamp.com/album/empyrean",
      "portada": "https://f4.bcbits.com/img/a2358326830_10.jpg",
      "frase": "Sou eu, ou a mistura de rock progressivo e stoner soa cada vez melhor? Se calhar é da idade…"
    },
    {
      "id": "jesus-the-snake",
      "grupo": "Jesus the Snake",
      "disco": "Ethereal Waters",
      "estilos": "Rock psicadélico instrumental / Stoner",
      "ciudad": "Vizela",
      "enlace": "https://jesusthesnake.bandcamp.com/album/ethereal-waters-2",
      "portada": "https://f4.bcbits.com/img/a2476048548_10.jpg",
      "frase": "Este disco prende-te entre o psicadélico e o progressivo enquanto flutuas no espaço. Saiu-me assim."
    },
    {
      "id": "the-black-wizards",
      "grupo": "The Black Wizards",
      "disco": "Force Majeure & The Acts Of God",
      "estilos": "Stoner / Heavy psych / Blues rock",
      "ciudad": "Porto",
      "enlace": "https://theblackwizards.bandcamp.com/album/force-majeure-the-acts-of-god",
      "portada": "https://f4.bcbits.com/img/a0656214431_10.jpg",
      "frase": "Rock direto. Alguém precisa de mais alguma coisa para viver?"
    },
    {
      "id": "travo",
      "grupo": "TRAVO",
      "disco": "WASTELAND",
      "estilos": "Heavy psych / Space rock / Garage",
      "ciudad": "Braga",
      "enlace": "https://travoband.bandcamp.com/album/wasteland",
      "portada": "https://f4.bcbits.com/img/a2936911255_10.jpg",
      "frase": "Basta carregares no play da primeira canção e vais ver: discaço e ponto final."
    }
  ]
  };
  // Páginas web para compartir la lista fuera de la app.
  var PAGINAS = { es: 'lo-mejor-2026.html', pt: 'o-melhor-2026.html' };
  var DIRECCION = 'https://backlineapp.github.io/backline/';

  function crear(etiqueta, clase, texto) {
    var n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto != null) n.textContent = texto;
    return n;
  }

  function lista(codigo) { return LISTAS[codigo] || []; }
  function hay(codigo) { return lista(codigo).length > 0; }

  function esApple(url) { return /music\.apple\.com/.test(url || ''); }

  // Tarjeta de acceso, arriba de Explorar, con el aire del pase de backstage.
  function tarjeta(contenedor, codigo) {
    contenedor.textContent = '';
    contenedor.hidden = !hay(codigo);
    if (!hay(codigo)) return;
    var a = crear('a', 'lomejor-tarjeta');
    a.href = '#/lo-mejor';
    var portadas = crear('span', 'lomejor-tarjeta-portadas');
    portadas.setAttribute('aria-hidden', 'true');
    lista(codigo).slice(0, 4).forEach(function (d) {
      var img = document.createElement('img');
      img.src = d.portada; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', function () { img.style.visibility = 'hidden'; });
      portadas.appendChild(img);
    });
    var texto = crear('span', 'lomejor-tarjeta-texto');
    texto.appendChild(crear('span', 'lomejor-tarjeta-etiqueta', 'ALL ACCESS · ' + ANIO));
    texto.appendChild(crear('span', 'lomejor-tarjeta-titulo', T('Lo mejor de {anio}', { anio: ANIO })));
    texto.appendChild(crear('span', 'lomejor-tarjeta-sub', T('12 discos de la escena underground')));
    a.appendChild(portadas);
    a.appendChild(texto);
    contenedor.appendChild(a);
  }

  function pintar(contenedor, codigo) {
    contenedor.textContent = '';
    var cab = crear('header', 'lomejor-cabecera');
    cab.appendChild(crear('p', 'lomejor-etiqueta', 'ALL ACCESS · ' + ANIO));
    cab.appendChild(crear('h1', null, T('Lo mejor de {anio}', { anio: ANIO })));
    cab.appendChild(crear('p', 'lomejor-entradilla', T('12 discos de la escena underground, sin orden ni números. Escúchalos y, si te gustan, cómpralos: es la mejor forma de apoyar a los grupos.')));
    contenedor.appendChild(cab);

    var ul = crear('ul', 'lomejor-lista');
    lista(codigo).forEach(function (d) {
      var li = crear('li', 'lomejor-disco');
      var portada = document.createElement('img');
      portada.className = 'lomejor-portada';
      portada.src = d.portada; portada.alt = T('Portada de {disco}', { disco: d.disco }); portada.loading = 'lazy';
      portada.addEventListener('error', function () { portada.style.visibility = 'hidden'; });
      li.appendChild(portada);
      var cuerpo = crear('div', 'lomejor-cuerpo');
      cuerpo.appendChild(crear('p', 'lomejor-grupo', d.grupo));
      cuerpo.appendChild(crear('p', 'lomejor-titulo', d.disco));
      cuerpo.appendChild(crear('p', 'lomejor-detalle', [d.estilos, d.ciudad].filter(Boolean).join(' · ')));
      if (d.frase) cuerpo.appendChild(crear('p', 'lomejor-frase', '«' + d.frase + '»'));
      var botones = crear('div', 'lomejor-botones');
      var escuchar = crear('a', 'boton boton-pequeno', esApple(d.enlace) ? T('Escuchar en Apple Music') : T('Escuchar y comprar'));
      escuchar.href = d.enlace; escuchar.target = '_blank'; escuchar.rel = 'noopener noreferrer';
      var ver = crear('a', 'boton boton-pequeno boton-secundario', T('Ver grupo'));
      ver.href = '#/grupo/' + encodeURIComponent(d.id);
      botones.appendChild(escuchar);
      botones.appendChild(ver);
      cuerpo.appendChild(botones);
      li.appendChild(cuerpo);
      ul.appendChild(li);
    });
    contenedor.appendChild(ul);

    var pie = crear('p', 'lomejor-pie');
    pie.appendChild(crear('span', null, T('Una selección de Backline. Apoya a los grupos: compra sus discos.')));
    contenedor.appendChild(pie);

    var compartir = crear('button', 'boton boton-secundario lomejor-compartir', T('Compartir la lista'));
    compartir.type = 'button';
    compartir.addEventListener('click', function () {
      var url = DIRECCION + (PAGINAS[codigo] || PAGINAS.es);
      var titulo = T('Lo mejor de {anio}', { anio: ANIO }) + ' · Backline';
      if (navigator.share) { navigator.share({ title: titulo, url: url }).catch(function () {}); return; }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { compartir.textContent = T('Enlace copiado'); }, function () {});
    });
    contenedor.appendChild(compartir);
  }

  window.LoMejor = { hay: hay, tarjeta: tarjeta, pintar: pintar, ANIO: ANIO };
})();
