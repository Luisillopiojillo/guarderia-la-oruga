// ---------------------------------------------------------------------------
// Vigilante de desarrollo: reinicia el servidor automáticamente cuando cambia
// algún archivo .js dentro de src/. Así no hace falta "docker compose restart app"
// después de reemplazar src/index.js.
//
// Usa sondeo (fs.watchFile) en lugar de eventos del sistema de archivos porque en
// Docker Desktop con carpetas de Windows / OneDrive los eventos no siempre llegan
// al contenedor. No requiere dependencias externas.
// ---------------------------------------------------------------------------
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const CARPETA = path.join(RAIZ, 'src');
const ENTRADA = path.join(CARPETA, 'index.js');
const INTERVALO_MS = 1500;

let hijo = null;
let reiniciando = false;
let saliendo = false;
let temporizador = null;
const vigilados = new Set();

function iniciar() {
  hijo = spawn(process.execPath, [ENTRADA], { stdio: 'inherit', env: process.env });
  hijo.on('exit', (codigo, senal) => {
    const fueReinicio = reiniciando;
    hijo = null;
    reiniciando = false;
    if (fueReinicio) return iniciar();
    if (saliendo || senal === 'SIGTERM' || senal === 'SIGINT') return;
    // Se cayó por un error: se espera a que corrijan el archivo o se reintenta en 3 s
    console.log(`⚠️  El servidor se detuvo (código ${codigo}). Reintentando en 3 s o al guardar cambios...`);
    setTimeout(() => { if (!hijo) iniciar(); }, 3000);
  });
}

function reiniciar(archivo) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    console.log(`🔄 Cambio detectado en ${path.relative(RAIZ, archivo)}: reiniciando servidor...`);
    if (!hijo) return iniciar();
    reiniciando = true;
    hijo.kill('SIGTERM');
    // Si no se detiene a tiempo, se fuerza
    setTimeout(() => { if (hijo && reiniciando) hijo.kill('SIGKILL'); }, 6000).unref();
  }, 400);
}

function vigilar(archivo) {
  if (vigilados.has(archivo)) return;
  vigilados.add(archivo);
  fs.watchFile(archivo, { interval: INTERVALO_MS }, (actual, previo) => {
    if (actual.mtimeMs !== previo.mtimeMs || actual.size !== previo.size) reiniciar(archivo);
  });
}

// Vigila los .js de src/ (y detecta archivos nuevos cada cierto tiempo)
function buscarArchivos() {
  try {
    fs.readdirSync(CARPETA).filter(f => f.endsWith('.js')).forEach(f => vigilar(path.join(CARPETA, f)));
  } catch (e) { console.error('No se pudo leer src/:', e.message); }
}

buscarArchivos();
setInterval(buscarArchivos, 10000).unref();
console.log('👀 Reinicio automático activo: los cambios en src/*.js se aplican solos.');
iniciar();

// Al detener el contenedor, se apaga también el servidor
function salir(senal) {
  saliendo = true;
  if (!hijo) process.exit(0);
  hijo.once('exit', () => process.exit(0));
  hijo.kill(senal);
  setTimeout(() => process.exit(0), 6000).unref();
}
process.on('SIGTERM', () => salir('SIGTERM'));
process.on('SIGINT', () => salir('SIGINT'));
