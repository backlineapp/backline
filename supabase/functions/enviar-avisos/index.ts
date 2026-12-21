// backline — función "enviar-avisos" (Supabase Edge Function).
//
// La llama la tarea programada de Supabase cada 5 minutos, solo cuando hay
// algo que enviar (ver supabase/4-avisos.sql). Hace esto:
//   1. Comprueba la clave de las tareas: nadie más puede ponerla en marcha.
//   2. Pide a la base de datos los avisos que tocan ahora (avisos_preparar
//      ya aplica las reglas: 10 minutos de espera, uno por grupo y día,
//      nada de 23:00 a 9:00).
//   3. Escribe el texto: "Dry River · Nueva gira: 6 fechas",
//      "Dry River · Concierto en Castellón, 14 nov", "Dry River · Nuevo disco: …",
//      "Dry River · Nuevo vídeo: …" o "Dry River · …" (título de la noticia).
//   4. Lo cifra para cada móvil (solo ese móvil puede leerlo) y lo envía.
//   5. Además, avisa al móvil del administrador de cada solicitud nueva:
//      "Backline · Dry River quiere gestionar su ficha" o "… pide retirar su
//      ficha" (avisos_preparar_admin: sin espera ni límite, nunca de noche).
//   6. Avisa a quien acaba de ser aprobado para gestionar una ficha:
//      "Backline · Ya gestionáis la ficha de Dry River"
//      (avisos_preparar_aprobaciones: solo a sus móviles, nunca de noche).
//   7. Avisa a quienes gestionan alguna ficha, y a los fans que marcaron
//      «Novedades de Backline», de cada comunicado del administrador:
//      "Backline · [título]" (avisos_preparar_comunicados: uno por móvil,
//      nunca de noche). Si trae un botón [Texto](#/ruta), abre esa pantalla.
//   8. Avisa al administrador de cada denuncia nueva de una publicación:
//      "Backline · Denuncia en Dry River" (avisos_preparar_denuncias).
//   9. Borra los móviles que ya no aceptan avisos.
//
// Idioma: cada aviso de un grupo va en el idioma de su país (los de
// grupos.json en español; los de grupos-pt.json en portugués de Portugal).
// Lo que recibe el administrador (solicitudes y denuncias) va siempre en
// español, y los comunicados, tal y como los escribe el administrador.
//
// Los móviles con la app de Android (Google Play) tienen una dirección que
// empieza por "fcm:": a esos se les envía a través de Google Firebase, sin
// cifrar nosotros (ya lo protege Android).
//
// Los móviles con la app de iPhone (App Store) tienen una dirección que
// empieza por "apns:": a esos se les envía a través de Apple (APNs), con la
// llave de avisos de Apple.
//
// Se pega entero en el editor de funciones de Supabase. No necesita nada más.
// Secretos que usa (Edge Functions > Secrets), NUNCA en el repositorio:
//   VAPID_PUBLICA, VAPID_PRIVADA, CLAVE_TAREAS
//   FCM_CUENTA: el archivo de la "cuenta de servicio" de Firebase, entero.
//     Si falta, los avisos de la web salen igual y los de Android esperan.
//   APNS_CLAVE: el archivo .p8 de la llave de avisos de Apple, entero.
//   APNS_ID: el «Key ID» de esa llave (10 letras).
//   APNS_EQUIPO: el «Team ID» de la cuenta de desarrollador (10 letras).
//     Si falta alguno, los avisos de iPhone esperan (los demás salen igual).
// y los que Supabase pone solo: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY.

const APP = "https://backlinescene.com/";
// Una lista de grupos por país, con su idioma y el país que es "casa".
const PAISES: { archivo: string; idioma: Idioma }[] = [
  { archivo: "grupos.json", idioma: "es" },
  { archivo: "grupos-pt.json", idioma: "pt" },
];
type Idioma = "es" | "pt";

