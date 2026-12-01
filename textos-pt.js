/*
 * Textos de Backline en portugués de Portugal (pt-PT).
 *
 * Cada línea es: 'texto en español': 'texto en portugués'.
 * Lo que va entre llaves ({grupo}, {n}...) se rellena solo: no se traduce.
 * Si falta un texto, la app lo enseña en español (y en la vista previa,
 * ?previa=1, lo apunta en la consola como «Falta traducir»).
 *
 * Criterios: portugués europeo, trato de «tu», «banda(s)» para los grupos,
 * «telemóvel», «ecrã principal», «registo», «concertos», «notificações».
 */
(function () {
  'use strict';
  window.TEXTOS = window.TEXTOS || {};
  window.TEXTOS['pt-PT'] = {

    // ---------- Arranque y bienvenida ----------
    'Toca para entrar': 'Toca para entrar',
    'Entrar en Backline': 'Entrar no Backline',
    'Bienvenido a Backline': 'Bem-vindo ao Backline',
    'El backstage de tus grupos favoritos': 'O backstage das tuas bandas favoritas',
    'El backstage de tus grupos favoritos.': 'O backstage das tuas bandas favoritas.',
    'Explora': 'Explora',
    'Descubre más de 300 grupos de la escena underground española.': 'Descobre as bandas da cena underground portuguesa.',
    'Sigue': 'Segue',
    'Sigue a los que te gustan y ten sus novedades en un solo sitio.': 'Segue as de que gostas e tem as novidades delas num só lugar.',
    'Descubre': 'Descobre',
    'Discos, vídeos, conciertos y noticias. Sin publicidad, sin algoritmos.': 'Discos, vídeos, concertos e notícias. Sem publicidade, sem algoritmos.',
    'Empezar a explorar': 'Começar a explorar',
    'Sin cuenta · Sin registro · Gratis': 'Sem conta · Sem registo · Grátis',

    // ---------- Cabecera, pestañas y navegación ----------
    'Backline, ir a Explorar': 'Backline, ir para Explorar',
    'País: {pais}. Cambiar de país': 'País: {pais}. Mudar de país',
    'Secciones': 'Secções',
    'Inicio': 'Início',
    'Explorar': 'Explorar',
    'Conciertos': 'Concertos',
    'Mis grupos': 'As minhas bandas',
    'Acceso': 'Acesso',
    'Mi panel': 'O meu painel',
    'Sobre Backline': 'Sobre o Backline',
    '← Inicio': '← Início',
    '← Explorar': '← Explorar',
    '← Conciertos': '← Concertos',
    'Cerrar': 'Fechar',
    'Mis grupos, 1 solicitud pendiente': 'As minhas bandas, 1 pedido pendente',
    'Mis grupos, {n} solicitudes pendientes': 'As minhas bandas, {n} pedidos pendentes',
    'Mi panel, 1 solicitud pendiente': 'O meu painel, 1 pedido pendente',
    'Mi panel, {n} solicitudes pendientes': 'O meu painel, {n} pedidos pendentes',

    // ---------- Inicio ----------
    'Lo último de los grupos que sigues.': 'O mais recente das bandas que segues.',
    'Apoyar': 'Apoiar',
    'Qué ver en Inicio': 'O que ver em Início',
    'Solo lo publicado por los grupos': 'Só o que as bandas publicam',
    'Ver más': 'Ver mais',
    'Aquí verás lo último de tus grupos': 'Aqui vais ver o mais recente das tuas bandas',
    'Cuando sigas a algún grupo, sus discos, vídeos, noticias y conciertos más recientes aparecerán aquí. Empieza por descubrir la escena.':
      'Quando seguires alguma banda, os discos, vídeos, notícias e concertos mais recentes dela aparecem aqui. Começa por descobrir a cena.',
    'Ir a Explorar': 'Ir para Explorar',
    'Todo': 'Tudo',
    'Discos': 'Discos',
    'Vídeos': 'Vídeos',
    'Noticias': 'Notícias',
    'Tus grupos aún no han publicado nada': 'As tuas bandas ainda não publicaram nada',
    'Tus grupos aún no han publicado discos': 'As tuas bandas ainda não publicaram discos',
    'Tus grupos aún no han publicado vídeos': 'As tuas bandas ainda não publicaram vídeos',
    'Tus grupos aún no han publicado noticias': 'As tuas bandas ainda não publicaram notícias',
    'Tus grupos no tienen conciertos anunciados': 'As tuas bandas não têm concertos anunciados',
    ' en Backline.': ' no Backline.',
    'Cargando…': 'A carregar…',
    'Escuchar {titulo} de {grupo}': 'Ouvir {titulo}, de {grupo}',

    // ---------- Explorar ----------
    'Busca grupos por nombre, estilo o zona.': 'Procura bandas por nome, estilo ou zona.',
    'Buscar grupo por nombre': 'Procurar banda pelo nome',
    'Filtrar por estilo': 'Filtrar por estilo',
    'Filtrar por zona': 'Filtrar por zona',
    'Ordenar lista': 'Ordenar lista',
    'Borrar la búsqueda': 'Apagar a pesquisa',
    'Todos': 'Todos',
    'grupos|Todos': 'Todas',
    'Psicodelia': 'Psicadelismo',
    'Power/Sinfónico': 'Power/Sinfónico',
    'Recién llegados': 'Recém-chegadas',
    'Con conciertos': 'Com concertos',
    '1 grupo': '1 banda',
    '{n} grupos': '{n} bandas',
    'No hay grupos que coincidan.': 'Não há bandas que correspondam.',
    'Quitar filtros': 'Limpar filtros',
    'Toda {zona}': '{zona} (todo)',
    'No se han podido cargar los grupos. Revisa la conexión y vuelve a intentarlo.':
      'Não foi possível carregar as bandas. Verifica a ligação e tenta novamente.',

    // ---------- Mis grupos ----------
    'Los grupos que sigues.': 'As bandas que segues.',
    'Buscar en tus grupos': 'Procurar nas tuas bandas',
    '{n} de {total} grupos': '{n} de {total} bandas',
    'Sigues 1 grupo': 'Segues 1 banda',
    'Sigues {n} grupos': 'Segues {n} bandas',
    'Ninguno de tus grupos se llama así.': 'Nenhuma das tuas bandas tem esse nome.',
    'Aún no sigues a ningún grupo': 'Ainda não segues nenhuma banda',
    'Explora la escena y pulsa <strong>Seguir</strong> en los grupos que te gusten. Aparecerán aquí.':
      'Explora a cena e toca em <strong>Seguir</strong> nas bandas de que gostes. Vão aparecer aqui.',
    'Instalar la app': 'Instalar a app',

    // ---------- Seguir ----------
    'Seguir': 'Seguir',
    'Siguiendo': 'A seguir',
    'Seguir a {grupo}': 'Seguir {grupo}',
    'Dejar de seguir a {grupo}': 'Deixar de seguir {grupo}',

    // ---------- Ficha del grupo ----------
    'No encontramos este grupo.': 'Não encontrámos esta banda.',
    'Portada del último disco de {grupo}': 'Capa do último disco de {grupo}',
    'Compartir': 'Partilhar',
    'Compartir la ficha de {grupo}': 'Partilhar a página de {grupo}',
    '{grupo} en Backline, el backstage de tus grupos favoritos.': '{grupo} no Backline, o backstage das tuas bandas favoritas.',
    'Enlace copiado. Ya puedes pegarlo donde quieras.': 'Ligação copiada. Já a podes colar onde quiseres.',
    'No se ha podido copiar el enlace: {url}': 'Não foi possível copiar a ligação: {url}',
    'Gestionas esta ficha': 'Geres esta página',
    '¿Es tu grupo?': 'É a tua banda?',
    'Ir a mi panel': 'Ir para o meu painel',
    'Gestiona o retira tu ficha': 'Gere ou retira a tua página',
    'Escúchalos': 'Ouve-os',
    'Singles': 'Singles',
    'Discografía': 'Discografia',
    'Novedades': 'Novidades',
    'Próximos conciertos': 'Próximos concertos',
    'Kit de {grupo}': 'Kit de {grupo}',
    'Kit para grupos': 'Kit para bandas',

    // ---------- Novedades (discos, vídeos y noticias) ----------
    'Novedad': 'Novidade',
    'Disco': 'Disco',
    'Single': 'Single',
    'Vídeo': 'Vídeo',
    'Noticia': 'Notícia',
    'sale el {fecha}': 'sai a {fecha}',
    '{titulo}, de {grupo}': '{titulo}, de {grupo}',
    'Ver la imagen a tamaño completo': 'Ver a imagem em tamanho real',
    'Esto ya no está publicado.': 'Isto já não está publicado.',
    'Portada de {titulo}': 'Capa de {titulo}',
    'Escuchar en {servicio}': 'Ouvir no {servicio}',
    'Escuchar en su web': 'Ouvir no site da banda',
    'Ver en {servicio}': 'Ver no {servicio}',
    'Abrir enlace': 'Abrir ligação',
    'No se ha podido cargar. Revisa la conexión y vuelve a intentarlo.': 'Não foi possível carregar. Verifica a ligação e tenta novamente.',

    // ---------- Conciertos ----------
    'Próximas fechas de tus grupos o de toda la escena.': 'Próximas datas das tuas bandas ou de toda a cena.',
    'Concierto': 'Concerto',
    'Gira': 'Digressão',
    '{n} fechas · desde {fecha}': '{n} datas · a partir de {fecha}',
    'Cualquier lugar': 'Qualquer lugar',
    'Conciertos de mis grupos o de todos los grupos de Backline': 'Concertos das minhas bandas ou de todas as bandas do Backline',
    'Filtrar conciertos por zona': 'Filtrar concertos por zona',
    'Ver los conciertos de todos los grupos': 'Ver os concertos de todas as bandas',
    'Aquí verás los conciertos de tus grupos': 'Aqui vais ver os concertos das tuas bandas',
    'Sigue a tus grupos favoritos y te diremos cuándo y dónde tocan.': 'Segue as tuas bandas favoritas e dizemos-te quando e onde tocam.',
    'Cargando conciertos…': 'A carregar concertos…',
    'De momento no hay fechas': 'Para já não há datas',
    'Tus grupos no tienen conciertos anunciados en {zona}.': 'As tuas bandas não têm concertos anunciados em {zona}.',
    'Tus grupos no tienen conciertos anunciados. En cuanto publiquen uno, aparecerá aquí.':
      'As tuas bandas não têm concertos anunciados. Assim que publicarem um, aparece aqui.',
    'Descubrir más grupos': 'Descobrir mais bandas',
    'Ningún grupo de Backline tiene conciertos anunciados en {zona}.': 'Nenhuma banda do Backline tem concertos anunciados em {zona}.',
    'Ningún grupo de Backline tiene conciertos anunciados.': 'Nenhuma banda do Backline tem concertos anunciados.',
    'En cuanto publiquen uno, aparecerá aquí.': 'Assim que publicarem um, aparece aqui.',
    'No se han podido cargar los conciertos. Revisa la conexión y vuelve a intentarlo.':
      'Não foi possível carregar os concertos. Verifica a ligação e tenta novamente.',
    'Cargando concierto…': 'A carregar concerto…',
    'Este concierto ya no está publicado.': 'Este concerto já não está publicado.',
    'Ver el cartel a tamaño completo': 'Ver o cartaz em tamanho real',
    'Cartel del concierto de {grupo}': 'Cartaz do concerto de {grupo}',
    'Fecha': 'Data',
    'Hora': 'Hora',
    'Por confirmar': 'A confirmar',
    'Sala': 'Sala',
    'Dirección': 'Morada',
    'Ciudad': 'Cidade',
    'Precio': 'Preço',
    'Entradas': 'Bilhetes',
    'Comprar entradas': 'Comprar bilhetes',
    'Cómo llegar': 'Como chegar',
    'Añadir al calendario': 'Adicionar ao calendário',
    '{grupo} en {sala}': '{grupo} · {sala}',
    '(hora de Canarias)': '(hora das Canárias)',
    '(hora de {pais})': '(hora de {pais})',
    'No se ha podido cargar el concierto. Revisa la conexión y vuelve a intentarlo.':
      'Não foi possível carregar o concerto. Verifica a ligação e tenta novamente.',

    // Países (conciertos fuera de casa)
    'España': 'Espanha',
    'Alemania': 'Alemanha',
    'Andorra': 'Andorra',
    'Austria': 'Áustria',
    'Bélgica': 'Bélgica',
    'Dinamarca': 'Dinamarca',
    'Eslovenia': 'Eslovénia',
    'Finlandia': 'Finlândia',
    'Francia': 'França',
    'Grecia': 'Grécia',
    'Irlanda': 'Irlanda',
    'Islandia': 'Islândia',
    'Italia': 'Itália',
    'Luxemburgo': 'Luxemburgo',
    'Noruega': 'Noruega',
    'Países Bajos': 'Países Baixos',
    'Polonia': 'Polónia',
    'Portugal': 'Portugal',
    'Reino Unido': 'Reino Unido',
    'República Checa': 'República Checa',
    'Suecia': 'Suécia',
    'Suiza': 'Suíça',

    // ---------- Denunciar una publicación ----------
    'Denunciar esta publicación': 'Denunciar esta publicação',
    'Revisamos cada denuncia a mano y, si hace falta, retiramos la publicación.':
      'Revemos cada denúncia manualmente e, se for preciso, retiramos a publicação.',
    'Motivo': 'Motivo',
    'Contenido ofensivo o inapropiado': 'Conteúdo ofensivo ou inapropriado',
    'No parece publicado por el grupo': 'Não parece ter sido publicado pela banda',
    'Usa algo sin permiso (cartel, foto, música)': 'Usa algo sem autorização (cartaz, foto, música)',
    'Información falsa o engañosa': 'Informação falsa ou enganosa',
    'Otro motivo': 'Outro motivo',
    'Comentario': 'Comentário',
    'Cuéntanos qué pasa (opcional)': 'Conta-nos o que se passa (opcional)',
    'Tu correo (opcional)': 'O teu e-mail (opcional)',
    'Solo por si necesitamos preguntarte algo.': 'Só para o caso de precisarmos de te perguntar alguma coisa.',
    'Enviar denuncia': 'Enviar denúncia',
    'Cancelar': 'Cancelar',
    'Elige un motivo.': 'Escolhe um motivo.',
    'Enviando…': 'A enviar…',
    'Gracias. Hemos recibido tu denuncia y la revisaremos lo antes posible.':
      'Obrigado. Recebemos a tua denúncia e vamos analisá-la o mais depressa possível.',

    // ---------- Avisos al móvil (notificaciones) ----------
    'Recibe un aviso cuando tus grupos publiquen algo': 'Recebe uma notificação quando as tuas bandas publicarem algo',
    'Conciertos, discos, vídeos y noticias de los grupos que sigues. Como mucho uno al día por grupo, sin cuenta y nunca de noche.':
      'Concertos, discos, vídeos e notícias das bandas que segues. No máximo uma por dia por banda, sem conta e nunca de noite.',
    'Activar avisos': 'Ativar notificações',
    'Activando avisos…': 'A ativar notificações…',
    'Avisos activados': 'Notificações ativadas',
    'Te avisaremos cuando tus grupos publiquen conciertos, discos, vídeos o noticias. Nunca de noche. Para silenciar un grupo, toca la campanita de su ficha.':
      'Vamos avisar-te quando as tuas bandas publicarem concertos, discos, vídeos ou notícias. Nunca de noite. Para silenciar uma banda, toca no sino da página dela.',
    'Como administrador, también te avisaremos de cada solicitud nueva para gestionar o retirar una ficha.':
      'Como administrador, também te vamos avisar de cada novo pedido para gerir ou retirar uma página.',
    'Desactivar avisos': 'Desativar notificações',
    'Desactivando avisos…': 'A desativar notificações…',
    'Avisos bloqueados': 'Notificações bloqueadas',
    'Has bloqueado los avisos de Backline en este móvil. Para recibirlos, permítelos en los ajustes del navegador o del móvil y vuelve aquí.':
      'Bloqueaste as notificações do Backline neste telemóvel. Para as receberes, permite-as nas definições do navegador ou do telemóvel e volta aqui.',
    'En iPhone, los avisos solo llegan si Backline está instalada en la pantalla de inicio. Instálala, ábrela desde su icono y vuelve aquí para activarlos.':
      'No iPhone, as notificações só chegam se o Backline estiver instalado no ecrã principal. Instala-o, abre-o a partir do ícone e volta aqui para as ativar.',
    'Cómo instalarla': 'Como instalar',
    'Si al abrirla desde el icono no ves tus grupos, síguelos otra vez desde allí.':
      'Se, ao abrires a partir do ícone, não vires as tuas bandas, volta a segui-las a partir daí.',
    'No has dado permiso para los avisos.': 'Não deste autorização para as notificações.',
    'No se han podido activar los avisos.': 'Não foi possível ativar as notificações.',
    'No se han podido desactivar los avisos. Vuelve a intentarlo.': 'Não foi possível desativar as notificações. Tenta novamente.',
    'La app aún se está preparando. Vuelve a intentarlo en un momento.': 'A app ainda se está a preparar. Tenta novamente daqui a pouco.',
    'Los avisos aún no están preparados.': 'As notificações ainda não estão prontas.',
    'Silenciar avisos': 'Silenciar notificações',
    'Avisos silenciados': 'Notificações silenciadas',
    'Silenciar los avisos de {grupo}': 'Silenciar as notificações de {grupo}',
    'Volver a recibir avisos de {grupo}': 'Voltar a receber notificações de {grupo}',
    'No recibirás avisos de {grupo}. Lo sigues siguiendo.': 'Não vais receber notificações de {grupo}. Continuas a segui-la.',
    'Volverás a recibir avisos de {grupo}.': 'Vais voltar a receber notificações de {grupo}.',

    // ---------- Errores de conexión ----------
    'No se ha podido conectar. Revisa la conexión.': 'Não foi possível ligar. Verifica a ligação.',
    'Backline no admite enlaces a redes sociales.': 'O Backline não aceita ligações para redes sociais.',
    'Revisa los datos: falta algo obligatorio o algún texto es demasiado largo.':
      'Verifica os dados: falta algo obrigatório ou algum texto é demasiado longo.',
    'Ya tienes una solicitud pendiente como esta. Espera a que la revisemos.': 'Já tens um pedido pendente igual a este. Aguarda que o analisemos.',
    'El código no es correcto o ha caducado. Pide uno nuevo.': 'O código não está correto ou expirou. Pede um novo.',
    'Has pedido varios códigos seguidos. Espera unos minutos y vuelve a probar.': 'Pediste vários códigos seguidos. Espera uns minutos e tenta outra vez.',
    'Revisa el correo: no parece válido.': 'Verifica o e-mail: não parece válido.',
    'No tienes permiso para hacer esto.': 'Não tens permissão para fazer isto.',
    'Algo ha fallado ({error}).': 'Algo correu mal ({error}).',

    // ---------- Instalar la app ----------
    'Instala Backline en tu móvil': 'Instala o Backline no teu telemóvel',
    'Ahora no': 'Agora não',
    'Instalar Backline': 'Instalar o Backline',
    'Copiar enlace': 'Copiar ligação',
    'Enlace copiado. Abre {navegador}, pégalo en la barra de direcciones y vuelve a ver este recuadro.':
      'Ligação copiada. Abre o {navegador}, cola-a na barra de endereço e volta a ver esta caixa.',
    'No se ha podido copiar. Escribe esta dirección en {navegador}:': 'Não foi possível copiar. Escreve este endereço no {navegador}:',
    'el navegador del móvil': 'navegador do telemóvel',
    'Backline ya está en tu pantalla de inicio. Ábrela desde su icono para usarla como una app más.':
      'O Backline já está no teu ecrã principal. Abre-o a partir do ícone para o usares como qualquer outra app.',
    'Estás viendo Backline dentro de otra app (WhatsApp, Instagram, Telegram…). Desde aquí no se puede instalar: hay que abrirla en {navegador}.':
      'Estás a ver o Backline dentro de outra app (WhatsApp, Instagram, Telegram…). A partir daqui não é possível instalá-lo: tens de o abrir no {navegador}.',
    'Tendrás Backline en tu pantalla de inicio, como una app más. Son tres toques:':
      'Vais ter o Backline no ecrã principal, como qualquer outra app. São três toques:',
    'Tendrás Backline en tu pantalla de inicio, como una app más: se abre a pantalla completa y sin barras del navegador.':
      'Vais ter o Backline no ecrã principal, como qualquer outra app: abre em ecrã inteiro e sem as barras do navegador.',
    'Si no aparece «Añadir a pantalla de inicio», abre esta página en Safari.':
      'Se não aparecer «Adicionar ao ecrã principal», abre esta página no Safari.',
    'Busca en el menú del navegador la opción Instalar o Añadir a pantalla de inicio.':
      'Procura no menu do navegador a opção Instalar ou Adicionar ao ecrã principal.',
    'Backline está pensada para el móvil, pero también puedes instalarla en este ordenador.':
      'O Backline foi pensado para o telemóvel, mas também o podes instalar neste computador.',
    'Backline está pensada para el móvil. Abre este enlace en tu móvil y desde allí podrás instalarla.':
      'O Backline foi pensado para o telemóvel. Abre esta ligação no teu telemóvel e poderás instalá-lo a partir daí.',
    // Pasos (los nombres en negrita son los de los menús del móvil en portugués)
    'Toca el menú de esta pantalla (': 'Toca no menu deste ecrã (',
    ' o el icono de compartir) y elige ': ' ou no ícone de partilha) e escolhe ',
    'Abrir en Safari': 'Abrir no Safari',
    'Si no aparece, copia el enlace con el botón de abajo y pégalo en Safari.': 'Se não aparecer, copia a ligação com o botão abaixo e cola-a no Safari.',
    'Toca el menú ': 'Toca no menu ',
    ' de arriba a la derecha y elige ': ' no canto superior direito e escolhe ',
    'Abrir en Chrome': 'Abrir no Chrome',
    ' (o «Abrir en el navegador»).': ' (ou «Abrir no navegador»).',
    'Si no aparece, copia el enlace con el botón de abajo y pégalo en Chrome.': 'Se não aparecer, copia a ligação com o botão abaixo e cola-a no Chrome.',
    'Toca el botón ': 'Toca no botão ',
    '. Si no lo ves, toca antes ': '. Se não o vires, toca primeiro em ',
    'Desliza hacia abajo y elige ': 'Desliza para baixo e escolhe ',
    'Añadir a pantalla de inicio': 'Adicionar ao ecrã principal',
    'Pulsa ': 'Toca em ',
    'Añadir': 'Adicionar',
    '. Ya puedes abrir Backline desde su icono.': '. Já podes abrir o Backline a partir do ícone.',
    ' de abajo a la derecha.': ' no canto inferior direito.',
    'Elige ': 'Escolhe ',
    'Añadir página a': 'Adicionar página a',
    'Pantalla de inicio': 'Ecrã principal',
    ' del navegador.': ' do navegador.',
    'Instalar': 'Instalar',
    ' o ': ' ou ',
    'Confirma con ': 'Confirma com ',
    ' del navegador, arriba a la derecha.': ' do navegador, no canto superior direito.',
    'Instalar aplicación': 'Instalar aplicação',

    // ---------- Sobre Backline ----------
    'Por qué nace': 'Porque nasce',
    'Backline nace dentro de la propia escena, de la mano de un crítico de DPRP.net y asiduo de estos grupos, en sala y en disco. Seguirlos obligaba a ir de web en web, y más de una vez un concierto se descubría cuando ya había pasado.':
      'O Backline nasce dentro da própria cena, pela mão de um crítico do DPRP.net e seguidor assíduo destas bandas, ao vivo e em disco. Acompanhá-las obrigava a saltar de site em site e, mais de uma vez, só se dava por um concerto depois de ele ter acontecido.',
    'De ahí la idea: reunir la actividad de la escena independiente en un único lugar, directo y sin ruido. Lo que el grupo publica, tú lo ves. Nada más.':
      'Daí a ideia: reunir a atividade da cena independente num único lugar, direto e sem ruído. O que a banda publica, tu vês. Nada mais.',
    'Cómo funciona': 'Como funciona',
    'Sigue a los grupos que te gusten: sus conciertos, discos, vídeos y noticias te aparecen en Inicio.':
      'Segue as bandas de que gostas: os concertos, discos, vídeos e notícias delas aparecem-te em Início.',
    'Activa los avisos y te llegará una notificación cuando publiquen algo. Nunca de noche.':
      'Ativa as notificações e vais receber um aviso quando publicarem algo. Nunca de noite.',
    'Cada disco lleva a Bandcamp, Spotify, Apple Music o la web del grupo, donde se escucha y se compra.':
      'Cada disco leva ao Bandcamp, Spotify, Apple Music ou ao site da banda, onde se ouve e se compra.',
    'Los grupos publican ellos mismos desde su panel. Solo lo que publican: sin publicidad y sin algoritmos.':
      'São as próprias bandas que publicam, a partir do painel delas. Só o que publicam: sem publicidade e sem algoritmos.',
    'Apoya el proyecto': 'Apoia o projeto',
    'Backline es gratis y lo seguirá siendo, para fans y para grupos. Si te resulta útil y quieres ayudar a mantenerla, puedes hacer una aportación de una sola vez.':
      'O Backline é gratuito e vai continuar a sê-lo, para fãs e para bandas. Se te é útil e queres ajudar a mantê-lo, podes fazer um contributo único.',
    'Apoyar en Ko-fi ↗': 'Apoiar no Ko-fi ↗',
    'Eliges el importe y pagas con tarjeta, PayPal, Apple Pay o Google Pay en Ko-fi. Backline no ve tus datos de pago. Gracias: no cambia nada en la app, es solo una forma de echar una mano.':
      'Escolhes o valor e pagas com cartão, PayPal, Apple Pay ou Google Pay no Ko-fi. O Backline não vê os teus dados de pagamento. Obrigado: não muda nada na app, é só uma forma de dar uma ajuda.',
    'Contacto': 'Contacto',
    '¿Una sugerencia, un error, un grupo que falta? Escribe a ': 'Uma sugestão, um erro, uma banda em falta? Escreve para ',
    'Si ves algo inapropiado en una publicación, usa «Denunciar esta publicación», al final de cada concierto, disco, vídeo o noticia.':
      'Se vires algo inapropriado numa publicação, usa «Denunciar esta publicação», no fim de cada concerto, disco, vídeo ou notícia.',
    'Privacidad': 'Privacidade',
    'Condiciones de uso': 'Condições de utilização'
  };
})();
