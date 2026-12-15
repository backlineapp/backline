// Copia la web de Backline (la carpeta de arriba) a app/www, que es lo que
// va dentro de la app de App Store y Google Play. No copia lo que no hace
// falta en el móvil (Supabase, la propia carpeta app, documentos).
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = dirname(dirname(fileURLToPath(import.meta.url)));
const web = dirname(app);
const destino = join(app, 'www');

const ARCHIVOS = [
  'index.html', 'privacidad.html', 'condiciones.html',
  'estilos.css', 'manifest.json', 'grupos.json', 'grupos-pt.json',
  'paises.js', 'textos.js', 'textos-pt.js',
  'nativa.js', 'seguidos.js', 'nube.js', 'denuncias.js', 'conciertos.js', 'novedades.js',
  'zonas.js', 'panel.js', 'kit.js', 'propinas.js', 'sobre.js', 'instalar.js', 'avisos.js', 'lo-mejor.js', 'app.js',
  'logo.svg', 'icono.svg', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png'
];
const CARPETAS = ['libs', 'fuentes', 'kit', 'portadas'];

rmSync(destino, { recursive: true, force: true });
mkdirSync(destino, { recursive: true });
for (const a of ARCHIVOS) {
  if (!existsSync(join(web, a))) throw new Error('Falta ' + a);
  cpSync(join(web, a), join(destino, a));
}
for (const c of CARPETAS) cpSync(join(web, c), join(destino, c), { recursive: true });
console.log('Web copiada en app/www (' + ARCHIVOS.length + ' archivos y ' + CARPETAS.length + ' carpetas).');

// Comprobación: todo lo que carga index.html tiene que estar dentro de la app.
// (En la 1.0.6 faltaban paises.js y textos.js y la app se quedaba en la portada.)
import { readFileSync } from 'node:fs';
const html = readFileSync(join(destino, 'index.html'), 'utf8');
const usados = [...html.matchAll(/(?:src|href)="([^"#:?]+\.(?:js|css|json|svg|png))"/g)].map(m => m[1]);
const faltan = usados.filter(f => !existsSync(join(destino, f)));
if (faltan.length) throw new Error('index.html carga archivos que no se copian a la app: ' + faltan.join(', '));
for (const j of ['grupos.json', 'grupos-pt.json']) if (!existsSync(join(destino, j))) throw new Error('Falta ' + j);
console.log('Comprobado: están todos los archivos que carga index.html (' + usados.length + ').');