// Textos de los avisos de los grupos, por idioma.
const TX = {
  es: {
    casa: "España",
    meses: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
    y: " y ",
    nuevoSingle: "Nuevo single", nuevoDisco: "Nuevo disco", sale: (d: string) => `Sale el ${d}.`,
    escucharlo: "Toca para escucharlo.", nuevoVideo: "Nuevo vídeo", verlo: "Toca para verlo.", leerla: "Toca para leerla.",
    nuevaGira: (n: number) => `Nueva gira: ${n} ${n === 1 ? "fecha" : "fechas"}`, verFechas: "Toca para ver las fechas.",
    conciertoEn: (l: string, d: string) => `Concierto en ${l}, ${d}`,
    girasNuevas: (n: number) => n === 1 ? "nueva gira" : `${n} giras nuevas`,
    conciertosNuevos: (n: number) => n === 1 ? "1 concierto nuevo" : `${n} conciertos nuevos`,
    novedades: "Novedades", verTodo: "Toca para verlo todo.",
    cuentas: { disco: ["disco", "discos"], single: ["single", "singles"], gira: ["gira", "giras"], concierto: ["concierto", "conciertos"], video: ["vídeo", "vídeos"], noticia: ["noticia", "noticias"] },
    aprobada: (n: string) => `Backline · Ya gestionáis la ficha de ${n}`,
    aprobadaTexto: "Ya podéis publicar conciertos, discos, vídeos y noticias. Toca para ir a tu panel.",
    paises: {} as Record<string, string>,
  },
  pt: {
    casa: "Portugal",
    meses: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    y: " e ",
    nuevoSingle: "Novo single", nuevoDisco: "Novo disco", sale: (d: string) => `Sai a ${d}.`,
    escucharlo: "Toca para ouvir.", nuevoVideo: "Novo vídeo", verlo: "Toca para ver.", leerla: "Toca para ler.",
    nuevaGira: (n: number) => `Nova digressão: ${n} ${n === 1 ? "data" : "datas"}`, verFechas: "Toca para ver as datas.",
    conciertoEn: (l: string, d: string) => `Concerto em ${l}, ${d}`,
    girasNuevas: (n: number) => n === 1 ? "nova digressão" : `${n} digressões novas`,
    conciertosNuevos: (n: number) => n === 1 ? "1 concerto novo" : `${n} concertos novos`,
    novedades: "Novidades", verTodo: "Toca para ver tudo.",
    cuentas: { disco: ["disco", "discos"], single: ["single", "singles"], gira: ["digressão", "digressões"], concierto: ["concerto", "concertos"], video: ["vídeo", "vídeos"], noticia: ["notícia", "notícias"] },
    aprobada: (n: string) => `Backline · Já gerem a página de ${n}`,
    aprobadaTexto: "Já podem publicar concertos, discos, vídeos e notícias. Toca para ir ao vosso painel.",
    // Los países se guardan en español; en los avisos en portugués se escriben así.
    paises: {
      "España": "Espanha", "Alemania": "Alemanha", "Austria": "Áustria", "Eslovenia": "Eslovénia", "Finlandia": "Finlândia",
      "Francia": "França", "Grecia": "Grécia", "Islandia": "Islândia", "Italia": "Itália", "Países Bajos": "Países Baixos",
      "Polonia": "Polónia", "Suecia": "Suécia", "Suiza": "Suíça",
    } as Record<string, string>,
  },
};
// Si un móvil está apagado, el aviso le espera hasta 1 día.
const CADUCIDAD_SEGUNDOS = 24 * 3600;
// Avisos que se envían a la vez.
const A_LA_VEZ = 10;

type Fecha = { id: string; fecha: string; ciudad: string; pais: string | null; sala: string };
type Publicacion = {
  id: string;
  tipo: string;
  titulo: string | null;
  formato?: string | null;
  salida?: string | null;
  texto?: string | null;
  fechas: Fecha[] | null;
};
type Suscripcion = { endpoint: string; p256dh: string | null; auth: string };
type Lote = { grupo_id: string; publicaciones: Publicacion[]; suscripciones: Suscripcion[] };
type Solicitud = { id: string; grupo_id: string; tipo: string };
type LoteAdmin = { solicitudes: Solicitud[]; suscripciones: Suscripcion[] };
type Aprobacion = { solicitud_id: string; grupo_id: string; suscripciones: Suscripcion[] };
type Comunicado = { id: string; titulo: string; texto: string };
type LoteComunicados = { comunicados: Comunicado[]; suscripciones: Suscripcion[] };
type Denuncia = { id: string; grupo_id: string; motivo: string };
type LoteDenuncias = { denuncias: Denuncia[]; suscripciones: Suscripcion[] };
export type Aviso = { titulo: string; texto: string; ruta: string; etiqueta: string; idioma?: string };

// ---------- Utilidades de bytes ----------

const codificador = new TextEncoder();

function aBase64url(bytes: Uint8Array): string {
  let binario = "";
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function deBase64url(texto: string) {
  let b = texto.replace(/-/g, "+").replace(/_/g, "/");
  while (b.length % 4) b += "=";
  const binario = atob(b);
  const salida = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) salida[i] = binario.charCodeAt(i);
  return salida;
}

function unir(...partes: Uint8Array[]) {
  const total = partes.reduce((n, p) => n + p.length, 0);
  const salida = new Uint8Array(total);
  let i = 0;
  for (const p of partes) {
    salida.set(p, i);
    i += p.length;
  }
  return salida;
}

// ---------- Firma VAPID (dice a Google/Apple/Mozilla que el aviso es nuestro) ----------

let clavePrivadaVapid: CryptoKey | null = null;

async function clavePrivada(publica: string, privada: string): Promise<CryptoKey> {
  if (clavePrivadaVapid) return clavePrivadaVapid;
  const pub = deBase64url(publica);
  if (pub.length !== 65 || pub[0] !== 4) throw new Error("VAPID_PUBLICA no es válida");
  clavePrivadaVapid = await crypto.subtle.importKey(
    "jwk",
    {
      kty: "EC",
      crv: "P-256",
      x: aBase64url(pub.slice(1, 33)),
      y: aBase64url(pub.slice(33, 65)),
      d: privada,
      ext: true,
    },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  return clavePrivadaVapid;
}

export async function cabeceraVapid(endpoint: string, publica: string, privada: string): Promise<string> {
  const destino = new URL(endpoint).origin;
  const cabecera = aBase64url(codificador.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const datos = aBase64url(codificador.encode(JSON.stringify({
    aud: destino,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: APP,
  })));
  const firma = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    await clavePrivada(publica, privada),
    codificador.encode(cabecera + "." + datos),
  ));
  return `vapid t=${cabecera}.${datos}.${aBase64url(firma)}, k=${publica}`;
}

// ---------- Cifrado del aviso (RFC 8291, "aes128gcm") ----------

async function hkdf(sal: BufferSource, material: BufferSource, info: BufferSource, largo: number) {
  const clave = await crypto.subtle.importKey("raw", material, "HKDF", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: sal, info }, clave, largo * 8);
  return new Uint8Array(bits);
}

export async function cifrar(texto: string, sus: Suscripcion) {
  if (!sus.p256dh) throw new Error("claves del móvil no válidas");
  const movilPublica = deBase64url(sus.p256dh);
  const secretoAuth = deBase64url(sus.auth);
  if (movilPublica.length !== 65 || secretoAuth.length < 16) throw new Error("claves del móvil no válidas");

  // Par de claves de un solo uso para este aviso.
  const nuestro = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const nuestraPublica = new Uint8Array(await crypto.subtle.exportKey("raw", nuestro.publicKey));
  const claveMovil = await crypto.subtle.importKey("raw", movilPublica, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const compartido = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: claveMovil }, nuestro.privateKey, 256));

  const infoClave = unir(codificador.encode("WebPush: info\0"), movilPublica, nuestraPublica);
  const ikm = await hkdf(secretoAuth, compartido, infoClave, 32);
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(sal, ikm, codificador.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(sal, ikm, codificador.encode("Content-Encoding: nonce\0"), 12);

  const claveAes = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  // Un solo bloque: el texto y el byte 2 que marca el final.
  const claro = unir(codificador.encode(texto), new Uint8Array([2]));
  const cifrado = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, claveAes, claro));

  const tamanoBloque = new Uint8Array([0, 0, 16, 0]); // 4096
  return unir(sal, tamanoBloque, new Uint8Array([nuestraPublica.length]), nuestraPublica, cifrado);
}

// Envía un aviso a un móvil. Devuelve el código de respuesta del servicio.
export async function enviarUno(sus: Suscripcion, aviso: Aviso, publica: string, privada: string): Promise<number> {
  const cuerpo = await cifrar(JSON.stringify(aviso), sus);
  const r = await fetch(sus.endpoint, {
    method: "POST",
    headers: {
      "Authorization": await cabeceraVapid(sus.endpoint, publica, privada),
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      "TTL": String(CADUCIDAD_SEGUNDOS),
      "Urgency": "normal",
    },
    body: cuerpo,
  });
  await r.body?.cancel();
  return r.status;
}

// ---------- App de Android: envío por Google Firebase (FCM) ----------

type CuentaFcm = { project_id: string; client_email: string; private_key: string };
let cuentaFcm: CuentaFcm | null | undefined;
let claveFcm: CryptoKey | null = null;
let accesoGuardado: { valor: string; caduca: number } | null = null;

function leerCuentaFcm(): CuentaFcm | null {
  if (cuentaFcm === undefined) {
    try {
      const c = JSON.parse(Deno.env.get("FCM_CUENTA") || "");
      cuentaFcm = c && c.project_id && c.client_email && c.private_key ? c : null;
    } catch (_) {
      cuentaFcm = null;
    }
  }
  return cuentaFcm ?? null;
}

// Permiso de una hora para enviar avisos con Firebase (lo da Google a cambio
// de una petición firmada con la clave de la cuenta de servicio).
export async function accesoFcm(c: CuentaFcm): Promise<string> {
  if (accesoGuardado && accesoGuardado.caduca > Date.now() + 60_000) return accesoGuardado.valor;
  if (!claveFcm) {
    const base64 = c.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    claveFcm = await crypto.subtle.importKey(
      "pkcs8",
      deBase64url(base64),
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["sign"],
    );
  }
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = aBase64url(codificador.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const datos = aBase64url(codificador.encode(JSON.stringify({
    iss: c.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: ahora,
    exp: ahora + 3600,
  })));
  const firma = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", claveFcm, codificador.encode(cabecera + "." + datos)));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${cabecera}.${datos}.${aBase64url(firma)}`,
    }),
  });
  if (!r.ok) throw new Error(`permiso de Firebase: ${r.status} ${await r.text()}`);
  const j = await r.json();
  accesoGuardado = { valor: j.access_token, caduca: Date.now() + (Number(j.expires_in) || 3600) * 1000 };
  return accesoGuardado.valor;
}

// Envía un aviso a un móvil con la app de Android. Devuelve el código de
// respuesta (404 si ese móvil ya no existe para Firebase).
export async function enviarFcm(sus: Suscripcion, aviso: Aviso, acceso: string, proyecto: string): Promise<number> {
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${proyecto}/messages:send`, {
    method: "POST",
    headers: { "Authorization": "Bearer " + acceso, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        token: sus.endpoint.slice(4),
        notification: { title: aviso.titulo, body: aviso.texto },
        data: { ruta: aviso.ruta, etiqueta: aviso.etiqueta },
        android: {
          ttl: `${CADUCIDAD_SEGUNDOS}s`,
          priority: "HIGH",
          notification: {
            tag: aviso.etiqueta,
            channel_id: "avisos",
            icon: "ic_stat_backline",
            color: "#E8A13A",
          },
        },
      },
    }),
  });
  if (r.ok) {
    await r.body?.cancel();
    return r.status;
  }
  const texto = await r.text();
  // Dirección que Firebase ya no reconoce (app desinstalada, por ejemplo).
  if (r.status === 404 || /UNREGISTERED|registration token is not a valid/i.test(texto)) return 404;
  console.warn(`aviso no aceptado por Firebase (${r.status}): ${texto.slice(0, 300)}`);
  return r.status;
}

// ---------- App de iPhone: envío por Apple (APNs) ----------

const TEMA_APNS = "io.github.backlineapp";
type DatosApns = { p8: string; id: string; equipo: string };
let claveApns: CryptoKey | null = null;
let permisoApnsGuardado: { valor: string; creado: number } | null = null;

function leerDatosApns(): DatosApns | null {
  const p8 = Deno.env.get("APNS_CLAVE") || "";
  const id = (Deno.env.get("APNS_ID") || "").trim();
  const equipo = (Deno.env.get("APNS_EQUIPO") || "").trim();
  return p8 && id && equipo ? { p8, id, equipo } : null;
}

// Permiso firmado con la llave de Apple. Apple lo acepta durante 1 hora; se
// renueva cada 40 minutos.
export async function permisoApns(d: DatosApns): Promise<string> {
  if (permisoApnsGuardado && Date.now() - permisoApnsGuardado.creado < 40 * 60_000) return permisoApnsGuardado.valor;
  if (!claveApns) {
    const base64 = d.p8.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
    claveApns = await crypto.subtle.importKey(
      "pkcs8",
      deBase64url(base64),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["sign"],
    );
  }
  const cabecera = aBase64url(codificador.encode(JSON.stringify({ alg: "ES256", kid: d.id })));
  const datos = aBase64url(codificador.encode(JSON.stringify({ iss: d.equipo, iat: Math.floor(Date.now() / 1000) })));
  const firma = new Uint8Array(await crypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-256" },
    claveApns,
    codificador.encode(cabecera + "." + datos),
  ));
  permisoApnsGuardado = { valor: `${cabecera}.${datos}.${aBase64url(firma)}`, creado: Date.now() };
  return permisoApnsGuardado.valor;
}

// Envía un aviso a un iPhone con la app. Devuelve el código de respuesta
// (410 si ese iPhone ya no acepta avisos: app desinstalada, por ejemplo).
export async function enviarApns(sus: Suscripcion, aviso: Aviso, permiso: string): Promise<number> {
  const token = sus.endpoint.slice(5);
  const r = await fetch(`https://api.push.apple.com/3/device/${token}`, {
    method: "POST",
    headers: {
      "authorization": "bearer " + permiso,
      "apns-topic": TEMA_APNS,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "apns-expiration": String(Math.floor(Date.now() / 1000) + CADUCIDAD_SEGUNDOS),
      "apns-collapse-id": aviso.etiqueta.slice(0, 64),
      "content-type": "application/json",
    },
    body: JSON.stringify({
      aps: { alert: { title: aviso.titulo, body: aviso.texto }, sound: "default", "thread-id": aviso.etiqueta },
      ruta: aviso.ruta,
      etiqueta: aviso.etiqueta,
    }),
  });
  if (r.ok) {
    await r.body?.cancel();
    return r.status;
  }
  const texto = await r.text();
  if (r.status === 410 || /BadDeviceToken|Unregistered|DeviceTokenNotForTopic/.test(texto)) return 410;
  console.warn(`aviso no aceptado por Apple (${r.status}): ${texto.slice(0, 300)}`);
  return r.status;
}

// ---------- Texto de los avisos ----------

// "2026-11-14" -> "14 nov" (en portugués, "14 nov"; "2026-12-05" -> "5 dez")
function diaCorto(fecha: string, idioma: Idioma = "es"): string {
  const [, m, d] = fecha.split("-").map(Number);
  return `${d} ${TX[idioma].meses[m - 1]}`;
}

// La ciudad y, si el concierto es fuera del país del grupo, el país entre paréntesis.
function lugar(f: Fecha, idioma: Idioma = "es"): string {
  const t = TX[idioma];
  return f.pais && f.pais !== t.casa ? `${f.ciudad} (${t.paises[f.pais] || f.pais})` : f.ciudad;
}

function mayuscula(t: string): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// Hoy en Madrid, como "2026-10-19".
function hoyMadrid(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date());
}

// Principio del texto en una sola línea, para el cuerpo del aviso.
function extracto(texto: string | null | undefined, largo = 120): string {
  const t = (texto || "").replace(/\s+/g, " ").trim();
  return t.length > largo ? t.slice(0, largo - 1).trimEnd() + "…" : t;
}

// "a", "a y b", "a, b y c" (en portugués, "a e b")
function enumerar(partes: string[], idioma: Idioma = "es"): string {
  return partes.length < 2 ? partes.join("") : partes.slice(0, -1).join(", ") + TX[idioma].y + partes[partes.length - 1];
}

// Disco, vídeo o noticia: un aviso que abre esa publicación en la app.
function avisoNovedad(nombre: string, p: Publicacion, etiqueta: string, idioma: Idioma): Aviso {
  const t = TX[idioma];
  const ruta = "#/novedad/" + p.id;
  const titulo = p.titulo || "";
  if (p.tipo === "disco") {
    const que = p.formato === "single" ? t.nuevoSingle : t.nuevoDisco;
    const saldra = p.salida && p.salida > hoyMadrid();
    return {
      titulo: `${nombre} · ${que}: ${titulo}`,
      texto: saldra ? t.sale(diaCorto(p.salida as string, idioma)) : extracto(p.texto) || t.escucharlo,
      ruta,
      etiqueta,
      idioma,
    };
  }
  if (p.tipo === "video") {
    return { titulo: `${nombre} · ${t.nuevoVideo}: ${titulo}`, texto: extracto(p.texto) || t.verlo, ruta, etiqueta, idioma };
  }
  return { titulo: `${nombre} · ${titulo}`, texto: extracto(p.texto) || t.leerla, ruta, etiqueta, idioma };
}

const NOVEDADES = ["disco", "video", "noticia"];

export function componer(nombre: string, grupoId: string, pubs: Publicacion[], idioma: Idioma = "es"): Aviso {
  const t = TX[idioma];
  const etiqueta = "grupo-" + grupoId;
  if (pubs.length === 1 && NOVEDADES.includes(pubs[0].tipo)) return avisoNovedad(nombre, pubs[0], etiqueta, idioma);
  if (pubs.length === 1) {
    const p = pubs[0];
    const fechas = p.fechas || [];
    const primera = fechas[0];
    if (p.tipo === "gira") {
      return {
        titulo: `${nombre} · ${t.nuevaGira(fechas.length)}`,
        texto: p.titulo || t.verFechas,
        ruta: "#/concierto/" + primera.id,
        etiqueta,
        idioma,
      };
    }
    return {
      titulo: `${nombre} · ${t.conciertoEn(lugar(primera, idioma), diaCorto(primera.fecha, idioma))}`,
      texto: primera.sala,
      ruta: "#/concierto/" + primera.id,
      etiqueta,
      idioma,
    };
  }
  // Varias cosas a la vez: un solo aviso que lleva a la ficha del grupo.
  const cuantas = (fn: (p: Publicacion) => boolean) => pubs.filter(fn).length;
  const giras = cuantas((p) => p.tipo === "gira");
  const conciertos = cuantas((p) => p.tipo === "concierto");
  const singles = cuantas((p) => p.tipo === "disco" && p.formato === "single");
  const discos = cuantas((p) => p.tipo === "disco") - singles;
  const videos = cuantas((p) => p.tipo === "video");
  const noticias = cuantas((p) => p.tipo === "noticia");
  const soloFechas = giras + conciertos === pubs.length;
  if (soloFechas) {
    const partes: string[] = [];
    if (giras) partes.push(t.girasNuevas(giras));
    if (conciertos) partes.push(t.conciertosNuevos(conciertos));
    return {
      titulo: `${nombre} · ${mayuscula(enumerar(partes, idioma))}`,
      texto: t.verFechas,
      ruta: "#/grupo/" + grupoId,
      etiqueta,
      idioma,
    };
  }
  // "Dry River · Novedades: disco, 2 conciertos y vídeo"
  const partes: string[] = [];
  const contar = (n: number, [una, varias]: string[]) => {
    if (n) partes.push(n === 1 ? una : `${n} ${varias}`);
  };
  contar(discos, t.cuentas.disco);
  contar(singles, t.cuentas.single);
  contar(giras, t.cuentas.gira);
  contar(conciertos, t.cuentas.concierto);
  contar(videos, t.cuentas.video);
  contar(noticias, t.cuentas.noticia);
  return {
    titulo: `${nombre} · ${t.novedades}: ${enumerar(partes, idioma)}`,
    texto: t.verTodo,
    ruta: "#/grupo/" + grupoId,
    etiqueta,
    idioma,
  };
}

// Solicitud nueva: un aviso para el administrador que abre Mi panel en las
// solicitudes. Cada solicitud tiene su propio aviso (no se sustituyen).
export function componerSolicitud(nombre: string, s: Solicitud): Aviso {
  const que = s.tipo === "retirar" ? "pide retirar su ficha" : "quiere gestionar su ficha";
  return {
    titulo: `Backline · ${nombre} ${que}`,
    texto: "Toca para revisarla en Mi panel.",
    ruta: "#/panel/solicitudes",
    etiqueta: "solicitud-" + s.id,
  };
}

// Solicitud aprobada: un aviso para quien la pidió, que abre su panel.
export function componerAprobacion(nombre: string, a: Aprobacion, idioma: Idioma = "es"): Aviso {
  return {
    titulo: TX[idioma].aprobada(nombre),
    texto: TX[idioma].aprobadaTexto,
    ruta: "#/panel",
    etiqueta: "aprobada-" + a.solicitud_id,
    idioma,
  };
}

// Comunicado del administrador («Novedades de Backline»): a los grupos y a
// los fans que marcaron la casilla. Si el texto trae un botón
// [Texto](#/ruta), el aviso abre esa pantalla; si no, Mi panel.
const BOTON = /^\s*\[[^\]]+\]\((#\/[a-z0-9/_-]+)\)\s*$/im;
export function componerComunicado(c: Comunicado): Aviso {
  const boton = BOTON.exec(c.texto || "");
  const texto = (c.texto || "").replace(/^\s*\[[^\]]+\]\([^)\s]+\)\s*$/gm, "");
  return {
    titulo: `Backline · ${c.titulo}`,
    texto: extracto(texto) || "Toca para verlo.",
    ruta: boton ? boton[1] : "#/panel",
    etiqueta: "comunicado-" + c.id,
  };
}

// Denuncia nueva: aviso al administrador que abre Mi panel en las denuncias.
const MOTIVOS: Record<string, string> = {
  "ofensivo": "contenido ofensivo",
  "no-es-del-grupo": "no parece del grupo",
  "derechos": "derechos de autor",
  "falso": "información falsa",
  "otro": "otro motivo",
};
export function componerDenuncia(nombre: string, d: Denuncia): Aviso {
  return {
    titulo: `Backline · Denuncia en ${nombre}`,
    texto: `Motivo: ${MOTIVOS[d.motivo] || d.motivo}. Toca para revisarla en Mi panel.`,
    ruta: "#/panel/denuncias",
    etiqueta: "denuncia-" + d.id,
  };
}

// Nombre e idioma de cada grupo, de las listas de cada país (las mismas que usa la app).
async function grupos(): Promise<Record<string, { nombre: string; idioma: Idioma }>> {
  const todos: Record<string, { nombre: string; idioma: Idioma }> = {};
  for (const { archivo, idioma } of PAISES) {
    try {
      const r = await fetch(APP + archivo, { headers: { "Cache-Control": "no-cache" } });
      if (!r.ok) throw new Error(String(r.status));
      const datos = await r.json();
      for (const g of datos.grupos || []) if (!todos[g.id]) todos[g.id] = { nombre: g.nombre, idioma };
    } catch (e) {
      console.warn(`no se ha podido leer ${archivo}:`, e instanceof Error ? e.message : e);
    }
  }
  return todos;
}

function nombrePorDefecto(id: string): string {
  return id.split("-").map(mayuscula).join(" ");
}

// ---------- Base de datos ----------

function claveServicio(): string {
  const clave = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (clave) return clave;
  // Proyectos con las claves nuevas: SUPABASE_SECRET_KEYS = {"default": "sb_secret_..."}
  try {
    const claves: Record<string, string> = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    return claves.default || Object.values(claves)[0] || "";
  } catch (_) {
    return "";
  }
}

async function rpc(nombre: string, argumentos: Record<string, unknown> = {}): Promise<unknown> {
  const clave = claveServicio();
  const cabeceras: Record<string, string> = { "apikey": clave, "Content-Type": "application/json" };
  if (clave.startsWith("eyJ")) cabeceras["Authorization"] = "Bearer " + clave;
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: cabeceras,
    body: JSON.stringify(argumentos),
  });
  if (!r.ok) throw new Error(`${nombre}: ${r.status} ${await r.text()}`);
  return await r.json();
}

// ---------- La función ----------

function iguales(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i++) diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diferencia === 0;
}

function respuesta(datos: unknown, estado = 200): Response {
  return new Response(JSON.stringify(datos), { status: estado, headers: { "Content-Type": "application/json" } });
}

export async function atender(peticion: Request): Promise<Response> {
  if (!iguales(peticion.headers.get("x-clave-tareas") || "", Deno.env.get("CLAVE_TAREAS") || "")) {
    return respuesta({ error: "no autorizado" }, 401);
  }
  const publica = Deno.env.get("VAPID_PUBLICA") || "";
  const privada = Deno.env.get("VAPID_PRIVADA") || "";
  if (!publica || !privada) return respuesta({ error: "faltan las claves VAPID" }, 500);

  const lotes = (await rpc("avisos_preparar")) as Lote[];
  // Si falla lo del administrador (por ejemplo, aún no se ha ejecutado
  // 7-avisos-admin.sql), los avisos de los grupos salen igual.
  let admin: LoteAdmin = { solicitudes: [], suscripciones: [] };
  try {
    admin = (await rpc("avisos_preparar_admin")) as LoteAdmin;
  } catch (e) {
    console.warn("avisos del administrador:", e instanceof Error ? e.message : e);
  }
  // Igual con las aprobaciones (por si aún no se ha ejecutado
  // 9-aviso-aprobacion.sql).
  let aprobaciones: Aprobacion[] = [];
  try {
    aprobaciones = (await rpc("avisos_preparar_aprobaciones")) as Aprobacion[];
  } catch (e) {
    console.warn("avisos de aprobación:", e instanceof Error ? e.message : e);
  }
  // Igual con los comunicados (por si aún no se ha ejecutado 11-comunicados.sql).
  let comunicados: LoteComunicados = { comunicados: [], suscripciones: [] };
  try {
    comunicados = (await rpc("avisos_preparar_comunicados")) as LoteComunicados;
  } catch (e) {
    console.warn("avisos de comunicados:", e instanceof Error ? e.message : e);
  }
  // Igual con las denuncias (por si aún no se ha ejecutado 13-denuncias.sql).
  let denuncias: LoteDenuncias = { denuncias: [], suscripciones: [] };
  try {
    denuncias = (await rpc("avisos_preparar_denuncias")) as LoteDenuncias;
  } catch (e) {
    console.warn("avisos de denuncias:", e instanceof Error ? e.message : e);
  }
  const resumen = {
    grupos: lotes.length,
    solicitudes: admin.solicitudes.length,
    aprobaciones: aprobaciones.length,
    comunicados: comunicados.comunicados.length,
    denuncias: denuncias.denuncias.length,
    enviados: 0,
    fallidos: 0,
    borrados: 0,
  };
  if (!lotes.length && !admin.solicitudes.length && !aprobaciones.length && !comunicados.comunicados.length && !denuncias.denuncias.length) {
    console.log("avisos:", JSON.stringify(resumen));
    return respuesta(resumen);
  }

  const lista = await grupos();
  const nombre = (id: string) => lista[id]?.nombre || nombrePorDefecto(id);
  const idioma = (id: string): Idioma => lista[id]?.idioma || "es";
  const caducados: string[] = [];
  const tareas: (() => Promise<void>)[] = [];

  // Cada aviso, a cada uno de sus móviles.
  const encargos: { aviso: Aviso; suscripciones: Suscripcion[] }[] = [];
  for (const lote of lotes) {
    encargos.push({ aviso: componer(nombre(lote.grupo_id), lote.grupo_id, lote.publicaciones, idioma(lote.grupo_id)), suscripciones: lote.suscripciones });
  }
  for (const s of admin.solicitudes) {
    encargos.push({ aviso: componerSolicitud(nombre(s.grupo_id), s), suscripciones: admin.suscripciones });
  }
  for (const a of aprobaciones) {
    encargos.push({ aviso: componerAprobacion(nombre(a.grupo_id), a, idioma(a.grupo_id)), suscripciones: a.suscripciones });
  }
  for (const c of comunicados.comunicados) {
    encargos.push({ aviso: componerComunicado(c), suscripciones: comunicados.suscripciones });
  }
  for (const d of denuncias.denuncias) {
    encargos.push({ aviso: componerDenuncia(nombre(d.grupo_id), d), suscripciones: denuncias.suscripciones });
  }

  // Móviles con la app de Android: hace falta el permiso de Firebase.
  const cuenta = leerCuentaFcm();
  let acceso = "";
  const hayAndroid = encargos.some((e) => e.suscripciones.some((s) => s.endpoint.startsWith("fcm:")));
  if (hayAndroid) {
    if (!cuenta) console.warn("falta el secreto FCM_CUENTA: los avisos de Android esperan");
    else {
      try {
        acceso = await accesoFcm(cuenta);
      } catch (e) {
        console.warn(e instanceof Error ? e.message : e);
      }
    }
  }

  // Móviles con la app de iPhone: hace falta la llave de Apple.
  const datosApns = leerDatosApns();
  let permisoApple = "";
  const hayIphone = encargos.some((e) => e.suscripciones.some((s) => s.endpoint.startsWith("apns:")));
  if (hayIphone) {
    if (!datosApns) console.warn("faltan los secretos APNS_CLAVE, APNS_ID o APNS_EQUIPO: los avisos de iPhone esperan");
    else {
      try {
        permisoApple = await permisoApns(datosApns);
      } catch (e) {
        console.warn("llave de Apple:", e instanceof Error ? e.message : e);
      }
    }
  }

  for (const { aviso, suscripciones } of encargos) {
    for (const sus of suscripciones) {
      tareas.push(async () => {
        try {
          let estado: number;
          if (sus.endpoint.startsWith("fcm:")) {
            // Sin permiso de Firebase no se envía, pero el móvil no se borra.
            if (!acceso || !cuenta) {
              resumen.fallidos++;
              return;
            }
            estado = await enviarFcm(sus, aviso, acceso, cuenta.project_id);
          } else if (sus.endpoint.startsWith("https://")) {
            estado = await enviarUno(sus, aviso, publica, privada);
          } else if (sus.endpoint.startsWith("apns:")) {
            // Sin la llave de Apple no se envía, pero el móvil no se borra.
            if (!permisoApple) {
              resumen.fallidos++;
              return;
            }
            estado = await enviarApns(sus, aviso, permisoApple);
          } else {
            resumen.fallidos++;
            return;
          }
          if (estado >= 200 && estado < 300) resumen.enviados++;
          else {
            resumen.fallidos++;
            // 404 / 410: el móvil canceló la suscripción. Se borra.
            if (estado === 404 || estado === 410) caducados.push(sus.endpoint);
            else if (sus.endpoint.startsWith("https://")) console.warn(`aviso no aceptado (${estado}) en ${new URL(sus.endpoint).host}`);
          }
        } catch (e) {
          resumen.fallidos++;
          console.warn("error al enviar un aviso:", e instanceof Error ? e.message : e);
          // Claves del móvil estropeadas: esa suscripción no sirve.
          if (e instanceof Error && e.message === "claves del móvil no válidas") caducados.push(sus.endpoint);
        }
      });
    }
  }

  // De A_LA_VEZ en A_LA_VEZ.
  let siguiente = 0;
  await Promise.all(Array.from({ length: Math.min(A_LA_VEZ, tareas.length) }, async () => {
    while (siguiente < tareas.length) await tareas[siguiente++]();
  }));

  if (caducados.length) resumen.borrados = (await rpc("avisos_quitar", { p_endpoints: caducados })) as number;
  console.log("avisos:", JSON.stringify(resumen));
  return respuesta(resumen);
}

Deno.serve((peticion) => atender(peticion).catch((e) => {
  console.error(e);
  return respuesta({ error: e instanceof Error ? e.message : String(e) }, 500);
}));
