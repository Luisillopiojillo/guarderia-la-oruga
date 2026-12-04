const express = require('express');
const path = require('path');
const mysql = require('mysql2');
const multer = require('multer');
const fs = require('fs');

const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// Versión: debe coincidir con APP_VERSION de public/index.html.
// Al cambiar cualquiera de los dos archivos, actualiza este valor en AMBOS.
// ---------------------------------------------------------------------------
const APP_VERSION = '2026.12.04-glass-tema';
const huella = () => { try { return crypto.createHash('sha1').update(fs.readFileSync(__filename)).digest('hex').slice(0, 12); } catch (_) { return null; } };
const HUELLA_CARGADA = huella();
const INICIO = new Date();

// La página web nunca se guarda en caché: así siempre se carga la versión nueva
app.use((req, res, next) => {
  if (req.path === '/' || req.path.endsWith('.html')) res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  next();
});

// Permite a la página verificar que el servidor corre el código actual
app.get('/api/version', (req, res) => {
  const enDisco = huella();
  res.set('Cache-Control', 'no-store');
  res.json({
    version: APP_VERSION,
    iniciado: INICIO,
    // true si src/index.js cambió en disco pero el servidor no se ha reiniciado
    desactualizado: !!(enDisco && HUELLA_CARGADA && enDisco !== HUELLA_CARGADA)
  });
});

// ===========================================================================
// SEGURIDAD: contraseñas cifradas (bcrypt) y acceso con JWT por perfil
// ===========================================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_EXPIRA_HORAS = 10;
/* Clave para firmar los tokens: variable JWT_SECRET o, si no existe, una aleatoria guardada en .jwt_secret */
const JWT_SECRET = process.env.JWT_SECRET || (() => {
  const f = path.join(__dirname, '../.jwt_secret');
  try { const s = fs.readFileSync(f, 'utf8').trim(); if (s.length >= 32) return s; } catch (_) {}
  const s = crypto.randomBytes(48).toString('hex');
  try { fs.writeFileSync(f, s, { mode: 0o600 }); } catch (_) { console.warn('⚠️ No se pudo guardar .jwt_secret; las sesiones se cerrarán al reiniciar.'); }
  return s;
})();
const esHashBcrypt = h => /^\$2[aby]\$\d{2}\$/.test(String(h || ''));
const cifrar = clave => bcrypt.hash(String(clave), 10);
/* Perfil (clave corta) a partir del nombre del rol guardado en la tabla roles */
function perfilDe(rol) {
  const r = String(rol || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (r.includes('admin')) return 'admin';
  if (r.includes('recep')) return 'recep';
  if (r.includes('nutri')) return 'nutri';
  if (r.includes('enferm')) return 'enfermeria';
  if (r.includes('docen') || r.includes('cuidador')) return 'docente';
  return 'ninguno';
}
function leerToken(req) {
  const h = req.get('Authorization') || '';
  if (/^Bearer\s+/i.test(h)) return h.replace(/^Bearer\s+/i, '').trim();
  const c = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('oruga_token='));
  return c ? decodeURIComponent(c.slice('oruga_token='.length)) : null;
}
const cookieToken = (token, maxAge) => `oruga_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
/* Valida el JWT; deja en req.user { id, nombre, rol, perfil } */
function autenticar(req, res, next) {
  const token = leerToken(req);
  if (!token) return res.status(401).json({ success: false, sesion: false, message: 'Inicia sesión para continuar.' });
  try {
    const p = jwt.verify(token, JWT_SECRET);
    req.user = { id: p.sub, nombre: p.nombre, rol: p.rol, perfil: perfilDe(p.rol) };
    next();
  } catch (e) {
    res.status(401).json({ success: false, sesion: false, message: e.name === 'TokenExpiredError' ? 'Tu sesión expiró. Vuelve a iniciar sesión.' : 'Sesión no válida. Vuelve a iniciar sesión.' });
  }
}

// Documentos y fotos de los menores: solo con sesión iniciada (el navegador envía la cookie del token)
app.use('/uploads', autenticar);
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.json());

// ---- Inicio de sesión: valida contraseña cifrada y entrega el JWT ----
const intentosLogin = new Map();   // correo+IP -> { n, hasta }
app.post('/api/login', async (req, res) => {
  const email = String((req.body || {}).email || '').trim().toLowerCase(), password = String((req.body || {}).password || '');
  if (!email || !password) return res.status(400).json({ success: false, message: 'Escribe tu correo y tu contraseña.' });
  const llave = email + '|' + req.ip, it = intentosLogin.get(llave);
  if (it && it.n >= 5 && it.hasta > Date.now()) return res.status(429).json({ success: false, message: `Demasiados intentos. Espera ${Math.ceil((it.hasta - Date.now()) / 60000)} min.` });
  try {
    const [u] = await q('SELECT u.id, u.nombre, u.email, u.password, r.nombre AS rol FROM usuarios u LEFT JOIN roles r ON u.rol_id = r.id WHERE LOWER(u.email) = ?', [email]);
    let ok = false;
    if (u) {
      if (esHashBcrypt(u.password)) ok = await bcrypt.compare(password, u.password);
      else if (u.password === password) { ok = true; await q('UPDATE usuarios SET password = ? WHERE id = ?', [await cifrar(password), u.id]); }   // contraseña antigua: se cifra al entrar
    }
    if (!ok) {
      const n = it && it.hasta > Date.now() ? it.n + 1 : 1;
      intentosLogin.set(llave, { n, hasta: Date.now() + 10 * 60000 });
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos.' });
    }
    intentosLogin.delete(llave);
    const user = { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol || 'Sin rol' };
    const token = jwt.sign({ sub: u.id, nombre: u.nombre, rol: user.rol }, JWT_SECRET, { expiresIn: `${JWT_EXPIRA_HORAS}h` });
    res.set('Set-Cookie', cookieToken(token, JWT_EXPIRA_HORAS * 3600));
    res.json({ success: true, user, token, expira_en: JWT_EXPIRA_HORAS * 3600 });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor' }); }
});
app.post('/api/logout', (req, res) => { res.set('Set-Cookie', cookieToken('', 0)); res.json({ success: true }); });

// ---- Todo /api (salvo login, logout y versión) requiere un JWT válido ----
app.use('/api', (req, res, next) => (['/login', '/logout', '/version'].includes(req.path) ? next() : autenticar(req, res, next)));
app.get('/api/sesion', (req, res) => res.json({ success: true, user: { id: req.user.id, nombre: req.user.nombre, rol: req.user.rol } }));

// ---- Permisos por perfil: cada ruta indica qué perfiles pueden usarla (lo que no está aquí se rechaza) ----
const TODOS = ['admin', 'recep', 'nutri', 'docente', 'enfermeria'];
const A = ['admin'], AR = ['admin', 'recep'], AE = ['admin', 'enfermeria'], AN = ['admin', 'nutri'];
const COMEDOR = ['admin', 'nutri', 'docente'], SALUD = ['admin', 'enfermeria', 'docente'];
const PERMISOS = [
  // Usuarios y expedientes (Administrador)
  ['GET', /^\/usuarios$/, A], ['POST', /^\/usuarios$/, A], ['PUT', /^\/usuarios\/\d+\/rol$/, A], ['GET', /^\/cuidadores$/, A],
  ['GET', /^\/menores$/, TODOS], ['POST', /^\/menores$/, A], ['GET', /^\/menores\/\d+\/kit$/, TODOS],
  ['PUT', /^\/menores\/\d+\/(kit|cuidador|estado)$/, A],
  ['PUT', /^\/menores\/\d+\/(sexo|porciones)$/, ['admin', 'nutri', 'enfermeria']], ['PUT', /^\/menores\/\d+\/plan-comedor$/, AE],
  // Recepción
  ['POST', /^\/recepcion\/(identificar|verificar)$/, AR], ['GET', /^\/recepcion\/(historial|denegados)$/, ['admin', 'recep', 'docente']],
  ['GET', /^\/resumen-dia\/\d+$/, ['admin', 'recep', 'docente']],
  ['POST', /^\/alertas\/preescolar\/\d+$/, AR], ['DELETE', /^\/alertas\/preescolar\/\d+$/, AR],
  ['GET', /^\/avisos-padres$/, ['admin', 'recep', 'enfermeria']], ['POST', /^\/avisos-padres$/, AE], ['PUT', /^\/avisos-padres\/\d+\/entregado$/, AR],
  // Pagos (cuotas y prórrogas además se validan como solo Administrador)
  ['GET', /^\/pagos$/, AR], ['POST', /^\/pagos(\/abono)?$/, AR], ['DELETE', /^\/pagos\/abono\/\d+$/, AR],
  ['PUT', /^\/pagos\/(config|cuota\/\d+|prorroga)$/, A], ['DELETE', /^\/pagos\/prorroga\/\d+\/\d{4}-\d{2}$/, A],
  // Salud
  ['GET', /^\/salud\/(hoy|resumen\/\d+)$/, SALUD], ['GET', /^\/salud\/derivaciones$/, ['admin', 'enfermeria', 'nutri', 'docente']],
  ['POST', /^\/salud\/(administracion|incidente)$/, SALUD], ['POST', /^\/salud\/derivacion$/, ['admin', 'enfermeria', 'nutri', 'docente']],
  ['PUT', /^\/salud\/derivacion\/\d+$/, AE], ['POST', /^\/salud\/enfermeria$/, AE],
  ['POST', /^\/salud\/(perfil|receta)$/, AE], ['POST', /^\/salud\/perfil\/\d+\/cartilla$/, AE], ['PUT', /^\/salud\/receta\/\d+$/, AE],
  // Comedor, lactarios, hidratación, kit y crecimiento
  ['GET', /^\/comedor\/(dia|consumos|menu|raciones-extra)$/, COMEDOR],
  ['POST', /^\/comedor\/(consumo|hidratacion|toma|racion-extra)$/, COMEDOR], ['DELETE', /^\/comedor\/(hidratacion|toma|racion-extra)\/\d+$/, COMEDOR],
  ['PUT', /^\/comedor\/lactario\/\d+$/, COMEDOR],
  ['POST', /^\/comedor\/(menu|menu\/copiar|actualizar)$/, AN], ['POST', /^\/comedor\/zona-automatica\/\d+$/, AN],
  ['GET', /^\/kit\/dia$/, COMEDOR], ['POST', /^\/kit\/uso$/, COMEDOR], ['DELETE', /^\/kit\/uso\/\d+$/, COMEDOR],
  ['GET', /^\/mediciones$/, ['admin', 'nutri', 'docente', 'enfermeria']], ['POST', /^\/mediciones$/, ['admin', 'nutri', 'enfermeria']], ['DELETE', /^\/mediciones\/\d+$/, ['admin', 'nutri', 'enfermeria']],
  // Comunes: notificaciones, actividad e historial (se filtran por perfil dentro de cada ruta)
  ['GET', /^\/sesion$/, TODOS], ['GET', /^\/actividad$/, TODOS], ['GET', /^\/historial\/\d+$/, TODOS],
  ['GET', /^\/notificaciones\/estado\/\d+$/, TODOS], ['POST', /^\/notificaciones\/estado$/, TODOS],
];
/* Secciones que ve cada perfil (igual que el menú de la página) */
const VISTAS_PERFIL = {
  admin: ['general', 'admision', 'estado', 'recepcion', 'salud', 'comedores', 'lactarios', 'hidratacion', 'kit', 'pagos', 'historial', 'directorio'],
  recep: ['recepcion', 'estado', 'pagos', 'historial', 'directorio'],
  nutri: ['comedores', 'lactarios', 'hidratacion', 'kit', 'historial', 'directorio'],
  docente: ['salud', 'comedores', 'lactarios', 'hidratacion', 'kit', 'recepcion', 'historial', 'directorio'],
  enfermeria: ['salud', 'historial', 'directorio'],
  ninguno: [],
};
/* Módulos de la bitácora de actividad que puede consultar cada perfil */
const ACTIVIDAD_PERFIL = { admin: null, recep: ['recepcion', 'estado', 'pagos'], nutri: ['comedores'], docente: ['salud', 'comedores', 'recepcion'], enfermeria: ['salud', 'comedores'], ninguno: [] };
/* Categorías del historial del menor visibles para cada perfil */
function verCatHistorial(perfil, cat) {
  const V = VISTAS_PERFIL[perfil] || [];
  if (cat === 'expediente') return true;
  if (cat === 'pagos') return ['admin', 'recep'].includes(perfil);
  if (cat === 'crecimiento') return perfil !== 'recep' && perfil !== 'ninguno';
  return V.includes(cat);
}
const NOMBRE_PERFIL = { admin: 'Administrador', recep: 'Recepción', nutri: 'Nutrición', docente: 'Docente', enfermeria: 'Enfermería', ninguno: 'sin rol' };
/* Alumnos asignados a una docente (se consulta en cada petición para respetar cambios de cuidador) */
async function alumnosDe(userId) { return new Set((await q('SELECT id FROM menores WHERE cuidador_id = ?', [userId])).map(r => r.id)); }
app.use('/api', async (req, res, next) => {
  if (!req.user) return next();   // login, logout, versión
  const regla = PERMISOS.find(([m, re]) => m === req.method && re.test(req.path));
  if (!regla) { console.warn(`⚠️ Ruta sin permiso definido: ${req.method} /api${req.path}`); return res.status(403).json({ success: false, message: 'Acceso no permitido.' }); }
  if (!regla[2].includes(req.user.perfil)) return res.status(403).json({ success: false, prohibido: true, message: `Tu perfil (${NOMBRE_PERFIL[req.user.perfil]}) no tiene acceso a esta sección.` });
  // Docente: solo sus alumnos
  if (req.user.perfil === 'docente') {
    try {
      const mios = await alumnosDe(req.user.id);
      req.alumnos = mios;
      const b = req.body || {}, ids = [];
      const pm = req.path.match(/^\/(?:menores|historial|resumen-dia|salud\/resumen)\/(\d+)/);
      if (pm) ids.push(+pm[1]);
      if (b.menor_id != null) ids.push(+b.menor_id);
      if (Array.isArray(b.menor_ids)) ids.push(...b.menor_ids.map(Number));
      if (ids.some(id => id && !mios.has(id))) return res.status(403).json({ success: false, prohibido: true, message: 'Solo puedes consultar o registrar datos de tus alumnos.' });
      // En las consultas, cualquier lista con menor_id se recorta a sus alumnos
      if (req.method === 'GET') {
        const json = res.json.bind(res);
        const clave = req.path === '/menores' ? 'id' : 'menor_id';   // la lista de menores trae el id directo
        const recorta = v => Array.isArray(v) ? v.filter(x => !x || typeof x !== 'object' || x[clave] == null || mios.has(+x[clave])) : v;
        res.json = cuerpo => {
          if (Array.isArray(cuerpo)) cuerpo = recorta(cuerpo);
          else if (cuerpo && typeof cuerpo === 'object') for (const k of Object.keys(cuerpo)) cuerpo[k] = recorta(cuerpo[k]);
          return json(cuerpo);
        };
      }
    } catch (e) { return res.status(500).json({ success: false, message: 'Error al validar permisos.' }); }
  }
  next();
});

// ---------------------------------------------------------------------------
// Bitácora de actividad: cada acción que modifica datos se registra con el nombre
// de quien la hizo (se toma del JWT de la sesión), el
// módulo al que pertenece y el menor involucrado. Las notificaciones se filtran por rol.
// ---------------------------------------------------------------------------
const nombreMenor = async id => { if (!id) return null; try { const r = await q('SELECT nombre FROM menores WHERE id = ?', [id]); return r[0] ? r[0].nombre : null; } catch (_) { return null; } };
const menorDeCodigo = async c => { try { const r = await q('SELECT menor_id FROM autorizados WHERE codigo_id = ?', [String(c || '').trim()]); return r[0] ? r[0].menor_id : null; } catch (_) { return null; } };
const menorDeTabla = (tabla) => async id => { try { const r = await q(`SELECT menor_id FROM ${tabla} WHERE id = ?`, [id]); return r[0] ? r[0].menor_id : null; } catch (_) { return null; } };
const AGUA_ENTREGA = 'Agua para beber';
/* Cómo se entregó un aviso a los papás, en una frase: "en persona", "por WhatsApp"… */
const medioTxt = m => !m ? '' : ({ 'En persona': 'en persona', Impreso: 'de forma impresa', Llamada: 'por llamada', WhatsApp: 'por WhatsApp' }[m] || 'por ' + String(m).toLowerCase());
const pesos = v => Number(String(v ?? '').replace(/[$,\s]/g, '') || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
const fechaCorta = f => { const [y, m, d] = String(f || '').split('-'); return d ? `${+d}/${+m}` : ''; };
/* [método, ruta, módulo, función que devuelve { menor_id, texto, tipo } o null] */
const RUTAS_ACTIVIDAD = [
  ['POST', /^\/api\/menores$/, 'admision', async (b, r) => ({ menor_id: r.menor_id, texto: `Registró el expediente de ${b.nombre || 'un menor'}`, tipo: 'alta' })],
  ['PUT', /^\/api\/menores\/(\d+)\/kit$/, 'admision', async (b, r, g) => ({ menor_id: +g[1], texto: 'Actualizó el kit diario de {m}', tipo: 'kit_diario' })],
  ['PUT', /^\/api\/menores\/(\d+)\/cuidador$/, 'admision', async (b, r, g) => ({ menor_id: +g[1], texto: 'Cambió el cuidador asignado de {m}', tipo: 'cuidador' })],
  ['PUT', /^\/api\/menores\/(\d+)\/estado$/, 'estado', async (b, r, g) => ({ menor_id: +g[1], tipo: b.accion === 'egresar' ? 'egreso' : b.accion === 'reingresar' ? 'reingreso' : 'inscripcion',
    texto: b.accion === 'egresar' ? `Registró el egreso de {m} (${b.motivo || 'sin motivo'})` : b.accion === 'reingresar' ? 'Reingresó a {m}' : `Cambió la fecha de inscripción de {m} al ${fechaCorta(b.fecha_inscripcion)}` })],
  ['POST', /^\/api\/pagos$/, 'pagos', async b => {
    const pagado = b.pagado === true || b.pagado === 'true' || b.pagado === 1;
    return { menor_id: +b.menor_id, tipo: 'pago', texto: pagado ? `Marcó como pagado ${periodoTxt(b.periodo)} de {m}` : `Regresó a pendiente el pago de ${periodoTxt(b.periodo)} de {m}` };
  }],
  ['POST', /^\/api\/pagos\/abono$/, 'pagos', async b => ({ menor_id: +b.menor_id, tipo: 'abono', texto: `Registró un abono de ${pesos(b.monto)} a ${periodoTxt(b.periodo)} de {m}` })],
  ['DELETE', /^\/api\/pagos\/abono\/(\d+)$/, 'pagos', async (b, r, g, st, previo) => ({ menor_id: previo, tipo: 'abono', texto: 'Eliminó un abono de {m}' }), 'abonos'],
  ['PUT', /^\/api\/pagos\/prorroga$/, 'pagos', async b => ({ menor_id: +b.menor_id, tipo: 'prorroga', texto: `Dio prórroga a {m} para pagar ${periodoTxt(b.periodo)} hasta el ${fechaCorta(b.fecha_limite)}` })],
  ['DELETE', /^\/api\/pagos\/prorroga\/(\d+)\/(\d{4}-\d{2})$/, 'pagos', async (b, r, g) => ({ menor_id: +g[1], tipo: 'prorroga', texto: `Quitó la prórroga de ${periodoTxt(g[2])} de {m}` })],
  ['PUT', /^\/api\/pagos\/cuota\/(\d+)$/, 'pagos', async (b, r, g) => ({ menor_id: +g[1], tipo: 'cuota', texto: b.monto === '' || b.monto == null ? 'Quitó la cuota especial de {m}' : `Asignó a {m} una cuota especial de ${pesos(b.monto)}` })],
  ['PUT', /^\/api\/pagos\/config$/, 'pagos', async b => ({ tipo: 'cuota', texto: b.cuota_mensual === '' || b.cuota_mensual == null ? `Quitó la cuota mensual general (día límite: ${b.dia_limite})` : `Cambió la cuota mensual general a ${pesos(b.cuota_mensual)} (día límite: ${b.dia_limite})` })],
  ['POST', /^\/api\/usuarios$/, 'general', async b => ({ texto: `Registró al usuario ${b.nombre} (${b.rol})`, tipo: 'usuario' })],
  ['PUT', /^\/api\/usuarios\/(\d+)\/rol$/, 'general', async (b, r, g) => {
    let n = 'un usuario'; try { const u = (await q('SELECT nombre FROM usuarios WHERE id = ?', [g[1]]))[0]; if (u) n = u.nombre; } catch (_) {}
    return { texto: `Cambió el rol de ${n} a ${b.rol}`, tipo: 'usuario' };
  }],
  ['POST', /^\/api\/recepcion\/verificar$/, 'recepcion', async (b, r, g, st) => {
    const menor_id = await menorDeCodigo(b.codigo_id);
    if (st === 403 && r.kit_incompleto) return { menor_id, texto: `Negó el ingreso de {m} por kit incompleto`, tipo: 'negado' };
    if (st >= 400) return null;
    const quien = r.detalles ? ` (${r.detalles.parentesco ? r.detalles.parentesco.toLowerCase() + ': ' : ''}${r.detalles.autorizado})` : '';
    const repo = r.detalles && r.detalles.devolucion && r.detalles.devolucion.reposicion;
    const repTxt = repo ? ` · la guardería puso ${repo.items.map(x => `${x.articulo.toLowerCase()} ${x.cantidad}`).join(', ')} (deben reponerlo)` : '';
    const repuestoTxt = r.detalles && r.detalles.repuesto && r.detalles.repuesto.length ? ` · repusieron ${r.detalles.repuesto.map(x => `${x.articulo.toLowerCase()} ${x.cantidad}`).join(', ')}` : '';
    return { menor_id, texto: `Registró la ${b.tipo_movimiento === 'Salida' ? 'salida' : 'entrada'} de {m}${quien}${b.tiene_marca ? ' · con marca visible' : ''}${repTxt}${repuestoTxt}`, tipo: b.tipo_movimiento === 'Salida' ? 'salida' : 'ingreso' };
  }],
  ['POST', /^\/api\/alertas\/preescolar\/(\d+)$/, 'recepcion', async (b, r, g) => ({ menor_id: +g[1], texto: 'Marcó como avisado al tutor de {m} (egreso a preescolar)', tipo: 'preescolar' })],
  ['DELETE', /^\/api\/alertas\/preescolar\/(\d+)$/, 'recepcion', async (b, r, g) => ({ menor_id: +g[1], texto: 'Quitó el aviso de preescolar de {m}', tipo: 'preescolar' })],
  ['POST', /^\/api\/salud\/perfil$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: 'Actualizó el perfil médico de {m}', tipo: 'perfil' })],
  ['POST', /^\/api\/salud\/perfil\/(\d+)\/cartilla$/, 'salud', async (b, r, g) => ({ menor_id: +g[1], texto: 'Subió la cartilla de vacunación de {m}', tipo: 'perfil' })],
  ['POST', /^\/api\/salud\/receta$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: `Agregó la receta de ${b.medicamento} a {m}`, tipo: 'receta' })],
  ['PUT', /^\/api\/salud\/receta\/(\d+)$/, 'salud', async (b, r, g) => ({ menor_id: await menorDeTabla('recetas_medicas')(g[1]),
    texto: b.activa === false || b.activa === 0 ? 'Suspendió una receta de {m}' : b.activa === true || b.activa === 1 ? 'Reactivó una receta de {m}' : 'Modificó una receta de {m}', tipo: 'receta' })],
  ['POST', /^\/api\/salud\/administracion$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: `Dio ${b.medicamento} (${b.dosis}) a {m}${b.resultado && b.resultado !== 'Completa' ? ' · ' + b.resultado.toLowerCase() : ''}`, tipo: 'medicamento' })],
  ['POST', /^\/api\/salud\/enfermeria$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: `Atendió a {m} en enfermería${b.sintomas ? ': ' + b.sintomas : ''}${b.temperatura ? ' · ' + b.temperatura + ' °C' : ''}${b.medicacion ? ' · con medicamento' : ''}`, tipo: 'enfermeria' })],
  ['POST', /^\/api\/salud\/incidente$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: `Registró una incidencia de {m} (${b.categoria || 'sin categoría'})`, tipo: 'incidencia' })],
  ['POST', /^\/api\/salud\/derivacion$/, 'salud', async b => ({ menor_id: +b.menor_id, texto: `Envió a {m} a enfermería: ${b.motivo || ''}`, tipo: 'enfermeria' })],
  ['PUT', /^\/api\/salud\/derivacion\/(\d+)$/, 'salud', async (b, r, g) => ({ menor_id: await menorDeTabla('derivaciones_enfermeria')(g[1]), texto: `Marcó como ${String(b.estado || '').toLowerCase()} el envío a enfermería de {m}`, tipo: 'enfermeria' })],
  ['POST', /^\/api\/comedor\/actualizar$/, 'comedores', async b => ({ menor_id: +b.menor_id, texto: `Cambió la zona de comedor de {m} a ${b.zona_comedor}`, tipo: 'zona' })],
  ['POST', /^\/api\/comedor\/zona-automatica\/(\d+)$/, 'comedores', async (b, r, g) => ({ menor_id: +g[1], texto: 'Regresó a {m} a la zona automática por edad', tipo: 'zona' })],
  ['POST', /^\/api\/comedor\/consumo$/, 'comedores', async b => ({ menor_id: +b.menor_id, texto: b.consumo ? `Registró que {m} comió ${String(b.consumo).toLowerCase()} en ${String(b.tiempo || '').toLowerCase()}` : `Borró el registro de ${String(b.tiempo || '').toLowerCase()} de {m}`, tipo: 'comida' })],
  ['POST', /^\/api\/comedor\/racion-extra$/, 'comedores', async b => ({ menor_id: +b.menor_id, tipo: 'comida',
    texto: `Registró que {m} pidió más en ${String(b.tiempo || '').toLowerCase()}: ${resumenExtra((Array.isArray(b.items) ? b.items : []).filter(i => i && i.alimento)).slice(0, 140)}${b.cuidar_porciones ? ' · cuidar porciones' : ''}` })],
  ['PUT', /^\/api\/menores\/(\d+)\/porciones$/, 'salud', async (b, r, g) => ({ menor_id: +g[1], tipo: 'perfil',
    texto: (b.vigilar === true || b.vigilar === 1 || b.vigilar === 'true') ? `Activó "cuidar porciones" para {m}${b.indicacion ? ': ' + String(b.indicacion).slice(0, 120) : ''}` : 'Quitó "cuidar porciones" a {m}' })],
  ['PUT', /^\/api\/menores\/(\d+)\/plan-comedor$/, 'comedores', async (b, r, g) => ({ menor_id: +g[1], tipo: 'plan',
    texto: `Indicó a Comedor para {m}: ${[...(Array.isArray(b.reglas) ? b.reglas : []).map(x => REGLAS_PLAN[x]).filter(Boolean), b.indicacion].filter(Boolean).join('; ').slice(0, 170)}` })],
  ['POST', /^\/api\/avisos-padres$/, 'recepcion', async b => ({ menor_id: +b.menor_id, tipo: 'aviso',
    texto: (b.notificado === true || b.notificado === 1) ? `Avisó a los papás de {m}: ${String(b.asunto || 'aviso').toLowerCase()}${b.medio ? ' (' + String(b.medio).toLowerCase() + ')' : ''}` : `Dejó un aviso de ${String(b.origen || 'Enfermería')} para entregar a los papás de {m} en la salida` })],
  ['PUT', /^\/api\/avisos-padres\/(\d+)\/entregado$/, 'recepcion', async (b, r, g, st, previo) => ({ menor_id: previo, tipo: 'aviso', texto: `Entregó el aviso a los papás de {m}${b.medio ? ' (' + String(b.medio).toLowerCase() + ')' : ''}` }), 'avisos_padres'],
  ['PUT', /^\/api\/menores\/(\d+)\/sexo$/, 'admision', async (b, r, g) => ({ menor_id: +g[1], tipo: 'perfil', texto: `Registró el sexo de {m} (${b.sexo})` })],
  ['DELETE', /^\/api\/comedor\/racion-extra\/(\d+)$/, 'comedores', async (b, r, g, st, previo) => ({ menor_id: previo, tipo: 'comida', texto: 'Quitó una ración extra de {m}' }), 'raciones_extra'],
  ['POST', /^\/api\/comedor\/menu$/, 'comedores', async b => ({ texto: `${b.platillo ? 'Actualizó' : 'Quitó'} el menú de ${String(b.tiempo || '').toLowerCase()} del ${fechaCorta(b.fecha)}${b.platillo ? ': ' + b.platillo : ''}`, tipo: 'menu' })],
  ['POST', /^\/api\/comedor\/menu\/copiar$/, 'comedores', async () => ({ texto: 'Copió el menú de la semana anterior', tipo: 'menu' })],
  ['POST', /^\/api\/comedor\/toma$/, 'comedores', async b => ({ menor_id: +b.menor_id, texto: b.modo === 'Biberón completo' ? `Registró que {m} terminó un biberón (${b.ml} ml)` : `Registró que {m} tomó ${b.ml} ml de leche`, tipo: 'lactario' })],
  ['DELETE', /^\/api\/comedor\/toma\/(\d+)$/, 'comedores', async (b, r, g, st, previo) => ({ menor_id: previo, texto: 'Borró un registro de lactario de {m}', tipo: 'lactario' }), 'tomas_lactario'],
  ['PUT', /^\/api\/comedor\/lactario\/(\d+)$/, 'comedores', async (b, r, g) => ({ menor_id: +g[1], texto: 'Actualizó los datos del biberón de {m}', tipo: 'lactario' })],
  ['POST', /^\/api\/comedor\/hidratacion$/, 'comedores', async b => {
    const ids = Array.isArray(b.menor_ids) ? b.menor_ids : [b.menor_id];
    if (b.accion === 'terminada') return { menor_id: +ids[0], texto: 'Registró que {m} se terminó su agua', tipo: 'agua' };
    if (b.accion === 'toma' || b.ml == null || b.ml === '') return ids.length > 1 ? { texto: `Registró que ${ids.length} menores tomaron agua`, tipo: 'agua' } : { menor_id: +ids[0], texto: 'Registró que {m} tomó agua', tipo: 'agua' };
    return ids.length > 1 ? { texto: `Registró ${b.ml} ml de agua a ${ids.length} menores`, tipo: 'agua' } : { menor_id: +ids[0], texto: `Registró ${b.ml} ml de agua a {m}`, tipo: 'agua' };
  }],
  ['DELETE', /^\/api\/comedor\/hidratacion\/(\d+)$/, 'comedores', async (b, r, g, st, previo) => ({ menor_id: previo, texto: 'Borró un registro de agua de {m}', tipo: 'agua' }), 'hidratacion'],
  ['POST', /^\/api\/kit\/uso$/, 'comedores', async b => ({ menor_id: +b.menor_id, texto: `Usó ${b.cantidad > 1 ? b.cantidad + ' ' : ''}${String(b.articulo || '').toLowerCase()} con {m}`, tipo: 'kit' })],
  ['DELETE', /^\/api\/kit\/uso\/(\d+)$/, 'comedores', async (b, r, g, st, previo) => ({ menor_id: previo, texto: 'Deshizo un uso de kit de {m}', tipo: 'kit' }), 'uso_kit'],
  ['POST', /^\/api\/mediciones$/, 'comedores', async b => ({ menor_id: +b.menor_id, texto: `Registró peso/talla de {m}${b.peso_kg ? ' · ' + b.peso_kg + ' kg' : ''}${b.talla_cm ? ' · ' + b.talla_cm + ' cm' : ''}`, tipo: 'crecimiento' })],
  ['DELETE', /^\/api\/mediciones\/(\d+)$/, 'comedores', async (b, r, g, st, previo) => ({ menor_id: previo, texto: 'Borró una medición de peso/talla de {m}', tipo: 'crecimiento' }), 'mediciones'],
];
app.use(async (req, res, next) => {
  if (!['POST', 'PUT', 'DELETE'].includes(req.method)) return next();
  const ruta = RUTAS_ACTIVIDAD.find(r => r[0] === req.method && r[1].test(req.path));
  if (!ruta) return next();
  const g = req.path.match(ruta[1]);
  // En los borrados se averigua el menor ANTES de borrar el registro
  let previo = null;
  if (ruta[4]) previo = await menorDeTabla(ruta[4])(g[1]);
  const json = res.json.bind(res);
  res.json = cuerpo => { res.locals.cuerpo = cuerpo; return json(cuerpo); };
  res.on('finish', async () => {
    try {
      const st = res.statusCode, cuerpo = res.locals.cuerpo || {};
      const exito = st < 400 && cuerpo.success !== false;
      if (!exito && !(st === 403 && cuerpo.kit_incompleto)) return;
      const ev = await ruta[3](req.body || {}, cuerpo, g, st, previo);
      if (!ev || !ev.texto) return;
      const menor_id = ev.menor_id || null;
      const m = (await nombreMenor(menor_id)) || 'un menor';
      const nombre = req.user ? req.user.nombre : null;
      await q('INSERT INTO actividad (modulo, tipo, menor_id, texto, usuario_id, usuario_nombre) VALUES (?, ?, ?, ?, ?, ?)',
        [ruta[2], ev.tipo || 'info', menor_id, ev.texto.replace(/\{m\}/g, m).slice(0, 255), req.user ? req.user.id : null, (nombre || 'Sistema').slice(0, 100)]);
    } catch (e) { console.error('No se pudo registrar la actividad:', e.message); }
  });
  next();
});

// Consulta de actividad (la página la filtra por rol y por alumnos asignados)
app.get('/api/actividad', async (req, res) => {
  const permitidos = ACTIVIDAD_PERFIL[req.user.perfil];
  let modulos = String(req.query.modulos || '').split(',').map(x => x.trim()).filter(x => /^[a-z]+$/.test(x));
  if (permitidos) { modulos = modulos.length ? modulos.filter(m => permitidos.includes(m)) : permitidos.slice(); if (!modulos.length) return res.json([]); }
  const desde = new Date(req.query.desde);
  try {
    await q('DELETE FROM actividad WHERE fecha_hora < (NOW() - INTERVAL 90 DAY)');
    const cond = [], params = [];
    if (modulos.length) { cond.push(`modulo IN (${modulos.map(() => '?').join(',')})`); params.push(...modulos); }
    if (!isNaN(desde)) { cond.push('fecha_hora >= ?'); params.push(desde); }
    const rows = await q(`SELECT * FROM actividad ${cond.length ? 'WHERE ' + cond.join(' AND ') : ''} ORDER BY fecha_hora DESC, id DESC LIMIT 200`, params);
    res.json(rows);
  } catch (e) { res.json([]); }
});
app.use(express.urlencoded({ extended: true }));

const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'guarderia_db'
};

// Pool de conexiones: reconecta solo si MySQL se reinicia o tarda en arrancar
const db = mysql.createPool({ ...dbConfig, waitForConnections: true, connectionLimit: 10, enableKeepAlive: true });

// Espera a que MySQL esté listo antes de preparar el esquema (sin tumbar el servidor)
async function esperarBaseDeDatos(intento = 1) {
  try {
    await db.promise().query('SELECT 1');
    console.log('📦 Conectado exitosamente a la base de datos MySQL');
    await ensureSchema();
    await normalizarEsquema();
    await cifrarContrasenasPendientes();
  } catch (err) {
    const espera = Math.min(3000 * intento, 15000);
    console.log(`⏳ MySQL aún no está listo (intento ${intento}): ${err.code || err.message}. Reintentando en ${espera / 1000}s...`);
    setTimeout(() => esperarBaseDeDatos(intento + 1), espera);
  }
}
esperarBaseDeDatos();

/* Migración a 3FN: pasa las listas/JSON guardados en una sola columna a sus tablas de detalle y quita los campos derivados */
async function normalizarEsquema() {
  const existe = async (t, c) => (await q('SELECT COUNT(*) AS n FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?', [t, c]))[0].n > 0;
  const paso = async (nombre, fn) => { try { await fn(); } catch (e) { console.error(`Normalización (${nombre}):`, e.message); } };
  await paso('reglas del plan', async () => {
    if (!(await existe('perfil_medico', 'porciones_reglas'))) return;
    for (const r of await q("SELECT menor_id, porciones_reglas FROM perfil_medico WHERE porciones_reglas IS NOT NULL AND porciones_reglas <> ''")) {
      const reglas = [...new Set(String(r.porciones_reglas).split(',').map(x => x.trim()).filter(Boolean))];
      if (reglas.length) await q('INSERT IGNORE INTO plan_comedor_reglas (menor_id, regla) VALUES ?', [reglas.map(x => [r.menor_id, x.slice(0, 30)])]);
    }
    await q('ALTER TABLE perfil_medico DROP COLUMN porciones_reglas');
    console.log('🧩 3FN: reglas del plan de Comedor movidas a plan_comedor_reglas');
  });
  await paso('raciones extra', async () => {
    if (await existe('raciones_extra', 'items')) {
      for (const r of await q("SELECT id, items FROM raciones_extra WHERE items IS NOT NULL AND items <> ''")) {
        let it = []; try { it = JSON.parse(r.items); } catch (_) {}
        const filas = (Array.isArray(it) ? it : []).filter(i => i && i.alimento).map(i => [r.id, String(i.alimento).slice(0, 80), String(i.cantidad || '').slice(0, 20)]);
        if (filas.length && !(await q('SELECT 1 FROM raciones_extra_detalle WHERE racion_id = ? LIMIT 1', [r.id])).length) await q('INSERT INTO raciones_extra_detalle (racion_id, alimento, cantidad) VALUES ?', [filas]);
      }
      await q('ALTER TABLE raciones_extra DROP COLUMN items');
      console.log('🧩 3FN: alimentos de raciones extra movidos a raciones_extra_detalle');
    }
    if (await existe('raciones_extra', 'resumen')) await q('ALTER TABLE raciones_extra DROP COLUMN resumen');   // se calcula del detalle
  });
  await paso('cierres de kit', async () => {
    if (await existe('kit_devoluciones', 'detalle')) {
      for (const d of await q("SELECT id, detalle FROM kit_devoluciones WHERE detalle IS NOT NULL AND detalle <> ''")) {
        let it = []; try { it = JSON.parse(d.detalle); } catch (_) {}
        const filas = (Array.isArray(it) ? it : []).filter(i => i && i.articulo).map(i => [d.id, String(i.articulo).slice(0, 80), +i.entregado || 0, +i.usado || 0]);
        if (filas.length) await q('INSERT IGNORE INTO kit_devoluciones_detalle (devolucion_id, articulo, entregado, usado) VALUES ?', [filas]);
      }
      await q('ALTER TABLE kit_devoluciones DROP COLUMN detalle');
      console.log('🧩 3FN: artículos de cierres de kit movidos a kit_devoluciones_detalle');
    }
    if (await existe('kit_devoluciones', 'resumen')) await q('ALTER TABLE kit_devoluciones DROP COLUMN resumen');   // se calcula del detalle
  });
  await paso('tutor y pago heredados', async () => {
    // El tutor principal ya no se copia en menores: se marca la primera persona autorizada de cada menor
    if (await existe('menores', 'tutor_nombre')) {
      await q(`UPDATE autorizados a JOIN (SELECT menor_id, MIN(id) AS id FROM autorizados GROUP BY menor_id) p ON p.id = a.id
               LEFT JOIN (SELECT menor_id FROM autorizados WHERE es_tutor = 1 GROUP BY menor_id) t ON t.menor_id = a.menor_id
               SET a.es_tutor = 1 WHERE t.menor_id IS NULL`);
      for (const c of ['tutor_nombre', 'tutor_parentesco', 'tutor_telefono', 'tutor_email', 'tutor_foto_url', 'tutor_curp_url', 'tutor_acta_url', 'tutor_ine_url'])
        if (await existe('menores', c)) await q(`ALTER TABLE menores DROP COLUMN ${c}`);
      console.log('🧩 3FN: datos del tutor quitados de menores (se toman de autorizados.es_tutor)');
    }
    // estatus_pago se deduce de la tabla pagos/abonos
    if (await existe('menores', 'estatus_pago')) { await q('ALTER TABLE menores DROP COLUMN estatus_pago'); console.log('🧩 3FN: menores.estatus_pago quitado (se calcula desde pagos)'); }
  });
  await paso('alergias', async () => {
    if (!(await existe('perfil_medico', 'alergias'))) return;
    for (const p of await q("SELECT p.menor_id, p.alergias FROM perfil_medico p WHERE p.alergias IS NOT NULL AND NOT EXISTS (SELECT 1 FROM alergias_menor a WHERE a.menor_id = p.menor_id)")) {
      const l = alergiasDeTexto(p.alergias);
      if (l.length) await q('INSERT INTO alergias_menor (menor_id, alergeno, tipo, reaccion, severidad, orden) VALUES ?', [l.map((a, i) => [p.menor_id, a.alergeno, a.tipo, a.reaccion, a.severidad, i])]);
    }
    await q('ALTER TABLE perfil_medico DROP COLUMN alergias');
    console.log('🧩 3FN: perfil_medico.alergias quitado (el resumen se calcula desde alergias_menor)');
  });
  // Vista de apoyo: ración extra con su resumen calculado a partir del detalle
  await paso('vista raciones', () => q(`CREATE OR REPLACE VIEW v_raciones_extra AS
    SELECT r.*, (SELECT GROUP_CONCAT(CONCAT(d.alimento, ' (', d.cantidad, ')') ORDER BY d.id SEPARATOR ', ') FROM raciones_extra_detalle d WHERE d.racion_id = r.id) AS resumen
    FROM raciones_extra r`));
}
/* Resumen de alergias en texto, calculado desde alergias_menor (no se guarda duplicado) */
const ALERGIAS_SQL = col => `(SELECT COALESCE(GROUP_CONCAT(al.alergeno ORDER BY al.orden, al.id SEPARATOR ', '), 'Ninguna') FROM alergias_menor al WHERE al.menor_id = ${col})`;
/* Convierte el texto antiguo de alergias ("cacahuate, leche") en filas */
const alergiasDeTexto = t => String(t || '').split(/[,;]/).map(x => x.trim()).filter(x => x && !/^(ninguna|ninguno|no|n\/a|sin alergias)$/i.test(x))
  .slice(0, 40).map(x => ({ alergeno: x.slice(0, 100), tipo: 'Otro', reaccion: null, severidad: 'Moderada' }));
/* Cierres de kit con su detalle; el resumen y lo que puso la guardería se calculan (no se guardan) */
async function devolucionesCon(where, params) {
  const rows = await q(`SELECT * FROM kit_devoluciones WHERE ${where} ORDER BY fecha_hora`, params);
  if (!rows.length) return rows;
  const det = await q(`SELECT * FROM kit_devoluciones_detalle WHERE devolucion_id IN (${rows.map(() => '?').join(',')})`, rows.map(r => r.id));
  return rows.map(r => {
    const items = det.filter(x => x.devolucion_id === r.id).map(x => ({ articulo: x.articulo, entregado: x.entregado, usado: x.usado,
      devuelto: Math.max(0, x.entregado - x.usado), de_guarderia: Math.max(0, x.usado - x.entregado) }));
    const prestado = items.filter(x => x.de_guarderia > 0);
    return { ...r, detalle: items, resumen: resumenDevolucion(items) + (prestado.length ? ' · La guardería puso: ' + prestado.map(x => `${x.articulo.toLowerCase()} ${x.de_guarderia}`).join(', ') + ' (a reponer)' : '') };
  });
}

/* Migración: cualquier contraseña guardada en texto plano (p. ej. las de init.sql) se cifra con bcrypt al arrancar */
async function cifrarContrasenasPendientes() {
  try {
    const rows = await q("SELECT id, password FROM usuarios WHERE password NOT LIKE '$2%'");
    for (const u of rows) await q('UPDATE usuarios SET password = ? WHERE id = ?', [await cifrar(u.password), u.id]);
    if (rows.length) console.log(`🔐 Se cifraron ${rows.length} contraseña(s) que estaban en texto plano.`);
  } catch (e) { console.error('No se pudieron cifrar las contraseñas:', e.message); }
}

// Consulta con promesas sobre el pool
const q = (sql, params = []) => db.promise().query(sql, params).then(([rows]) => rows);

// ---------------------------------------------------------------------------
// Esquema adicional: kit diario y avisos de preescolar (se crea si no existe)
// ---------------------------------------------------------------------------
async function ensureSchema() {
  const tablas = [
    // Tablas de salud usadas por el sistema (no estaban en init.sql)
    // Bitácora de entradas y salidas (no venía en init.sql)
    `CREATE TABLE IF NOT EXISTS ingresos_bitacora (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      autorizado_id INT NULL,
      codigo_id VARCHAR(50),
      tipo_movimiento VARCHAR(20) NOT NULL,
      tiene_marca TINYINT(1) NOT NULL DEFAULT 0,
      observacion_fisica TEXT,
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_bit (menor_id, fecha_hora),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS perfil_medico (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL UNIQUE,
      restricciones_dieteticas TEXT,
      alerta_activa TINYINT(1) DEFAULT 0,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS recetas_medicas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      medicamento VARCHAR(150) NOT NULL,
      dosis_instrucciones VARCHAR(255),
      receta_pdf_url VARCHAR(255),
      fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS incidentes_diarios (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      categoria VARCHAR(60),
      descripcion TEXT,
      atendido_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Visitas a enfermería
    `CREATE TABLE IF NOT EXISTS visitas_enfermeria (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      sintomas VARCHAR(255),
      temperatura DECIMAL(4,1) NULL,
      acciones TEXT,
      destino VARCHAR(60),
      tutor_notificado TINYINT(1) DEFAULT 0,
      atendido_por VARCHAR(100),
      observaciones TEXT,
      fecha_local DATE,
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Comedor: registro de consumo por tiempo de comida
    `CREATE TABLE IF NOT EXISTS consumo_alimentos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      tiempo VARCHAR(30) NOT NULL,
      consumo ENUM('Todo','A medias','Nada') NOT NULL,
      cantidad_ml INT NULL,
      motivo VARCHAR(120) NULL,
      observaciones TEXT,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_consumo (menor_id, fecha_local, tiempo),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Comedor: menú del día con alérgenos
    `CREATE TABLE IF NOT EXISTS menu_dia (
      id INT AUTO_INCREMENT PRIMARY KEY,
      fecha DATE NOT NULL,
      tiempo VARCHAR(30) NOT NULL,
      platillo VARCHAR(200) NOT NULL,
      descripcion TEXT,
      alergenos VARCHAR(255),
      actualizado_por VARCHAR(100),
      UNIQUE KEY uq_menu (fecha, tiempo)
    )`,
    // Lactario: tomas de leche con hora y cantidad
    `CREATE TABLE IF NOT EXISTS tomas_lactario (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      tipo VARCHAR(30) NOT NULL DEFAULT 'Fórmula',
      ml INT NOT NULL,
      notas VARCHAR(255),
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_toma (menor_id, fecha_local),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Lactario: indicaciones por bebé (cada cuántas horas y cuánto)
    `CREATE TABLE IF NOT EXISTS lactario_config (
      menor_id INT PRIMARY KEY,
      cada_horas DECIMAL(3,1) NOT NULL DEFAULT 3.0,
      ml_por_toma INT NULL,
      tipo_leche VARCHAR(30) NOT NULL DEFAULT 'Fórmula',
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Hidratación: agua tomada durante el día
    `CREATE TABLE IF NOT EXISTS hidratacion (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      ml INT NOT NULL,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_hid (menor_id, fecha_local),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Crecimiento: historial de peso y talla
    `CREATE TABLE IF NOT EXISTS mediciones (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha DATE NOT NULL,
      peso_kg DECIMAL(5,2) NULL,
      talla_cm DECIMAL(5,1) NULL,
      registrado_por VARCHAR(100),
      creado DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_medicion (menor_id, fecha),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Derivaciones a enfermería (p. ej. desde comedor cuando el menor no come)
    `CREATE TABLE IF NOT EXISTS derivaciones_enfermeria (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      origen VARCHAR(30) NOT NULL DEFAULT 'Comedor',
      motivo VARCHAR(255) NOT NULL,
      detalle TEXT,
      fecha_local DATE NOT NULL,
      estado ENUM('Pendiente','Atendida','Descartada') NOT NULL DEFAULT 'Pendiente',
      visita_id INT NULL,
      creado_por VARCHAR(100),
      atendido_por VARCHAR(100),
      nota_cierre VARCHAR(255),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      fecha_atencion DATETIME NULL,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Lo que se entrega en Recepción al ingreso (kit con cantidades reales y biberones preparados)
    `CREATE TABLE IF NOT EXISTS entregas_recepcion (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      articulo VARCHAR(80) NOT NULL,
      cantidad INT NOT NULL DEFAULT 0,
      ml INT NULL,
      tipo VARCHAR(40) NULL,
      bitacora_id INT NULL,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE,
      INDEX idx_entrega_dia (fecha_local, menor_id)
    )`,
    // Lo que se usa del kit durante el día (pañales, cambios de ropa, etc.)
    `CREATE TABLE IF NOT EXISTS uso_kit (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      articulo VARCHAR(80) NOT NULL,
      cantidad INT NOT NULL DEFAULT 1,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE,
      INDEX idx_uso_dia (fecha_local, menor_id)
    )`,
    // Bitácora de actividad: cada movimiento, quién lo hizo y en qué módulo
    // Pagos de la estancia: solo si el mes quedó pagado (sin montos ni detalle)
    `CREATE TABLE IF NOT EXISTS pagos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      periodo CHAR(7) NOT NULL,
      fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
      registrado_por VARCHAR(100),
      UNIQUE KEY uq_pago_mes (menor_id, periodo),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Pagos ampliados: cuota (general o por menor), abonos parciales y prórrogas
    `CREATE TABLE IF NOT EXISTS configuracion (
      clave VARCHAR(50) PRIMARY KEY,
      valor VARCHAR(255) NULL,
      actualizado_por VARCHAR(100),
      actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS cuotas_menor (
      menor_id INT PRIMARY KEY,
      monto DECIMAL(10,2) NOT NULL,
      nota VARCHAR(150),
      actualizado_por VARCHAR(100),
      actualizado_en DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS abonos (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      periodo CHAR(7) NOT NULL,
      monto DECIMAL(10,2) NOT NULL,
      nota VARCHAR(150),
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_abono_mes (periodo),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS prorrogas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      periodo CHAR(7) NOT NULL,
      fecha_limite DATE NOT NULL,
      motivo VARCHAR(150),
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_prorroga_mes (menor_id, periodo),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Comedor: cuando el menor pide más (qué se le dio y cuánto)
    `CREATE TABLE IF NOT EXISTS raciones_extra (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      fecha_local DATE NOT NULL,
      tiempo VARCHAR(30) NOT NULL,
      nota VARCHAR(255),
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_extra (fecha_local, menor_id),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Avisos para los papás (p. ej. resultado de una revisión de Enfermería) y si ya se les entregó
    `CREATE TABLE IF NOT EXISTS avisos_padres (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      origen VARCHAR(40) NOT NULL DEFAULT 'Enfermería',
      asunto VARCHAR(120) NOT NULL,
      mensaje TEXT NOT NULL,
      creado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      notificado TINYINT(1) NOT NULL DEFAULT 0,
      medio VARCHAR(40),
      notificado_por VARCHAR(100),
      fecha_notificacion DATETIME NULL,
      INDEX idx_aviso (menor_id, notificado),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Al salir: lo que se devolvió y lo que se terminó del kit de esa estancia (el kit no se queda en la guardería)
    `CREATE TABLE IF NOT EXISTS kit_devoluciones (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      ingreso_id INT NULL,
      salida_id INT NULL,
      fecha_local DATE NOT NULL,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_dev (menor_id, fecha_local),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Lo que la guardería puso de su parte (se acabó el kit) y que los papás deben reponer al siguiente ingreso
    `CREATE TABLE IF NOT EXISTS kit_reposiciones (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      articulo VARCHAR(80) NOT NULL,
      cantidad INT NOT NULL,
      pendiente INT NOT NULL,
      folio VARCHAR(30),
      salida_id INT NULL,
      fecha_prestamo DATE NOT NULL,
      estado VARCHAR(12) NOT NULL DEFAULT 'Pendiente',
      comprobante TINYINT(1) NOT NULL DEFAULT 0,
      fecha_reposicion DATETIME NULL,
      recibido_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_rep (menor_id, estado),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // 1FN: reglas del plan de Comedor (antes una lista separada por comas en perfil_medico.porciones_reglas)
    `CREATE TABLE IF NOT EXISTS plan_comedor_reglas (
      menor_id INT NOT NULL,
      regla VARCHAR(30) NOT NULL,
      PRIMARY KEY (menor_id, regla),
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // 1FN: alimentos de cada ración extra (antes un JSON en raciones_extra.items)
    `CREATE TABLE IF NOT EXISTS raciones_extra_detalle (
      id INT AUTO_INCREMENT PRIMARY KEY,
      racion_id INT NOT NULL,
      alimento VARCHAR(80) NOT NULL,
      cantidad VARCHAR(20) NOT NULL,
      FOREIGN KEY (racion_id) REFERENCES raciones_extra(id) ON DELETE CASCADE
    )`,
    // 1FN: artículos de cada cierre de kit (antes un JSON en kit_devoluciones.detalle)
    `CREATE TABLE IF NOT EXISTS kit_devoluciones_detalle (
      devolucion_id INT NOT NULL,
      articulo VARCHAR(80) NOT NULL,
      entregado INT NOT NULL DEFAULT 0,
      usado INT NOT NULL DEFAULT 0,
      PRIMARY KEY (devolucion_id, articulo),
      FOREIGN KEY (devolucion_id) REFERENCES kit_devoluciones(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS actividad (
      id INT AUTO_INCREMENT PRIMARY KEY,
      modulo VARCHAR(20) NOT NULL,
      tipo VARCHAR(30) NOT NULL DEFAULT 'info',
      menor_id INT NULL,
      texto VARCHAR(255) NOT NULL,
      usuario_id INT NULL,
      usuario_nombre VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_act_fecha (fecha_hora),
      INDEX idx_act_modulo (modulo, fecha_hora)
    )`,
    // Estado de notificaciones por usuario (leídas / borradas)
    `CREATE TABLE IF NOT EXISTS notificaciones_usuario (
      usuario_id INT NOT NULL,
      clave VARCHAR(60) NOT NULL,
      estado ENUM('leida','borrada') NOT NULL,
      fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (usuario_id, clave)
    )`,
    // Padecimientos / condiciones de salud del menor
    `CREATE TABLE IF NOT EXISTS condiciones_medicas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      nombre VARCHAR(120) NOT NULL,
      severidad ENUM('Leve','Moderada','Grave') NOT NULL DEFAULT 'Leve',
      indicaciones TEXT,
      plan_crisis TEXT,
      orden INT NOT NULL DEFAULT 0,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Alergias estructuradas (el campo perfil_medico.alergias se mantiene como resumen)
    `CREATE TABLE IF NOT EXISTS alergias_menor (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      alergeno VARCHAR(100) NOT NULL,
      tipo VARCHAR(30) NOT NULL DEFAULT 'Alimento',
      reaccion VARCHAR(255),
      severidad ENUM('Leve','Moderada','Grave') NOT NULL DEFAULT 'Moderada',
      orden INT NOT NULL DEFAULT 0,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    // Registro de cada dosis administrada (con receta o en enfermería)
    `CREATE TABLE IF NOT EXISTS administraciones_medicamento (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      receta_id INT NULL,
      visita_id INT NULL,
      origen ENUM('Receta','Enfermería') NOT NULL,
      medicamento VARCHAR(150) NOT NULL,
      dosis VARCHAR(120) NOT NULL,
      via VARCHAR(30) DEFAULT 'Oral',
      horario_programado CHAR(5) NULL,
      resultado VARCHAR(40) DEFAULT 'Completa',
      motivo VARCHAR(255),
      administrado_por VARCHAR(100) NOT NULL,
      autorizado_tutor TINYINT(1) DEFAULT 0,
      autorizo_nombre VARCHAR(100),
      observaciones TEXT,
      fecha_local DATE NOT NULL,
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE,
      INDEX idx_dosis (receta_id, fecha_local, horario_programado)
    )`,
    `CREATE TABLE IF NOT EXISTS menor_kit (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      articulo VARCHAR(80) NOT NULL,
      cantidad INT NOT NULL DEFAULT 1,
      obligatorio TINYINT(1) NOT NULL DEFAULT 1,
      orden INT NOT NULL DEFAULT 0,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS kit_verificaciones (
      id INT AUTO_INCREMENT PRIMARY KEY,
      menor_id INT NOT NULL,
      autorizado_id INT NULL,
      bitacora_id INT NULL,
      resultado ENUM('Completo','Incompleto') NOT NULL,
      faltantes TEXT,
      detalle TEXT,
      registrado_por VARCHAR(100),
      fecha_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS avisos_preescolar (
      menor_id INT PRIMARY KEY,
      notificado_por VARCHAR(100),
      fecha_notificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (menor_id) REFERENCES menores(id) ON DELETE CASCADE
    )`
  ];
  for (const sql of tablas) {
    try { await q(sql); } catch (e) { console.error('⚠️ No se pudo crear tabla auxiliar:', e.message); }
  }
  try { await asegurarRoles(); } catch (e) { console.error('⚠️ No se pudieron preparar los roles:', e.message); }
  // Columnas nuevas de recetas: horarios y vigencia
  const cols = [
    // Columnas que el sistema usa desde hace tiempo pero no venían en init.sql (instalación nueva)
    ['menores', 'foto_url', 'VARCHAR(255) NULL'], ['menores', 'acta_url', 'VARCHAR(255) NULL'], ['menores', 'curp_url', 'VARCHAR(255) NULL'], ['menores', 'fecha_baja_agosto', 'DATE NULL'], ['autorizados', 'es_tutor', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['menores', 'cuidador_id', 'INT NULL'], ['menores', 'autonomia_alimentaria', 'VARCHAR(80) NULL'], ['menores', 'zona_comedor', 'VARCHAR(40) NULL'],
    ['autorizados', 'telefono', 'VARCHAR(30) NULL'], ['autorizados', 'curp_url', 'VARCHAR(255) NULL'], ['autorizados', 'acta_url', 'VARCHAR(255) NULL'],
    ['autorizados', 'ine_url', 'VARCHAR(255) NULL'],
    ['recetas_medicas', 'horarios', 'VARCHAR(120) NULL'],
    ['recetas_medicas', 'segun_necesidad', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['recetas_medicas', 'fecha_inicio', 'DATE NULL'],
    ['recetas_medicas', 'fecha_fin', 'DATE NULL'],
    ['recetas_medicas', 'activa', 'TINYINT(1) NOT NULL DEFAULT 1'],
    ['recetas_medicas', 'medico', 'VARCHAR(120) NULL'],
    // Perfil médico ampliado
    // Lactario separado: dosis pequeñas vs biberón completo, y meta diaria de biberones
    ['tomas_lactario', 'modo', "VARCHAR(20) NOT NULL DEFAULT 'Dosis'"],
    ['lactario_config', 'meta_biberones', 'INT NULL'],
    // Zona de comedor: automática por edad salvo que se asigne a mano
    ['menores', 'zona_manual', 'TINYINT(1) NOT NULL DEFAULT 0'],
    // Hidratación: 'toma' (tomó agua, sin cantidad) o 'terminada' (se acabó el agua que trajo). 'ml' = registros anteriores con cantidad
    ['hidratacion', 'tipo', "VARCHAR(12) NOT NULL DEFAULT 'ml'"],
    // Cuidado del peso: sexo (para el IMC de la OMS) y control de porciones
    ['menores', 'sexo', 'VARCHAR(6) NULL'],
    ['perfil_medico', 'vigilar_porciones', 'TINYINT(1) NOT NULL DEFAULT 0'],
    ['perfil_medico', 'indicacion_porciones', 'VARCHAR(255) NULL'],
    // Plan de Enfermería para Comedor tras una revisión de peso
    // Visita a enfermería: indicación que se dejó a Comedor y aviso ligado a la visita
    ['visitas_enfermeria', 'plan_comedor', 'VARCHAR(500) NULL'],
    ['avisos_padres', 'visita_id', 'INT NULL'],
    ['perfil_medico', 'revision_peso', 'DATE NULL'],
    ['perfil_medico', 'plan_por', 'VARCHAR(100) NULL'],
    ['perfil_medico', 'plan_fecha', 'DATETIME NULL'],
    // Estado de inscripción: inscritos, recién inscritos y egresados
    ['menores', 'fecha_inscripcion', 'DATE NULL'],
    ['menores', 'estado_inscripcion', "VARCHAR(20) NOT NULL DEFAULT 'Inscrito'"],
    ['menores', 'fecha_egreso', 'DATE NULL'],
    ['menores', 'motivo_egreso', 'VARCHAR(80) NULL'],
    ['menores', 'nota_egreso', 'VARCHAR(255) NULL'],
    ['menores', 'egreso_por', 'VARCHAR(100) NULL'],
    ['perfil_medico', 'tipo_sangre', 'VARCHAR(12) NULL'],
    ['perfil_medico', 'peso_kg', 'DECIMAL(5,2) NULL'],
    ['perfil_medico', 'talla_cm', 'DECIMAL(5,1) NULL'],
    ['perfil_medico', 'fecha_medicion', 'DATE NULL'],
    ['perfil_medico', 'servicio_medico', 'VARCHAR(30) NULL'],
    ['perfil_medico', 'num_afiliacion', 'VARCHAR(40) NULL'],
    ['perfil_medico', 'unidad_medica', 'VARCHAR(120) NULL'],
    ['perfil_medico', 'pediatra_nombre', 'VARCHAR(120) NULL'],
    ['perfil_medico', 'pediatra_telefono', 'VARCHAR(30) NULL'],
    ['perfil_medico', 'hospital_preferencia', 'VARCHAR(150) NULL'],
    ['perfil_medico', 'vacunas_estado', "VARCHAR(20) NULL"],
    ['perfil_medico', 'vacunas_revision', 'DATE NULL'],
    ['perfil_medico', 'cartilla_url', 'VARCHAR(255) NULL'],
    ['perfil_medico', 'indicaciones_cuidado', 'TEXT NULL'],
    ['perfil_medico', 'actualizado_por', 'VARCHAR(100) NULL'],
    ['perfil_medico', 'actualizado_en', 'DATETIME NULL'],
  ];
  for (const [t, c, def] of cols) {
    try {
      const nueva = await addColumn(t, c, def);
      // Las tomas registradas antes de separar el lactario eran biberones completos
      if (nueva && t === 'tomas_lactario' && c === 'modo') {
        await q("UPDATE tomas_lactario SET modo = 'Biberón completo'");
        console.log('🍼 Tomas anteriores marcadas como biberón completo');
      }
    } catch (e) { console.error(`⚠️ No se pudo agregar ${t}.${c}:`, e.message); }
  }
  try { await q('ALTER TABLE hidratacion MODIFY ml INT NULL'); } catch (e) { console.error('⚠️ No se pudo ajustar hidratacion.ml:', e.message); }
  try { await completarFechasInscripcion(); } catch (e) { console.error('⚠️ No se pudieron estimar fechas de inscripción:', e.message); }
  try { await migrarMediciones(); } catch (e) { console.error('⚠️ No se pudo migrar el historial de peso/talla:', e.message); }
}

// Expedientes anteriores sin fecha de inscripción: se toma el primer rastro que exista (alta registrada, primer acceso o primera revisión de kit)
async function completarFechasInscripcion() {
  const fuentes = [
    "SELECT menor_id, MIN(DATE(fecha_hora)) AS f FROM actividad WHERE tipo = 'alta' AND menor_id IS NOT NULL GROUP BY menor_id",
    'SELECT menor_id, MIN(DATE(fecha_hora)) AS f FROM ingresos_bitacora GROUP BY menor_id',
    'SELECT menor_id, MIN(DATE(fecha_hora)) AS f FROM kit_verificaciones GROUP BY menor_id',
  ];
  const sin = await q('SELECT id FROM menores WHERE fecha_inscripcion IS NULL');
  if (!sin.length) return;
  const fechas = {};
  for (const sql of fuentes) {
    try { (await q(sql)).forEach(r => { if (r.f && (!fechas[r.menor_id] || r.f < fechas[r.menor_id])) fechas[r.menor_id] = r.f; }); } catch (_) {}
  }
  let n = 0;
  for (const { id } of sin) if (fechas[id]) { await q('UPDATE menores SET fecha_inscripcion = ? WHERE id = ? AND fecha_inscripcion IS NULL', [fechas[id], id]); n++; }
  if (n) console.log(`📅 Fecha de inscripción estimada para ${n} expediente(s) anteriores`);
}

async function migrarMediciones() {
  // Pasa el peso/talla que ya estaba en el perfil al historial (solo si aún no existe ese registro)
  await q(`INSERT IGNORE INTO mediciones (menor_id, fecha, peso_kg, talla_cm, registrado_por)
           SELECT menor_id, COALESCE(fecha_medicion, CURDATE()), peso_kg, talla_cm, actualizado_por
           FROM perfil_medico WHERE peso_kg IS NOT NULL OR talla_cm IS NOT NULL`);
}

async function addColumn(table, column, definition) {
  const r = await q(`SELECT COUNT(*) AS n FROM information_schema.COLUMNS
                     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`, [table, column]);
  if (r[0].n) return false;
  await q(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  return true;
}

// ---------------------------------------------------------------------------
// Regla de preescolar: el menor egresa en AGOSTO del año en que cumple 4 años.
// La alerta se activa ALERTA_PREESCOLAR_DIAS antes del 1 de agosto de ese año.
// ---------------------------------------------------------------------------
const ALERTA_PREESCOLAR_DIAS = parseInt(process.env.ALERTA_PREESCOLAR_DIAS || '90', 10);
const DIA_MS = 86400000;

function calcularPreescolar(fechaNacimiento, aviso) {
  const fn = new Date(fechaNacimiento);
  const anio = fn.getFullYear() + 4;
  const inicioAgosto = new Date(anio, 7, 1);
  const finAgosto = new Date(anio, 7, 31, 23, 59, 59);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const dias = Math.ceil((inicioAgosto - hoy) / DIA_MS);
  const inicioAlerta = new Date(inicioAgosto.getTime() - ALERTA_PREESCOLAR_DIAS * DIA_MS);

  let nivel = 'normal';                       // aún lejos
  if (hoy > finAgosto) nivel = 'vencido';     // ya pasó agosto: debió egresar
  else if (dias <= 0) nivel = 'agosto';       // estamos en el agosto de egreso
  else if (dias <= 30) nivel = 'urgente';     // menos de un mes
  else if (dias <= ALERTA_PREESCOLAR_DIAS) nivel = 'proximo';

  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return {
    nivel,
    dias,
    anio_egreso: anio,
    fecha_limite: `${anio}-08-31`,
    fecha_inicio_alerta: iso(inicioAlerta),
    notificado: !!aviso,
    notificado_por: aviso ? aviso.notificado_por : null,
    fecha_notificacion: aviso ? aviso.fecha_notificacion : null
  };
}

// Carga padecimientos, alergias y datos ampliados del perfil (por menor)
const CAMPOS_PERFIL = ['tipo_sangre', 'peso_kg', 'talla_cm', 'fecha_medicion', 'servicio_medico', 'num_afiliacion', 'unidad_medica',
  'pediatra_nombre', 'pediatra_telefono', 'hospital_preferencia', 'vacunas_estado', 'vacunas_revision', 'cartilla_url',
  'indicaciones_cuidado', 'actualizado_por', 'actualizado_en'];
async function cargarSaludExtra(menorId = null) {
  const filtro = menorId ? ' WHERE menor_id = ?' : '';
  const params = menorId ? [menorId] : [];
  const seguro = async (sql) => { try { return await q(sql, params); } catch (e) { return []; } };
  const [conds, alergias, perfiles] = await Promise.all([
    seguro('SELECT menor_id, nombre, severidad, indicaciones, plan_crisis FROM condiciones_medicas' + filtro + ' ORDER BY orden, id'),
    seguro('SELECT menor_id, alergeno, tipo, reaccion, severidad FROM alergias_menor' + filtro + ' ORDER BY orden, id'),
    seguro(`SELECT p.*, ${ALERGIAS_SQL('p.menor_id')} AS alergias FROM perfil_medico p` + filtro)
  ]);
  const por = (lista, id) => lista.filter(x => x.menor_id === id).map(({ menor_id, ...r }) => r);
  return {
    condiciones: id => por(conds, id),
    alergias: id => por(alergias, id),
    perfil: id => {
      const p = perfiles.find(x => x.menor_id === id) || {};
      const out = {};
      CAMPOS_PERFIL.forEach(k => { out[k] = p[k] === undefined ? null : p[k]; });
      return out;
    }
  };
}

// ---------------------------------------------------------------------------
// Zona de comedor automática por edad: Lactarios hasta LACTARIOS_HASTA_MESES,
// después Comedor General. Una asignación manual (zona_manual = 1) se respeta.
// ---------------------------------------------------------------------------
const LACTARIOS_HASTA_MESES = parseInt(process.env.LACTARIOS_HASTA_MESES || '18', 10);
const ZONA_TXT = { 'Lactarios': 'Requiere asistencia (Lactarios)', 'Comedor General': 'Come solo (Comedor General)' };
function mesesDeEdad(fechaNacimiento, ref = new Date()) {
  const n = new Date(fechaNacimiento);
  let m = (ref.getFullYear() - n.getFullYear()) * 12 + (ref.getMonth() - n.getMonth());
  if (ref.getDate() < n.getDate()) m--;
  return m;
}
const zonaPorEdad = fn => (mesesDeEdad(fn) < LACTARIOS_HASTA_MESES ? 'Lactarios' : 'Comedor General');

// Normaliza la lista de artículos del kit recibida del cliente
function limpiarKit(kit) {
  let lista = kit;
  if (typeof lista === 'string') { try { lista = JSON.parse(lista); } catch (_) { lista = []; } }
  if (!Array.isArray(lista)) return [];
  return lista
    .map((a, i) => ({
      articulo: String(a.articulo || '').trim().slice(0, 80),
      cantidad: Math.min(50, Math.max(1, parseInt(a.cantidad, 10) || 1)),
      obligatorio: a.obligatorio === false || a.obligatorio === 0 || a.obligatorio === 'false' ? 0 : 1,
      orden: i
    }))
    .filter(a => a.articulo)
    .slice(0, 25);
}

async function guardarKit(menorId, kit) {
  const items = limpiarKit(kit);
  await q('DELETE FROM menor_kit WHERE menor_id = ?', [menorId]);
  if (items.length) {
    await q('INSERT INTO menor_kit (menor_id, articulo, cantidad, obligatorio, orden) VALUES ?',
      [items.map(a => [menorId, a.articulo, a.cantidad, a.obligatorio, a.orden])]);
  }
  return items;
}

// ---------------------------------------------------------------------------
// Roles del sistema: se resuelven por NOMBRE (no por número fijo)
// ---------------------------------------------------------------------------
const ROLES_SISTEMA = [
  { clave: 'admin', nombre: 'Administrador', coincide: r => r.includes('admin') },
  { clave: 'recep', nombre: 'Recepcion', coincide: r => r.includes('recep') },
  { clave: 'nutri', nombre: 'Nutrición', coincide: r => r.includes('nutri') },
  { clave: 'docente', nombre: 'Docente', coincide: r => r.includes('docen') || r.includes('cuidador') },
  { clave: 'enfermeria', nombre: 'Enfermería', coincide: r => r.includes('enferm') },
];
const normRol = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
async function asegurarRoles() {
  const existentes = await q('SELECT id, nombre FROM roles');
  for (const r of ROLES_SISTEMA) {
    if (!existentes.some(e => r.coincide(normRol(e.nombre)))) {
      await q('INSERT INTO roles (nombre) VALUES (?)', [r.nombre]);
      console.log(`🔑 Rol creado: ${r.nombre}`);
    }
  }
}
async function resolverRolId(rol) {
  const def = ROLES_SISTEMA.find(r => r.coincide(normRol(rol)));
  if (!def) return null;
  let filas = await q('SELECT id, nombre FROM roles');
  let fila = filas.find(f => def.coincide(normRol(f.nombre)));
  if (!fila) { await asegurarRoles(); filas = await q('SELECT id, nombre FROM roles'); fila = filas.find(f => def.coincide(normRol(f.nombre))); }
  return fila ? fila.id : null;
}

// Endpoint de Autenticación (Login)
app.get('/api/usuarios', (req, res) => {
  const query = `SELECT u.id, u.nombre, u.email, COALESCE(r.nombre, 'Sin rol') AS rol FROM usuarios u LEFT JOIN roles r ON u.rol_id = r.id ORDER BY u.nombre`;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Obtener solo usuarios con rol de Docente / Cuidador
app.get('/api/cuidadores', (req, res) => {
  const query = `
    SELECT u.id, u.nombre, u.email 
    FROM usuarios u 
    JOIN roles r ON u.rol_id = r.id 
    WHERE r.nombre LIKE '%Docente%' OR r.nombre LIKE '%Cuidador%'
  `;
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Endpoint para registrar un nuevo usuario
app.post('/api/usuarios', async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  if (!nombre || !email || !password || !rol) {
    return res.status(400).json({ success: false, message: 'Todos los campos son obligatorios.' });
  }

  // El rol se busca por nombre en la tabla roles (se crea si no existe)
  let rolId;
  try { rolId = await resolverRolId(rol); } catch (e) { return res.status(500).json({ success: false, message: 'Error al consultar roles: ' + e.message }); }
  if (!rolId) return res.status(400).json({ success: false, message: 'Rol no válido.' });

  if (String(password).length < 6) return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 6 caracteres.' });
  let hash;
  try { hash = await cifrar(password); } catch (e) { return res.status(500).json({ success: false, message: 'No se pudo cifrar la contraseña.' }); }
  const queryInsert = `INSERT INTO usuarios (nombre, email, password, rol_id) VALUES (?, ?, ?, ?)`;
  db.query(queryInsert, [nombre, String(email).trim().toLowerCase(), hash, rolId], (errInsert) => {
    if (errInsert) {
      if (errInsert.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ success: false, message: 'El correo electrónico ya está registrado.' });
      }
      return res.status(500).json({ success: false, message: 'Error al registrar el usuario: ' + errInsert.message });
    }
    res.json({ success: true, message: 'Usuario registrado exitosamente' });
  });
});

// Cambiar el rol de un usuario (desde el panel del administrador)
app.put('/api/usuarios/:id/rol', async (req, res) => {
  try {
    const rolId = await resolverRolId(req.body.rol);
    if (!rolId) return res.status(400).json({ success: false, message: 'Rol no válido.' });
    const u = (await q(`SELECT u.id, r.nombre AS rol FROM usuarios u LEFT JOIN roles r ON r.id = u.rol_id WHERE u.id = ?`, [req.params.id]))[0];
    if (!u) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
    const esAdmin = normRol(u.rol).includes('admin');
    const seraAdmin = normRol(req.body.rol).includes('admin');
    if (esAdmin && !seraAdmin) {
      const admins = await q(`SELECT u.id, r.nombre FROM usuarios u JOIN roles r ON r.id = u.rol_id`);
      if (admins.filter(a => normRol(a.nombre).includes('admin')).length <= 1) {
        return res.status(400).json({ success: false, message: 'Debe quedar al menos un Administrador en el sistema.' });
      }
    }
    await q('UPDATE usuarios SET rol_id = ? WHERE id = ?', [rolId, req.params.id]);
    res.json({ success: true, message: 'Rol actualizado' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al cambiar el rol: ' + e.message }); }
});

// ---------------------------------------------------------------------------
// Notificaciones: estado por usuario (leída / borrada)
// ---------------------------------------------------------------------------
app.get('/api/notificaciones/estado/:usuario_id', async (req, res) => {
  try {
    // Se descartan registros de más de 120 días para no acumular basura
    await q('DELETE FROM notificaciones_usuario WHERE fecha < (NOW() - INTERVAL 120 DAY)');
    const rows = await q('SELECT clave, estado FROM notificaciones_usuario WHERE usuario_id = ?', [req.user.id]);
    res.json(rows);
  } catch (e) { res.json([]); }
});

app.post('/api/notificaciones/estado', async (req, res) => {
  const usuario_id = req.user.id;   // cada quien solo cambia sus propias notificaciones
  const claves = (Array.isArray(req.body.claves) ? req.body.claves : [])
    .map(c => String(c).slice(0, 60)).filter(Boolean).slice(0, 500);
  const estado = req.body.estado;
  if (!usuario_id) return res.status(400).json({ success: false, message: 'Falta el usuario.' });
  try {
    if (estado === 'restaurar') {
      await q("DELETE FROM notificaciones_usuario WHERE usuario_id = ? AND estado = 'borrada'", [usuario_id]);
      return res.json({ success: true });
    }
    if (!['leida', 'borrada'].includes(estado)) return res.status(400).json({ success: false, message: 'Estado no válido.' });
    if (claves.length) {
      // "borrada" siempre gana sobre "leida"
      await q(`INSERT INTO notificaciones_usuario (usuario_id, clave, estado) VALUES ?
               ON DUPLICATE KEY UPDATE estado = IF(estado = 'borrada', 'borrada', VALUES(estado)), fecha = CURRENT_TIMESTAMP`,
        [claves.map(c => [usuario_id, c, estado])]);
    }
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al actualizar notificaciones: ' + e.message }); }
});

function calcularFechaBajaAgosto(fechaNacimiento) {
  const fn = new Date(fechaNacimiento);
  const anioBaja = fn.getFullYear() + 4;
  return `${anioBaja}-08-31`;
}

function generarCodigoUnico() {
  return 'AUT-' + Math.random().toString(36).substring(2, 7).toUpperCase() + '-' + Date.now().toString().slice(-4);
}

const uploadFields = upload.fields([
  { name: 'foto', maxCount: 1 },
  { name: 'menor_acta', maxCount: 1 },
  { name: 'menor_curp', maxCount: 1 },
  { name: 'tutor_foto', maxCount: 1 },
  { name: 'tutor_curp', maxCount: 1 },
  { name: 'tutor_acta', maxCount: 1 },
  { name: 'tutor_ine', maxCount: 1 },
  { name: 'auth1_foto', maxCount: 1 },
  { name: 'auth1_curp', maxCount: 1 },
  { name: 'auth1_acta', maxCount: 1 },
  { name: 'auth1_ine', maxCount: 1 },
  { name: 'auth2_foto', maxCount: 1 },
  { name: 'auth2_curp', maxCount: 1 },
  { name: 'auth2_acta', maxCount: 1 },
  { name: 'auth2_ine', maxCount: 1 },
  { name: 'auth3_foto', maxCount: 1 },
  { name: 'auth3_curp', maxCount: 1 },
  { name: 'auth3_acta', maxCount: 1 },
  { name: 'auth3_ine', maxCount: 1 },
  { name: 'receta_pdf', maxCount: 1 },
  { name: 'inc_receta_archivo', maxCount: 1 }
]);

app.post('/api/menores', uploadFields, (req, res) => {
  const { nombre, fecha_nacimiento, cuidador_id,
          auth1_nombre, auth1_parentesco, auth1_telefono,
          auth2_nombre, auth2_parentesco, auth2_telefono,
          auth3_nombre, auth3_parentesco, auth3_telefono } = req.body;

  const files = req.files || {};
  const getFile = (name) => files[name] ? `/uploads/${files[name][0].filename}` : '/uploads/default.jpg';

  const foto_url = getFile('foto');
  const menor_acta = getFile('menor_acta');
  const menor_curp = getFile('menor_curp');

  // El tutor principal es la Persona Autorizada 1 (autorizados.es_tutor = 1); sus datos no se copian a menores (3FN)

  const fn = new Date(fecha_nacimiento);
  const hoy = new Date();
  const unMesAtras = new Date();
  unMesAtras.setMonth(hoy.getMonth() - 1);
  const cuatroAniosAtras = new Date();
  const fourYearsAgoCheck = cuatroAniosAtras.setFullYear(hoy.getFullYear() - 4);

  if (fn > unMesAtras || fn < new Date(fourYearsAgoCheck)) {
    return res.status(400).json({ success: false, message: 'La fecha de nacimiento no cumple con el rango permitido (1 mes a 4 años).' });
  }

  const fechaBaja = calcularFechaBajaAgosto(fecha_nacimiento);

  const queryMenor = `
    INSERT INTO menores (nombre, fecha_nacimiento, foto_url, acta_url, curp_url, fecha_baja_agosto, cuidador_id, fecha_inscripcion, sexo, estado_inscripcion)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Inscrito')
  `;

  db.query(queryMenor, [
    nombre, fecha_nacimiento, foto_url, menor_acta, menor_curp, fechaBaja, cuidador_id || null,
    /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.fecha_inscripcion || '')) ? req.body.fecha_inscripcion : hoyLocal(),
    SEXOS.includes(req.body.sexo) ? req.body.sexo : null
  ], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: 'Error al registrar menor: ' + err.message });
    
    const menorId = result.insertId;

    const autorizadosData = [
      {
        nombre: auth1_nombre, parentesco: auth1_parentesco, telefono: auth1_telefono,
        foto: getFile('auth1_foto'), curp: getFile('auth1_curp'), acta: getFile('auth1_acta'), ine: getFile('auth1_ine'),
        codigo: generarCodigoUnico()
      },
      {
        nombre: auth2_nombre, parentesco: auth2_parentesco, telefono: auth2_telefono,
        foto: getFile('auth2_foto'), curp: getFile('auth2_curp'), acta: getFile('auth2_acta'), ine: getFile('auth2_ine'),
        codigo: generarCodigoUnico()
      },
      {
        nombre: auth3_nombre, parentesco: auth3_parentesco, telefono: auth3_telefono,
        foto: getFile('auth3_foto'), curp: getFile('auth3_curp'), acta: getFile('auth3_acta'), ine: getFile('auth3_ine'),
        codigo: generarCodigoUnico()
      }
    ];

    const queryAuth = `INSERT INTO autorizados (menor_id, nombre, parentesco, telefono, foto_url, curp_url, acta_url, ine_url, codigo_id, es_tutor) VALUES ?`;
    const values = autorizadosData.map((a, i) => [menorId, a.nombre, a.parentesco, a.telefono, a.foto, a.curp, a.acta, a.ine, a.codigo, i === 0 ? 1 : 0]);

    db.query(queryAuth, [values], async (errAuth) => {
      if (errAuth) return res.status(500).json({ success: false, message: 'Error al registrar autorizados: ' + errAuth.message });
      try {
        await guardarKit(menorId, req.body.kit);
      } catch (e) {
        return res.status(500).json({ success: false, message: 'Expediente creado, pero no se pudo guardar el kit diario: ' + e.message, menor_id: menorId });
      }
      res.json({ success: true, message: 'Menor, cuidador, personas autorizadas y kit diario registrados correctamente', fecha_baja_agosto: fechaBaja, menor_id: menorId });
    });
  });
});

// Estado de inscripción: egreso, reingreso o corrección de la fecha de inscripción
const MOTIVOS_EGRESO = ['Pasó a preescolar', 'Baja voluntaria', 'Cambio de domicilio', 'Falta de pago', 'Otro'];
const esFecha = f => /^\d{4}-\d{2}-\d{2}$/.test(String(f || ''));
app.put('/api/menores/:id/estado', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { accion, fecha_egreso, motivo, nota, fecha_inscripcion } = req.body || {};
  const usuario = usuarioDe(req);
  try {
    const [m] = await q("SELECT id, nombre, DATE_FORMAT(fecha_inscripcion, '%Y-%m-%d') AS fecha_inscripcion, estado_inscripcion FROM menores WHERE id = ?", [id]);
    if (!m) return res.status(404).json({ success: false, message: 'Menor no encontrado.' });
    if (accion === 'egresar') {
      if (!esFecha(fecha_egreso)) return res.status(400).json({ success: false, message: 'Indica la fecha de egreso.' });
      if (!MOTIVOS_EGRESO.includes(motivo)) return res.status(400).json({ success: false, message: 'Elige el motivo del egreso.' });
      if (motivo === 'Otro' && !String(nota || '').trim()) return res.status(400).json({ success: false, message: 'Describe el motivo en la nota.' });
      const ins = m.fecha_inscripcion || null;
      if (ins && fecha_egreso < ins) return res.status(400).json({ success: false, message: 'La fecha de egreso no puede ser anterior a la inscripción.' });
      await q(`UPDATE menores SET estado_inscripcion = 'Egresado', fecha_egreso = ?, motivo_egreso = ?, nota_egreso = ?, egreso_por = ? WHERE id = ?`,
        [fecha_egreso, motivo, String(nota || '').slice(0, 255) || null, usuario, id]);
      return res.json({ success: true, message: `${m.nombre} quedó como egresado` });
    }
    if (accion === 'reingresar') {
      const f = esFecha(fecha_inscripcion) ? fecha_inscripcion : hoyLocal();
      await q(`UPDATE menores SET estado_inscripcion = 'Inscrito', fecha_egreso = NULL, motivo_egreso = NULL, nota_egreso = NULL, egreso_por = NULL, fecha_inscripcion = ? WHERE id = ?`, [f, id]);
      return res.json({ success: true, message: `${m.nombre} fue reingresado` });
    }
    if (accion === 'fecha') {
      if (!esFecha(fecha_inscripcion)) return res.status(400).json({ success: false, message: 'Fecha de inscripción no válida.' });
      if (fecha_inscripcion > hoyLocal()) return res.status(400).json({ success: false, message: 'La fecha de inscripción no puede ser futura.' });
      await q('UPDATE menores SET fecha_inscripcion = ? WHERE id = ?', [fecha_inscripcion, id]);
      return res.json({ success: true, message: 'Fecha de inscripción actualizada' });
    }
    res.status(400).json({ success: false, message: 'Acción no válida.' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

// ---------- Pagos: un registro por menor y mes (AAAA-MM) cuando ya está pagado ----------
const MESES_TXT = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const esPeriodo = p => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(p || ''));
const periodoTxt = p => esPeriodo(p) ? `${MESES_TXT[+p.slice(5) - 1]} ${p.slice(0, 4)}` : p;
const usuarioDe = req => (req.user && req.user.nombre) || null;
/* Solo el Administrador asigna cuotas y prórrogas: se valida con el usuario que hace la petición */
async function esAdministrador(req) { return !!req.user && req.user.perfil === 'admin'; }
const soloAdmin = res => res.status(403).json({ success: false, message: 'Solo el Administrador puede asignar cuotas y prórrogas.' });
const montoValido = v => { const n = Number(String(v ?? '').replace(/[$,\s]/g, '')); return Number.isFinite(n) && n > 0 && n < 1000000 ? Math.round(n * 100) / 100 : null; };
async function configPagos() {
  const rows = await q("SELECT clave, valor FROM configuracion WHERE clave IN ('cuota_mensual', 'dia_limite_pago')");
  const v = k => (rows.find(r => r.clave === k) || {}).valor;
  const dia = parseInt(v('dia_limite_pago'), 10);
  return { cuota_mensual: v('cuota_mensual') != null && v('cuota_mensual') !== '' ? Number(v('cuota_mensual')) : null, dia_limite: dia >= 1 && dia <= 28 ? dia : 10 };
}
app.get('/api/pagos', async (req, res) => {
  const { periodo } = req.query;
  if (!esPeriodo(periodo)) return res.status(400).json({ success: false, message: 'Periodo no válido (AAAA-MM).' });
  try {
    const [pagos, abonos, prorrogas, cuotas, config] = await Promise.all([
      q('SELECT id, menor_id, periodo, fecha_pago, registrado_por FROM pagos WHERE periodo = ?', [periodo]),
      q('SELECT id, menor_id, periodo, monto, nota, registrado_por, fecha_hora FROM abonos WHERE periodo = ? ORDER BY fecha_hora', [periodo]),
      q("SELECT menor_id, periodo, DATE_FORMAT(fecha_limite, '%Y-%m-%d') AS fecha_limite, motivo, registrado_por, fecha_hora FROM prorrogas WHERE periodo = ?", [periodo]),
      q('SELECT menor_id, monto, nota, actualizado_por FROM cuotas_menor'),
      configPagos(),
    ]);
    const num = r => ({ ...r, monto: Number(r.monto) });
    res.json({ success: true, periodo, config, pagos, abonos: abonos.map(num), prorrogas, cuotas: cuotas.map(num) });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Cuota general y día límite de pago (Administrador)
app.put('/api/pagos/config', async (req, res) => {
  if (!(await esAdministrador(req))) return soloAdmin(res);
  const cuota = req.body.cuota_mensual === '' || req.body.cuota_mensual == null ? null : montoValido(req.body.cuota_mensual);
  if (req.body.cuota_mensual !== '' && req.body.cuota_mensual != null && cuota == null) return res.status(400).json({ success: false, message: 'La cuota debe ser un monto mayor a 0.' });
  const dia = parseInt(req.body.dia_limite, 10);
  if (!(dia >= 1 && dia <= 28)) return res.status(400).json({ success: false, message: 'El día límite debe estar entre 1 y 28.' });
  try {
    const u = usuarioDe(req);
    await q(`INSERT INTO configuracion (clave, valor, actualizado_por) VALUES ('cuota_mensual', ?, ?), ('dia_limite_pago', ?, ?)
             ON DUPLICATE KEY UPDATE valor = VALUES(valor), actualizado_por = VALUES(actualizado_por)`, [cuota == null ? null : String(cuota), u, String(dia), u]);
    res.json({ success: true, message: 'Cuota y día límite guardados', config: await configPagos() });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Cuota especial de un menor (vacía = usa la general)
app.put('/api/pagos/cuota/:menor_id', async (req, res) => {
  if (!(await esAdministrador(req))) return soloAdmin(res);
  const id = parseInt(req.params.menor_id, 10);
  try {
    if (req.body.monto === '' || req.body.monto == null) {
      await q('DELETE FROM cuotas_menor WHERE menor_id = ?', [id]);
      return res.json({ success: true, message: 'Ahora paga la cuota general' });
    }
    const monto = montoValido(req.body.monto);
    if (monto == null) return res.status(400).json({ success: false, message: 'Escribe un monto mayor a 0.' });
    await q(`INSERT INTO cuotas_menor (menor_id, monto, nota, actualizado_por) VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE monto = VALUES(monto), nota = VALUES(nota), actualizado_por = VALUES(actualizado_por)`, [id, monto, String(req.body.nota || '').slice(0, 150) || null, usuarioDe(req)]);
    res.json({ success: true, message: 'Cuota especial guardada' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Abonos (pagos parciales o completos)
app.post('/api/pagos/abono', async (req, res) => {
  const menor_id = parseInt(req.body.menor_id, 10), { periodo } = req.body, monto = montoValido(req.body.monto);
  if (!menor_id || !esPeriodo(periodo)) return res.status(400).json({ success: false, message: 'Faltan el menor o el mes.' });
  if (monto == null) return res.status(400).json({ success: false, message: 'Escribe un monto mayor a 0.' });
  try {
    const r = await q('INSERT INTO abonos (menor_id, periodo, monto, nota, registrado_por) VALUES (?, ?, ?, ?, ?)', [menor_id, periodo, monto, String(req.body.nota || '').slice(0, 150) || null, usuarioDe(req)]);
    res.json({ success: true, message: `Abono de ${pesos(monto)} registrado`, id: r.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
app.delete('/api/pagos/abono/:id', async (req, res) => {
  try { await q('DELETE FROM abonos WHERE id = ?', [parseInt(req.params.id, 10)]); res.json({ success: true, message: 'Abono eliminado' }); }
  catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Prórroga: nueva fecha límite para pagar un mes (Administrador)
app.put('/api/pagos/prorroga', async (req, res) => {
  if (!(await esAdministrador(req))) return soloAdmin(res);
  const menor_id = parseInt(req.body.menor_id, 10), { periodo, fecha_limite } = req.body;
  if (!menor_id || !esPeriodo(periodo) || !/^\d{4}-\d{2}-\d{2}$/.test(String(fecha_limite || ''))) return res.status(400).json({ success: false, message: 'Indica el menor, el mes y la nueva fecha límite.' });
  try {
    await q(`INSERT INTO prorrogas (menor_id, periodo, fecha_limite, motivo, registrado_por) VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE fecha_limite = VALUES(fecha_limite), motivo = VALUES(motivo), registrado_por = VALUES(registrado_por), fecha_hora = CURRENT_TIMESTAMP`,
      [menor_id, periodo, fecha_limite, String(req.body.motivo || '').slice(0, 150) || null, usuarioDe(req)]);
    res.json({ success: true, message: 'Prórroga registrada' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
app.delete('/api/pagos/prorroga/:menor_id/:periodo', async (req, res) => {
  if (!(await esAdministrador(req))) return soloAdmin(res);
  try { await q('DELETE FROM prorrogas WHERE menor_id = ? AND periodo = ?', [parseInt(req.params.menor_id, 10), req.params.periodo]); res.json({ success: true, message: 'Prórroga quitada' }); }
  catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
app.post('/api/pagos', async (req, res) => {
  const menor_id = parseInt(req.body.menor_id, 10), { periodo } = req.body;
  const pagado = req.body.pagado === true || req.body.pagado === 'true' || req.body.pagado === 1;
  if (!menor_id || !esPeriodo(periodo)) return res.status(400).json({ success: false, message: 'Faltan el menor o el mes.' });
  const usuario = usuarioDe(req);
  try {
    if (pagado) {
      await q(`INSERT INTO pagos (menor_id, periodo, registrado_por) VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE fecha_pago = CURRENT_TIMESTAMP, registrado_por = VALUES(registrado_por)`, [menor_id, periodo, usuario]);
      const [row] = await q('SELECT id, menor_id, periodo, fecha_pago, registrado_por FROM pagos WHERE menor_id = ? AND periodo = ?', [menor_id, periodo]);
      return res.json({ success: true, message: `Pago de ${periodoTxt(periodo)} registrado`, pago: row });
    }
    await q('DELETE FROM pagos WHERE menor_id = ? AND periodo = ?', [menor_id, periodo]);
    res.json({ success: true, message: `Pago de ${periodoTxt(periodo)} marcado como pendiente` });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

// ---------- Historial del menor: todo lo registrado en cada módulo, en orden cronológico ----------
// Cada evento: { fecha, cat, titulo, detalle, por }. cat = recepcion | kit | comedores | lactarios | hidratacion | crecimiento | salud | pagos | expediente
const ACT_HISTORIAL_TIPOS = ['alta', 'kit_diario', 'cuidador', 'egreso', 'reingreso', 'inscripcion', 'perfil', 'zona', 'cuota', 'plan'];
const ACT_HISTORIAL_TEXTO = /^(Suspendió|Reactivó|Modificó|Actualizó los datos|Borró|Deshizo|Regresó a pendiente|Quitó el aviso|Quitó la prórroga|Eliminó un abono|Marcó como (atendid|descartad))/;
function catActividad(a) {
  if (['admision', 'estado', 'general'].includes(a.modulo)) return 'expediente';
  if (a.modulo === 'recepcion') return a.tipo === 'preescolar' ? 'expediente' : 'recepcion';
  if (a.modulo === 'comedores') return { lactario: 'lactarios', kit: 'kit', agua: 'hidratacion', crecimiento: 'crecimiento' }[a.tipo] || 'comedores';
  return a.modulo;
}
app.get('/api/historial/:menor_id', async (req, res) => {
  const id = parseInt(req.params.menor_id, 10);
  if (!id) return res.status(400).json({ success: false, message: 'Menor no válido.' });
  const ev = [], L = 'LIMIT 3000';
  const add = (fecha, cat, titulo, detalle, por) => { if (fecha) ev.push({ fecha, cat, titulo, detalle: detalle || '', por: por || '' }); };
  const leer = async (sql, fn) => { try { (await q(sql, [id])).forEach(fn); } catch (e) { console.error('Historial:', e.message); } };
  try {
    const [m] = await q(`SELECT id, nombre, DATE_FORMAT(fecha_inscripcion, '%Y-%m-%d') AS fecha_inscripcion, COALESCE(estado_inscripcion, 'Inscrito') AS estado_inscripcion,
                         DATE_FORMAT(fecha_egreso, '%Y-%m-%d') AS fecha_egreso, motivo_egreso, egreso_por FROM menores WHERE id = ?`, [id]);
    if (!m) return res.status(404).json({ success: false, message: 'Menor no encontrado.' });
    const tiposAct = new Set();
    await leer(`SELECT tipo, modulo, texto, usuario_nombre, fecha_hora FROM actividad WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, a => {
      tiposAct.add(a.tipo);
      if (ACT_HISTORIAL_TIPOS.includes(a.tipo) || ACT_HISTORIAL_TEXTO.test(a.texto)) add(a.fecha_hora, catActividad(a), a.texto.replace(` de ${m.nombre}`, '').replace(` a ${m.nombre}`, '').replace(m.nombre, 'el menor'), '', a.usuario_nombre);
    });
    // Expediente: inscripción y egreso (si no quedaron ya en la bitácora de actividad)
    if (m.fecha_inscripcion && !tiposAct.has('alta')) add(new Date(m.fecha_inscripcion + 'T09:00:00'), 'expediente', 'Inscripción a la guardería', '', '');
    if (m.estado_inscripcion === 'Egresado' && m.fecha_egreso && !tiposAct.has('egreso')) add(new Date(m.fecha_egreso + 'T18:00:00'), 'expediente', `Egreso: ${m.motivo_egreso || 'sin motivo'}`, '', m.egreso_por);
    await leer(`SELECT asunto, origen, creado_por, fecha_hora, notificado, medio, notificado_por, fecha_notificacion, visita_id FROM avisos_padres WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, a => {
      // Si el aviso salió de una visita, su texto completo ya va dentro del resumen de la visita
      if (!a.visita_id) add(a.fecha_hora, 'salud', `Aviso para los papás: ${a.asunto}`, a.notificado ? `Entregado ${medioTxt(a.medio)}` : 'Pendiente de entregar', a.creado_por);
      if (a.notificado && a.fecha_notificacion) add(a.fecha_notificacion, 'expediente', `Se avisó a los papás: ${a.asunto}`, a.medio ? `Entregado ${medioTxt(a.medio)}` : '', a.notificado_por);
    });
    await leer(`SELECT notificado_por, fecha_notificacion FROM avisos_preescolar WHERE menor_id = ?`, a =>
      add(a.fecha_notificacion, 'expediente', 'Se avisó al tutor del egreso a preescolar', '', a.notificado_por));
    // Recepción
    await leer(`SELECT b.fecha_hora, b.tipo_movimiento, b.tiene_marca, b.observacion_fisica, a.nombre, a.parentesco, kv.registrado_por
                FROM ingresos_bitacora b LEFT JOIN autorizados a ON a.id = b.autorizado_id LEFT JOIN kit_verificaciones kv ON kv.bitacora_id = b.id
                WHERE b.menor_id = ? ORDER BY b.fecha_hora DESC ${L}`, b => {
      const sal = b.tipo_movimiento === 'Salida';
      add(b.fecha_hora, 'recepcion', sal ? 'Salida' : 'Entrada', `${sal ? 'Lo recogió' : 'Lo entregó'} ${b.nombre || 'persona autorizada'}${b.parentesco ? ` (${b.parentesco.toLowerCase()})` : ''}${b.tiene_marca ? ` · Marca visible: ${b.observacion_fisica || ''}` : ''}`, b.registrado_por);
    });
    await leer(`SELECT fecha_hora, faltantes, registrado_por FROM kit_verificaciones WHERE menor_id = ? AND resultado = 'Incompleto' ORDER BY fecha_hora DESC ${L}`, k =>
      add(k.fecha_hora, 'recepcion', 'Ingreso negado por kit incompleto', k.faltantes ? `Faltó: ${k.faltantes}` : '', k.registrado_por));
    // Kit: lo que trajo (agrupado por entrega) y lo que se usó
    const entregas = new Map();
    await leer(`SELECT fecha_hora, articulo, cantidad, ml, tipo, bitacora_id, registrado_por FROM entregas_recepcion WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, e => {
      const k = e.bitacora_id || String(e.fecha_hora);
      if (!entregas.has(k)) entregas.set(k, { fecha: e.fecha_hora, por: e.registrado_por, items: [] });
      entregas.get(k).items.push(e.articulo === AGUA_ENTREGA ? `Agua para beber (${e.ml >= 1000 ? (e.ml / 1000).toString().replace('.', ',') + ' L' : e.ml + ' ml'})` : e.articulo === 'Biberones preparados' ? `${e.cantidad} biberón(es)${e.ml ? ' de ' + e.ml + ' ml' : ''}${e.tipo ? ' (' + e.tipo.toLowerCase() + ')' : ''}` : `${e.articulo} ×${e.cantidad}`);
    });
    entregas.forEach(e => add(e.fecha, 'kit', 'Trajo al ingresar', e.items.join(' · '), e.por));
    await leer(`SELECT articulo, cantidad, pendiente, folio, estado, comprobante, fecha_hora, fecha_reposicion, recibido_por FROM kit_reposiciones WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, r => {
      if (r.fecha_reposicion) add(r.fecha_reposicion, 'kit', `Repusieron: ${r.articulo.toLowerCase()} ${r.cantidad - r.pendiente} de ${r.cantidad}`, `Folio ${r.folio}${r.comprobante ? ' · trajeron el comprobante' : ' · sin comprobante'}${r.pendiente ? ` · faltan ${r.pendiente}` : ''}`, r.recibido_por);
    });
    try { (await devolucionesCon('menor_id = ?', [id])).forEach(d => add(d.fecha_hora, 'kit', 'Al salir se cerró el kit', d.resumen, d.registrado_por)); } catch (e) { console.error('Historial:', e.message); }
    await leer(`SELECT fecha_hora, articulo, cantidad, registrado_por FROM uso_kit WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, u =>
      add(u.fecha_hora, 'kit', `Se usó: ${u.cantidad > 1 ? u.cantidad + ' ' : ''}${u.articulo.toLowerCase()}`, '', u.registrado_por));
    // Comedor, lactario, hidratación y crecimiento
    await leer(`SELECT fecha_hora, tiempo, consumo, motivo, observaciones, registrado_por FROM consumo_alimentos WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, c => {
      if (!c.fecha_hora) return;
      add(c.fecha_hora, 'comedores', `${c.tiempo}: comió ${String(c.consumo).toLowerCase()}`, [c.motivo, c.observaciones].filter(Boolean).join(' · '), c.registrado_por);
      // Semáforo de Comedor: Todo (verde) · A medias (ámbar) · Nada (rojo)
      Object.assign(ev[ev.length - 1], { consumo: c.consumo, tiempo: c.tiempo });
    });
    await leer(`SELECT fecha_hora, tiempo, resumen, nota, registrado_por FROM v_raciones_extra WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, x => {
      if (!x.fecha_hora) return;
      add(x.fecha_hora, 'comedores', `${x.tiempo}: pidió más`, [x.resumen, x.nota].filter(Boolean).join(' · '), x.registrado_por);
      Object.assign(ev[ev.length - 1], { extra: true, tiempo: x.tiempo });
    });
    await leer(`SELECT fecha_hora, ml, tipo, modo, notas, registrado_por FROM tomas_lactario WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, t =>
      add(t.fecha_hora, 'lactarios', t.modo === 'Biberón completo' ? `Terminó un biberón (${t.ml} ml)` : `Tomó ${t.ml} ml de leche`, [t.tipo, t.notas].filter(Boolean).join(' · '), t.registrado_por));
    await leer(`SELECT fecha_hora, ml, tipo, registrado_por FROM hidratacion WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, h =>
      add(h.fecha_hora, 'hidratacion', h.tipo === 'terminada' ? 'Se terminó su agua' : h.ml ? `Tomó ${h.ml} ml de agua` : 'Tomó agua', '', h.registrado_por));
    await leer(`SELECT TIMESTAMP(fecha, TIME(creado)) AS f, peso_kg, talla_cm, registrado_por FROM mediciones WHERE menor_id = ? ORDER BY fecha DESC ${L}`, x =>
      add(x.f, 'crecimiento', 'Medición de peso y talla', [x.peso_kg != null ? `Peso ${+x.peso_kg} kg` : '', x.talla_cm != null ? `Talla ${+x.talla_cm} cm` : ''].filter(Boolean).join(' · '), x.registrado_por));
    // Salud
    await leer(`SELECT fecha_registro, medicamento, dosis_instrucciones, medico FROM recetas_medicas WHERE menor_id = ? ORDER BY fecha_registro DESC ${L}`, r =>
      add(r.fecha_registro, 'salud', `Receta registrada: ${r.medicamento}`, [r.dosis_instrucciones, r.medico ? 'Indicó ' + r.medico : ''].filter(Boolean).join(' · '), ''));
    await leer(`SELECT fecha_hora, medicamento, dosis, via, origen, resultado, motivo, administrado_por FROM administraciones_medicamento WHERE menor_id = ? AND visita_id IS NULL ORDER BY fecha_hora DESC ${L}`, a =>
      add(a.fecha_hora, 'salud', `Se le dio ${a.medicamento} (${a.dosis})`, [a.origen === 'Enfermería' ? 'En enfermería' : 'Por receta', a.via, a.resultado && a.resultado !== 'Completa' ? a.resultado : '', a.motivo].filter(Boolean).join(' · '), a.administrado_por));
    // Visitas a enfermería con su resumen completo (motivo, atención, medicamento, indicaciones, avisos y observaciones)
    const seguroH = async sql => { try { return await q(sql, [id]); } catch (_) { return []; } };
    const [medsVisita, derivVisita, avisosVisita] = await Promise.all([
      seguroH('SELECT visita_id, medicamento, dosis, via, resultado, autorizo_nombre, administrado_por FROM administraciones_medicamento WHERE menor_id = ? AND visita_id IS NOT NULL'),
      seguroH('SELECT visita_id, origen, motivo, detalle, creado_por FROM derivaciones_enfermeria WHERE menor_id = ? AND visita_id IS NOT NULL'),
      seguroH('SELECT visita_id, asunto, mensaje, notificado, medio, notificado_por FROM avisos_padres WHERE menor_id = ? AND visita_id IS NOT NULL'),
    ]);
    await leer(`SELECT * FROM visitas_enfermeria WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, v => {
      if (!v.fecha_hora) return;
      const meds = medsVisita.filter(a => a.visita_id === v.id), dv = derivVisita.filter(d => d.visita_id === v.id), av = avisosVisita.filter(a => a.visita_id === v.id);
      const secciones = [
        ...dv.map(d => ['Motivo de envío', `Desde ${String(d.origen || 'Comedor').toLowerCase()}: ${d.motivo}${d.detalle ? ' · “' + d.detalle + '”' : ''}${d.creado_por ? ' (envió ' + d.creado_por + ')' : ''}`]),
        ['Síntomas', v.sintomas], ['Temperatura', v.temperatura != null ? `${v.temperatura} °C` : ''], ['Acciones', v.acciones],
        ...meds.map(a => ['Medicamento', `${a.medicamento} · ${a.dosis}${a.via ? ' · ' + a.via : ''}${a.resultado && a.resultado !== 'Completa' ? ' · ' + a.resultado : ''}${a.autorizo_nombre ? ' · autorizó ' + a.autorizo_nombre : ''}`]),
        ['Destino', v.destino], ['Tutor notificado', v.tutor_notificado ? 'Sí' : 'No'],
        ['Indicación a Comedor', v.plan_comedor],
        ...av.map(a => ['Aviso a los papás', `${a.mensaje}${a.notificado ? ` — Entregado ${medioTxt(a.medio)}${a.notificado_por ? ' (' + a.notificado_por + ')' : ''}` : ' — Pendiente de entregar en Recepción'}`]),
        ['Observaciones', v.observaciones], ['Atendió', v.atendido_por],
      ].filter(([, val]) => val != null && String(val).trim() !== '');
      add(v.fecha_hora, 'salud', `Visita a enfermería${v.sintomas ? ': ' + v.sintomas : ''}`, secciones.filter(([k]) => k !== 'Atendió').map(([k, val]) => `${k}: ${val}`).join(' · '), v.atendido_por);
      Object.assign(ev[ev.length - 1], { visita: true, secciones });
    });
    await leer(`SELECT fecha_hora, categoria, descripcion, atendido_por FROM incidentes_diarios WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, i =>
      add(i.fecha_hora, 'salud', `Incidencia${i.categoria ? ': ' + i.categoria : ''}`, i.descripcion, i.atendido_por));
    await leer(`SELECT fecha_hora, origen, motivo, estado, creado_por FROM derivaciones_enfermeria WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, d =>
      add(d.fecha_hora, 'salud', `Enviado a enfermería desde ${String(d.origen || 'Comedor').toLowerCase()}`, `${d.motivo}${d.estado ? ' · ' + d.estado : ''}`, d.creado_por));
    // Pagos
    await leer(`SELECT fecha_pago, periodo, registrado_por FROM pagos WHERE menor_id = ? ORDER BY fecha_pago DESC ${L}`, p =>
      add(p.fecha_pago, 'pagos', `Pago de ${periodoTxt(p.periodo)}`, 'Marcado como pagado', p.registrado_por));
    await leer(`SELECT fecha_hora, periodo, monto, nota, registrado_por FROM abonos WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, a =>
      add(a.fecha_hora, 'pagos', `Abono de ${pesos(a.monto)} a ${periodoTxt(a.periodo)}`, a.nota, a.registrado_por));
    await leer(`SELECT fecha_hora, periodo, DATE_FORMAT(fecha_limite, '%d/%m/%Y') AS fl, motivo, registrado_por FROM prorrogas WHERE menor_id = ? ORDER BY fecha_hora DESC ${L}`, p =>
      add(p.fecha_hora, 'pagos', `Prórroga para pagar ${periodoTxt(p.periodo)}`, `Hasta el ${p.fl}${p.motivo ? ' · ' + p.motivo : ''}`, p.registrado_por));
    ev.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
    res.json({ success: true, menor: m, eventos: ev.filter(e => verCatHistorial(req.user.perfil, e.cat)) });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

// ---------- Cuidado del peso ----------
const SEXOS = ['Niño', 'Niña'];
app.put('/api/menores/:id/sexo', async (req, res) => {
  const sexo = SEXOS.includes(req.body.sexo) ? req.body.sexo : null;
  if (!sexo) return res.status(400).json({ success: false, message: 'Indica si es niño o niña.' });
  try { await q('UPDATE menores SET sexo = ? WHERE id = ?', [sexo, parseInt(req.params.id, 10)]); res.json({ success: true, message: 'Dato guardado' }); }
  catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Control de porciones (indicación del pediatra o decisión de Nutrición/Enfermería)
app.put('/api/menores/:id/porciones', async (req, res) => {
  const id = parseInt(req.params.id, 10), vigilar = req.body.vigilar === true || req.body.vigilar === 1 || req.body.vigilar === 'true' ? 1 : 0;
  const ind = String(req.body.indicacion || '').trim().slice(0, 255) || null;
  try {
    await q(`INSERT INTO perfil_medico (menor_id, vigilar_porciones, indicacion_porciones) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE vigilar_porciones = VALUES(vigilar_porciones), indicacion_porciones = VALUES(indicacion_porciones)`, [id, vigilar, ind]);
    if (!vigilar) { await q('UPDATE perfil_medico SET revision_peso = NULL WHERE menor_id = ?', [id]); await q('DELETE FROM plan_comedor_reglas WHERE menor_id = ?', [id]); }
    res.json({ success: true, message: vigilar ? 'Se cuidarán sus porciones' : 'Ya no se marcan sus porciones' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

// Plan de Enfermería para Comedor (revisión de peso): reglas para cuando pide más, indicación y fecha para volver a revisar
const REGLAS_PLAN = {
  sin_repetir: 'No repetir el platillo (solo agua, verdura o fruta)',
  solo_ligero: 'Si pide más, solo verdura o fruta',
  agua_primero: 'Ofrecer agua antes de repetir',
  sin_pan: 'Sin pan ni tortilla extra',
  sin_dulce: 'Sin postres, dulces ni jugos',
  porcion_normal: 'Porción normal: no reducir, solo vigilar',
};
app.put('/api/menores/:id/plan-comedor', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const reglas = (Array.isArray(req.body.reglas) ? req.body.reglas : []).filter(r => REGLAS_PLAN[r]);
  const ind = String(req.body.indicacion || '').trim().slice(0, 255) || null;
  const rev = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.revision_peso || '')) ? req.body.revision_peso : null;
  if (!reglas.length && !ind) return res.status(400).json({ success: false, message: 'Indica al menos una acción para Comedor.' });
  try {
    await q(`INSERT INTO perfil_medico (menor_id, vigilar_porciones, indicacion_porciones, revision_peso, plan_por, plan_fecha)
             VALUES (?, 1, ?, ?, ?, NOW())
             ON DUPLICATE KEY UPDATE vigilar_porciones = 1, indicacion_porciones = VALUES(indicacion_porciones),
               revision_peso = VALUES(revision_peso), plan_por = VALUES(plan_por), plan_fecha = NOW()`,
      [id, ind, rev, usuarioDe(req)]);
    await q('DELETE FROM plan_comedor_reglas WHERE menor_id = ?', [id]);
    if (reglas.length) await q('INSERT INTO plan_comedor_reglas (menor_id, regla) VALUES ?', [[...new Set(reglas)].map(r => [id, r])]);
    const visita = parseInt(req.body.visita_id, 10);
    if (visita) {
      const texto = [...reglas.map(r => REGLAS_PLAN[r]), ind, rev ? `Revisar de nuevo el ${rev.split('-').reverse().join('/')}` : ''].filter(Boolean).join(' · ').slice(0, 500);
      try { await q('UPDATE visitas_enfermeria SET plan_comedor = ? WHERE id = ? AND menor_id = ?', [texto, visita, id]); } catch (_) {}
    }
    res.json({ success: true, message: 'Plan enviado a Comedor' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
// Avisos para los papás
app.get('/api/avisos-padres', async (req, res) => {
  const id = parseInt(req.query.menor_id, 10);
  try {
    res.json(await q(`SELECT * FROM avisos_padres WHERE ${id ? 'menor_id = ?' : '1 = 1'}${req.query.pendientes ? ' AND notificado = 0' : ''} ORDER BY fecha_hora DESC LIMIT 100`, id ? [id] : []));
  } catch (e) { res.json([]); }
});
app.post('/api/avisos-padres', async (req, res) => {
  const b = req.body, id = parseInt(b.menor_id, 10), msg = String(b.mensaje || '').trim();
  if (!id || !msg) return res.status(400).json({ success: false, message: 'Escribe el mensaje para los papás.' });
  const notif = b.notificado === true || b.notificado === 1;
  try {
    const r = await q(`INSERT INTO avisos_padres (menor_id, origen, asunto, mensaje, creado_por, notificado, medio, notificado_por, fecha_notificacion, visita_id)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${notif ? 'NOW()' : 'NULL'}, ?)`,
      [id, txt(b.origen, 40) || 'Enfermería', txt(b.asunto, 120) || 'Aviso de la guardería', msg.slice(0, 2000), usuarioDe(req), notif ? 1 : 0, txt(b.medio, 40), notif ? usuarioDe(req) : null, parseInt(b.visita_id, 10) || null]);
    res.json({ success: true, id: r.insertId, message: notif ? 'Aviso registrado como entregado' : 'Aviso pendiente de entregar a los papás' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});
app.put('/api/avisos-padres/:id/entregado', async (req, res) => {
  try {
    await q('UPDATE avisos_padres SET notificado = 1, medio = ?, notificado_por = ?, fecha_notificacion = NOW() WHERE id = ?',
      [txt(req.body.medio, 40) || 'En persona', usuarioDe(req), parseInt(req.params.id, 10)]);
    res.json({ success: true, message: 'Aviso marcado como entregado' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

app.get('/api/menores', (req, res) => {
  const query = `
    SELECT 
      m.id, m.nombre, m.fecha_nacimiento, m.foto_url, m.acta_url, m.curp_url, 
      m.fecha_baja_agosto, m.autonomia_alimentaria, m.zona_comedor, m.zona_manual, m.cuidador_id,
      DATE_FORMAT(m.fecha_inscripcion, '%Y-%m-%d') AS fecha_inscripcion, COALESCE(m.estado_inscripcion, 'Inscrito') AS estado_inscripcion,
      DATE_FORMAT(m.fecha_egreso, '%Y-%m-%d') AS fecha_egreso, m.motivo_egreso, m.nota_egreso, m.egreso_por,
      u.nombre as cuidador_nombre,
      pm.restricciones_dieteticas, ${ALERGIAS_SQL('m.id')} AS alergias, pm.alerta_activa, m.sexo, COALESCE(pm.vigilar_porciones, 0) AS vigilar_porciones, pm.indicacion_porciones,
      (SELECT GROUP_CONCAT(pr.regla ORDER BY pr.regla) FROM plan_comedor_reglas pr WHERE pr.menor_id = m.id) AS porciones_reglas, DATE_FORMAT(pm.revision_peso, '%Y-%m-%d') AS revision_peso, pm.plan_por, pm.plan_fecha,
      (SELECT COUNT(*) FROM avisos_padres ap WHERE ap.menor_id = m.id AND ap.notificado = 0) AS avisos_pendientes,
      GROUP_CONCAT(CONCAT(a.nombre, '|', a.parentesco, '|', a.telefono, '|', a.foto_url, '|', a.curp_url, '|', a.acta_url, '|', a.ine_url, '|', a.codigo_id) SEPARATOR ';;;') as autorizados_str
    FROM menores m
    LEFT JOIN autorizados a ON m.id = a.menor_id
    LEFT JOIN usuarios u ON m.cuidador_id = u.id
    LEFT JOIN perfil_medico pm ON m.id = pm.menor_id
    GROUP BY m.id
  `;
  db.query(query, async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });

    let kits = [], avisos = [];
    try {
      [kits, avisos] = await Promise.all([
        q('SELECT menor_id, articulo, cantidad, obligatorio FROM menor_kit ORDER BY orden, id'),
        q('SELECT * FROM avisos_preescolar')
      ]);
    } catch (e) { console.error('Tablas auxiliares no disponibles:', e.message); }
    const extra = await cargarSaludExtra();

    const menoresFormateados = results.map(menor => {
      // Zona efectiva: la manual si se fijó, si no la que corresponde por edad
      const zonaAuto = zonaPorEdad(menor.fecha_nacimiento);
      const manual = !!menor.zona_manual && !!menor.zona_comedor;
      menor.zona_auto = zonaAuto;
      menor.zona_automatica = !manual;
      if (!manual) { menor.zona_comedor = zonaAuto; menor.autonomia_alimentaria = ZONA_TXT[zonaAuto]; }
      const aviso = avisos.find(a => a.menor_id === menor.id);
      const preescolar = calcularPreescolar(menor.fecha_nacimiento, aviso);

      // Texto heredado (compatibilidad con vistas anteriores)
      let alerta = 'Normal';
      if (['proximo', 'urgente', 'agosto'].includes(preescolar.nivel)) alerta = '⚠️ Alerta: Próximo a Preescolar';
      else if (preescolar.nivel === 'vencido') alerta = '❌ Plazo Vencido / Egreso';

      let autorizados = [];
      if (menor.autorizados_str) {
        autorizados = menor.autorizados_str.split(';;;').map(item => {
          const [nombre, parentesco, telefono, foto_url, curp_url, acta_url, ine_url, codigo_id] = item.split('|');
          return { nombre, parentesco, telefono, foto_url, curp_url, acta_url, ine_url, codigo_id };
        });
      }
      delete menor.autorizados_str;

      const kit = kits.filter(k => k.menor_id === menor.id)
        .map(k => ({ articulo: k.articulo, cantidad: k.cantidad, obligatorio: !!k.obligatorio }));

      return { ...menor, alerta_estado: alerta, preescolar, autorizados, kit,
        salud: extra.perfil(menor.id), condiciones: extra.condiciones(menor.id), alergias_lista: extra.alergias(menor.id) };
    });

    res.json(menoresFormateados);
  });
});

// Cambiar el cuidador (docente) asignado a un menor
app.put('/api/menores/:id/cuidador', async (req, res) => {
  const cuidador = req.body.cuidador_id === null || req.body.cuidador_id === '' ? null : parseInt(req.body.cuidador_id, 10);
  try {
    if (cuidador) {
      const u = (await q('SELECT id FROM usuarios WHERE id = ?', [cuidador]))[0];
      if (!u) return res.status(400).json({ success: false, message: 'El cuidador no existe.' });
    }
    const r = await q('UPDATE menores SET cuidador_id = ? WHERE id = ?', [cuidador, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ success: false, message: 'Menor no encontrado.' });
    res.json({ success: true, message: cuidador ? 'Cuidador asignado' : 'Cuidador retirado' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al cambiar el cuidador: ' + e.message }); }
});

// Kit diario de un menor
app.get('/api/menores/:id/kit', async (req, res) => {
  try {
    const rows = await q('SELECT articulo, cantidad, obligatorio FROM menor_kit WHERE menor_id = ? ORDER BY orden, id', [req.params.id]);
    res.json(rows.map(r => ({ ...r, obligatorio: !!r.obligatorio })));
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.put('/api/menores/:id/kit', async (req, res) => {
  try {
    const items = await guardarKit(req.params.id, req.body.kit);
    res.json({ success: true, message: 'Kit diario actualizado', kit: items });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al guardar el kit: ' + e.message }); }
});

// Avisos de preescolar: marcar / desmarcar que el tutor ya fue notificado
app.post('/api/alertas/preescolar/:menor_id', async (req, res) => {
  try {
    await q(`INSERT INTO avisos_preescolar (menor_id, notificado_por) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE notificado_por = VALUES(notificado_por), fecha_notificacion = CURRENT_TIMESTAMP`,
      [req.params.menor_id, String(req.body.usuario || '').slice(0, 100) || null]);
    res.json({ success: true, message: 'Aviso de preescolar registrado' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.delete('/api/alertas/preescolar/:menor_id', async (req, res) => {
  try {
    await q('DELETE FROM avisos_preescolar WHERE menor_id = ?', [req.params.menor_id]);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// --- ENDPOINTS RECEPCIÓN, SALUD Y COMEDORES ---
// Busca a la persona autorizada por su código e incluye datos del menor y su kit
// Zona efectiva y datos del biberón (para registrar en Recepción los biberones preparados)
async function datosLactario(menorId) {
  const out = { zona: null, lactario: null };
  try {
    const m = (await q('SELECT fecha_nacimiento, zona_comedor, zona_manual FROM menores WHERE id = ?', [menorId]))[0];
    if (m) out.zona = m.zona_manual && m.zona_comedor ? m.zona_comedor : zonaPorEdad(m.fecha_nacimiento);
    const c = (await q('SELECT ml_por_toma, tipo_leche, meta_biberones FROM lactario_config WHERE menor_id = ?', [menorId]))[0];
    if (c) out.lactario = { capacidad: c.ml_por_toma, tipo_leche: c.tipo_leche, meta: c.meta_biberones };
  } catch (_) {}
  return out;
}

// ---------- Kit por estancia: vale de la entrada a la salida; al salir se devuelve lo que sobró ----------
const EXTRAS_ENTREGA = ['Biberones preparados', 'Agua para beber'];
/* Última entrada del menor (opcionalmente antes de cierto momento) y su salida, si ya la tuvo */
async function estanciaDe(menorId, antesDe = null) {
  const movs = await q(`SELECT id, tipo_movimiento, fecha_hora FROM ingresos_bitacora WHERE menor_id = ?${antesDe ? ' AND fecha_hora <= ?' : ''} ORDER BY fecha_hora DESC, id DESC LIMIT 30`,
    antesDe ? [menorId, antesDe] : [menorId]);
  const i = movs.findIndex(x => x.tipo_movimiento === 'Ingreso');
  if (i < 0) return null;
  const salida = movs.slice(0, i).reverse().find(x => x.tipo_movimiento === 'Salida') || null;
  return { ingreso: movs[i], salida };
}
/* Entregado y usado de una estancia, por artículo (sin biberones ni agua, que se manejan aparte) */
async function balanceEstancia(menorId, est) {
  if (!est) return { entregas: [], uso: [], items: [] };
  const entregas = await q('SELECT * FROM entregas_recepcion WHERE bitacora_id = ? ORDER BY fecha_hora', [est.ingreso.id]);
  const uso = await q(`SELECT * FROM uso_kit WHERE menor_id = ? AND fecha_hora >= ?${est.salida ? ' AND fecha_hora <= ?' : ''} ORDER BY fecha_hora`,
    est.salida ? [menorId, est.ingreso.fecha_hora, est.salida.fecha_hora] : [menorId, est.ingreso.fecha_hora]);
  const mapa = new Map(), k = t => String(t || '').trim().toLowerCase();
  entregas.filter(e => !EXTRAS_ENTREGA.includes(e.articulo)).forEach(e => { const x = mapa.get(k(e.articulo)) || { articulo: e.articulo, entregado: 0, usado: 0 }; x.entregado += e.cantidad; mapa.set(k(e.articulo), x); });
  uso.forEach(u => { const x = mapa.get(k(u.articulo)) || { articulo: u.articulo, entregado: 0, usado: 0 }; x.usado += u.cantidad; mapa.set(k(u.articulo), x); });
  const items = [...mapa.values()].map(x => ({ ...x, devuelto: Math.max(0, x.entregado - x.usado), de_guarderia: Math.max(0, x.usado - x.entregado) }));
  return { entregas, uso, items };
}
/* Folio del comprobante: fecha de la salida + menor (el mismo que se imprime en el resumen) */
const folioReposicion = (fecha, menorId) => `R-${String(fecha).replace(/-/g, '')}-${menorId}`;
const reposicionesPendientes = async menorId => {
  try { return await q("SELECT id, articulo, cantidad, pendiente, folio, DATE_FORMAT(fecha_prestamo, '%Y-%m-%d') AS fecha_prestamo FROM kit_reposiciones WHERE menor_id = ? AND estado = 'Pendiente' ORDER BY fecha_prestamo, id", [menorId]); }
  catch (_) { return []; }
};
const resumenDevolucion = items => {
  const dev = items.filter(x => x.devuelto > 0).map(x => `${x.articulo.toLowerCase()} ${x.devuelto}`);
  const fin = items.filter(x => x.entregado > 0 && x.devuelto === 0).map(x => x.articulo.toLowerCase());
  return [dev.length ? 'Se devolvió: ' + dev.join(', ') : 'No sobró nada', fin.length ? 'Se terminó: ' + fin.join(', ') : ''].filter(Boolean).join(' · ');
};

const msgEgresado = a => `${a.menor_nombre} ya no está inscrito (egresó${a.fecha_egreso ? ' el ' + a.fecha_egreso.split('-').reverse().join('/') : ''}). Si regresa, el Administrador debe reingresarlo en Estado.`;
async function buscarAutorizado(codigo) {
  const rows = await q(`
    SELECT a.id, a.nombre, a.parentesco, a.foto_url, a.codigo_id,
           m.id AS menor_id, m.nombre AS menor_nombre, m.foto_url AS menor_foto, m.fecha_nacimiento,
           COALESCE(m.estado_inscripcion, 'Inscrito') AS estado_inscripcion, DATE_FORMAT(m.fecha_egreso, '%Y-%m-%d') AS fecha_egreso,
           pm.alerta_activa, ${ALERGIAS_SQL('m.id')} AS alergias, pm.restricciones_dieteticas
    FROM autorizados a
    JOIN menores m ON a.menor_id = m.id
    LEFT JOIN perfil_medico pm ON pm.menor_id = m.id
    WHERE a.codigo_id = ?`, [codigo]);
  if (!rows.length) return null;
  const r = rows[0];
  let kit = [];
  try {
    kit = (await q('SELECT articulo, cantidad, obligatorio FROM menor_kit WHERE menor_id = ? ORDER BY orden, id', [r.menor_id]))
      .map(k => ({ ...k, obligatorio: !!k.obligatorio }));
  } catch (_) {}
  return { ...r, kit };
}

const MSG_BLOQUEADO = '❌ ACCESO BLOQUEADO: El código ingresado no pertenece a ninguna de las 3 personas autorizadas registradas.';

// Paso 1 de recepción: identificar código (no registra movimiento)
app.post('/api/recepcion/identificar', async (req, res) => {
  const codigo = String(req.body.codigo_id || '').trim();
  if (!codigo) return res.status(400).json({ success: false, message: 'El código/ID es obligatorio.' });
  try {
    const a = await buscarAutorizado(codigo);
    if (!a) return res.status(403).json({ success: false, bloqueado: true, message: MSG_BLOQUEADO });
    if (a.estado_inscripcion === 'Egresado') return res.status(403).json({ success: false, egresado: true, message: msgEgresado(a) });
    const extra = await cargarSaludExtra(a.menor_id);
    let recetas_hoy = [];
    try {
      const hoy = hoyLocal();
      recetas_hoy = await q(`SELECT medicamento, dosis_instrucciones, horarios, segun_necesidad FROM recetas_medicas
                             WHERE menor_id = ? AND COALESCE(activa, 1) = 1
                               AND (fecha_inicio IS NULL OR fecha_inicio <= ?) AND (fecha_fin IS NULL OR fecha_fin >= ?)`, [a.menor_id, hoy, hoy]);
    } catch (_) {}
    res.json({
      success: true,
      menor: { id: a.menor_id, nombre: a.menor_nombre, foto_url: a.menor_foto, fecha_nacimiento: a.fecha_nacimiento,
               alerta_activa: !!a.alerta_activa, alergias: a.alergias, restricciones_dieteticas: a.restricciones_dieteticas,
               condiciones: extra.condiciones(a.menor_id), alergias_lista: extra.alergias(a.menor_id),
               tipo_sangre: extra.perfil(a.menor_id).tipo_sangre, recetas_hoy, ...(await datosLactario(a.menor_id)) },
      autorizado: { id: a.id, nombre: a.nombre, parentesco: a.parentesco, foto_url: a.foto_url, codigo_id: a.codigo_id },
      kit: a.kit,
      reposiciones: await reposicionesPendientes(a.menor_id)
    });
  } catch (e) { res.status(500).json({ success: false, message: 'Error en el servidor: ' + e.message }); }
});

// Compara el kit requerido con lo entregado. Devuelve faltantes obligatorios y opcionales.
function revisarKit(requerido, entregado) {
  const lista = Array.isArray(entregado) ? entregado : [];
  const norm = t => String(t || '').trim().toLowerCase();
  const faltantes = [], opcionales = [], detalle = [];
  requerido.forEach(r => {
    const e = lista.find(x => norm(x.articulo) === norm(r.articulo));
    const cant = e ? Math.max(0, parseInt(e.cantidad, 10) || 0) : 0;
    const ok = cant >= r.cantidad;
    detalle.push({ articulo: r.articulo, requerido: r.cantidad, entregado: cant, obligatorio: !!r.obligatorio });
    if (!ok) {
      const txt = cant > 0 ? `${r.articulo} (trae ${cant} de ${r.cantidad})` : `${r.articulo} (${r.cantidad})`;
      (r.obligatorio ? faltantes : opcionales).push(txt);
    }
  });
  return { faltantes, opcionales, detalle };
}

// Paso 2 de recepción: registrar ingreso/salida. En ingreso se valida el kit diario.
app.post('/api/recepcion/verificar', async (req, res) => {
  const { tipo_movimiento, tiene_marca, observacion_fisica, kit_entregado, registrado_por } = req.body;
  const codigo_id = String(req.body.codigo_id || '').trim();

  if (!codigo_id) return res.status(400).json({ success: false, message: 'El código/ID es obligatorio.' });

  try {
    const autorizado = await buscarAutorizado(codigo_id);
    if (!autorizado) return res.status(403).json({ success: false, bloqueado: true, message: MSG_BLOQUEADO });
    if (autorizado.estado_inscripcion === 'Egresado') return res.status(403).json({ success: false, egresado: true, message: msgEgresado(autorizado) });

    const esMarca = tiene_marca === true || tiene_marca === 'true';
    if (tipo_movimiento === 'Ingreso' && esMarca && (!observacion_fisica || observacion_fisica.trim() === '')) {
      return res.status(400).json({
        success: false,
        message: '⚠️ Campo obligatorio: Si el menor presenta algún golpe o marca, debe registrar la observación y la persona responsable.'
      });
    }

    // Validación del kit diario (solo en ingreso y si el menor tiene kit configurado)
    let revision = null;
    if (tipo_movimiento === 'Ingreso' && autorizado.kit.length) {
      revision = revisarKit(autorizado.kit, kit_entregado);
      if (revision.faltantes.length) {
        try {
          await q(`INSERT INTO kit_verificaciones (menor_id, autorizado_id, resultado, faltantes, detalle, registrado_por)
                   VALUES (?, ?, 'Incompleto', ?, ?, ?)`,
            [autorizado.menor_id, autorizado.id, revision.faltantes.join(', '), JSON.stringify(revision.detalle), registrado_por || null]);
        } catch (e) { console.error('No se pudo registrar el acceso negado:', e.message); }
        return res.status(403).json({
          success: false,
          kit_incompleto: true,
          faltantes: revision.faltantes,
          message: `❌ ACCESO NEGADO: El menor no cuenta con los artículos básicos obligatorios. Falta: ${revision.faltantes.join(', ')}.`
        });
      }
    }

    const marcaBool = esMarca ? 1 : 0;
    const obsFinal = esMarca ? observacion_fisica : 'Ninguna novedad física';
    const log = await q(`INSERT INTO ingresos_bitacora (menor_id, autorizado_id, codigo_id, tipo_movimiento, tiene_marca, observacion_fisica)
                         VALUES (?, ?, ?, ?, ?, ?)`,
      [autorizado.menor_id, autorizado.id, codigo_id, tipo_movimiento, marcaBool, obsFinal]);

    // Ingreso: se guarda lo que entregaron (cantidades reales del kit y biberones preparados)
    if (tipo_movimiento === 'Ingreso') {
      const fecha = fechaValida(req.body.fecha_local) || hoyLocal();
      const filas = [];
      (Array.isArray(kit_entregado) ? kit_entregado : []).forEach(k => {
        const c = Math.max(0, Math.min(99, parseInt(k.cantidad, 10) || 0));
        if (c && txt(k.articulo, 80)) filas.push([autorizado.menor_id, fecha, txt(k.articulo, 80), c, null, null, log.insertId, txt(registrado_por, 100)]);
      });
      (Array.isArray(req.body.entregas_extra) ? req.body.entregas_extra : []).forEach(k => {
        const c = Math.max(0, Math.min(20, parseInt(k.cantidad, 10) || 0));
        const ml = parseInt(k.ml, 10), esAgua = k.articulo === AGUA_ENTREGA;
        const mlOk = esAgua ? ml >= 50 && ml <= 3000 : ml >= 10 && ml <= 500;
        if (esAgua && !mlOk) return;
        if (c && txt(k.articulo, 80)) filas.push([autorizado.menor_id, fecha, txt(k.articulo, 80), c, mlOk ? ml : null, txt(k.tipo, 40), log.insertId, txt(registrado_por, 100)]);
      });
      if (filas.length) {
        try { await q('INSERT INTO entregas_recepcion (menor_id, fecha_local, articulo, cantidad, ml, tipo, bitacora_id, registrado_por) VALUES ?', [filas]); }
        catch (e) { console.error('No se pudo guardar lo entregado en Recepción:', e.message); }
      }
    }

    // Salida: se cierra el kit de la estancia. Lo que sobró se devuelve a los papás y el kit queda en cero hasta el próximo ingreso
    let devolucion = null;
    if (tipo_movimiento === 'Salida') {
      try {
        const est = await estanciaDe(autorizado.menor_id);
        if (est && est.salida && est.salida.id === log.insertId) {
          const bal = await balanceEstancia(autorizado.menor_id, est);
          if (bal.items.length) {
            devolucion = { items: bal.items, resumen: resumenDevolucion(bal.items) };
            // Lo que puso la guardería queda pendiente de reponer, con el folio del comprobante impreso
            const prestado = bal.items.filter(x => x.de_guarderia > 0);
            if (prestado.length) {
              const fechaS = fechaValida(req.body.fecha_local) || hoyLocal(), folio = folioReposicion(fechaS, autorizado.menor_id);
              await q('INSERT INTO kit_reposiciones (menor_id, articulo, cantidad, pendiente, folio, salida_id, fecha_prestamo) VALUES ?',
                [prestado.map(x => [autorizado.menor_id, x.articulo, x.de_guarderia, x.de_guarderia, folio, log.insertId, fechaS])]);
              devolucion.reposicion = { folio, items: prestado.map(x => ({ articulo: x.articulo, cantidad: x.de_guarderia })) };
              devolucion.resumen += ' · La guardería puso: ' + prestado.map(x => `${x.articulo.toLowerCase()} ${x.de_guarderia}`).join(', ') + ' (a reponer)';
            }
            const dv = await q('INSERT INTO kit_devoluciones (menor_id, ingreso_id, salida_id, fecha_local, registrado_por) VALUES (?, ?, ?, ?, ?)',
              [autorizado.menor_id, est.ingreso.id, log.insertId, fechaValida(req.body.fecha_local) || hoyLocal(), txt(registrado_por, 100)]);
            if (bal.items.length) await q('INSERT INTO kit_devoluciones_detalle (devolucion_id, articulo, entregado, usado) VALUES ?',
              [bal.items.map(x => [dv.insertId, String(x.articulo).slice(0, 80), x.entregado, x.usado])]);
          }
        }
      } catch (e) { console.error('No se pudo cerrar el kit en la salida:', e.message); }
    }

    // Ingreso: lo que traen para reponer lo que puso la guardería
    let repuesto = null;
    if (tipo_movimiento === 'Ingreso' && Array.isArray(req.body.reposiciones) && req.body.reposiciones.length) {
      try {
        const pend = await reposicionesPendientes(autorizado.menor_id);
        repuesto = [];
        for (const r of req.body.reposiciones) {
          const p = pend.find(x => x.id == r.id), c = Math.max(0, Math.min(99, parseInt(r.cantidad, 10) || 0));
          if (!p || !c) continue;
          const resta = Math.max(0, p.pendiente - c);
          await q(`UPDATE kit_reposiciones SET pendiente = ?, estado = ?, comprobante = GREATEST(comprobante, ?), fecha_reposicion = NOW(), recibido_por = ? WHERE id = ?`,
            [resta, resta ? 'Pendiente' : 'Repuesto', req.body.comprobante ? 1 : 0, txt(registrado_por, 100), p.id]);
          repuesto.push({ articulo: p.articulo, cantidad: Math.min(c, p.pendiente), resta });
        }
      } catch (e) { console.error('No se pudo registrar la reposición:', e.message); }
    }

    if (revision) {
      try {
        await q(`INSERT INTO kit_verificaciones (menor_id, autorizado_id, bitacora_id, resultado, faltantes, detalle, registrado_por)
                 VALUES (?, ?, ?, 'Completo', ?, ?, ?)`,
          [autorizado.menor_id, autorizado.id, log.insertId, revision.opcionales.join(', ') || null, JSON.stringify(revision.detalle), registrado_por || null]);
      } catch (e) { console.error('No se pudo registrar la verificación del kit:', e.message); }
    }

    res.json({
      success: true,
      bloqueado: false,
      message: `✅ ACCESO PERMITIDO (${String(tipo_movimiento).toUpperCase()})`,
      detalles: {
        menor_id: autorizado.menor_id,
        menor: autorizado.menor_nombre,
        menor_foto: autorizado.menor_foto,
        autorizado: autorizado.nombre,
        autorizado_foto: autorizado.foto_url,
        parentesco: autorizado.parentesco,
        codigo: autorizado.codigo_id,
        observacion: obsFinal,
        kit_opcionales_faltantes: revision ? revision.opcionales : [],
        devolucion, repuesto
      }
    });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Error al registrar bitácora de acceso: ' + e.message });
  }
});

// Accesos negados por kit incompleto (más recientes)
app.get('/api/recepcion/denegados', async (req, res) => {
  const desde = new Date(req.query.desde), hasta = new Date(req.query.hasta);
  const rango = !isNaN(desde) && !isNaN(hasta);
  try {
    const rows = await q(`
      SELECT k.id, k.menor_id, k.faltantes, k.fecha_hora, k.registrado_por,
             m.nombre AS menor_nombre, m.foto_url AS menor_foto,
             a.nombre AS autorizado_nombre, a.parentesco, a.foto_url AS auth_foto
      FROM kit_verificaciones k
      JOIN menores m ON m.id = k.menor_id
      LEFT JOIN autorizados a ON a.id = k.autorizado_id
      WHERE k.resultado = 'Incompleto' ${rango ? 'AND k.fecha_hora BETWEEN ? AND ?' : ''}
      ORDER BY k.fecha_hora DESC
      LIMIT ${rango ? 500 : 20}`, rango ? [desde, hasta] : []);
    res.json(rows);
  } catch (e) { res.json([]); }
});

// Historial de accesos. Con ?desde=&hasta= (límites del día en la hora local del navegador)
// devuelve TODOS los movimientos de ese rango; sin parámetros, los últimos 15.
app.get('/api/recepcion/historial', async (req, res) => {
  const desde = new Date(req.query.desde), hasta = new Date(req.query.hasta);
  const rango = !isNaN(desde) && !isNaN(hasta);
  try {
    const rows = await q(`
      SELECT b.id, b.menor_id, b.tipo_movimiento, b.tiene_marca, b.observacion_fisica, b.fecha_hora, b.codigo_id,
             m.nombre AS menor_nombre, m.foto_url AS menor_foto,
             a.nombre AS autorizado_nombre, a.parentesco, a.foto_url AS auth_foto
      FROM ingresos_bitacora b
      JOIN menores m ON b.menor_id = m.id
      LEFT JOIN autorizados a ON b.autorizado_id = a.id
      ${rango ? 'WHERE b.fecha_hora BETWEEN ? AND ?' : ''}
      ORDER BY b.fecha_hora DESC
      LIMIT ${rango ? 2000 : 15}`, rango ? [desde, hasta] : []);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Perfil médico completo. Acepta los campos clásicos (restricciones, alergias, alerta) y los ampliados.
const SEVERIDADES = ['Leve', 'Moderada', 'Grave'];
const TIPOS_SANGRE = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Desconocido'];
const TIPOS_ALERGIA = ['Alimento', 'Medicamento', 'Ambiental', 'Picadura', 'Otro'];
const txt = (v, max) => { const t = String(v ?? '').trim(); return t ? t.slice(0, max) : null; };
const num = (v, min, max) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) || n < min || n > max ? null : n; };

app.post('/api/salud/perfil', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  if (!menor_id) return res.status(400).json({ success: false, message: 'Falta el menor.' });

  const condiciones = Array.isArray(b.condiciones) ? b.condiciones
    .map(c => ({ nombre: txt(c.nombre, 120), severidad: SEVERIDADES.includes(c.severidad) ? c.severidad : 'Leve',
                 indicaciones: txt(c.indicaciones, 2000), plan_crisis: txt(c.plan_crisis, 2000) }))
    .filter(c => c.nombre).slice(0, 30) : null;
  let alergiasLista = Array.isArray(b.alergias_lista) ? b.alergias_lista
    .map(a => ({ alergeno: txt(a.alergeno, 100), tipo: TIPOS_ALERGIA.includes(a.tipo) ? a.tipo : 'Otro',
                 reaccion: txt(a.reaccion, 255), severidad: SEVERIDADES.includes(a.severidad) ? a.severidad : 'Moderada' }))
    .filter(a => a.alergeno).slice(0, 40) : null;

  // Si llega solo el texto de alergias (forma antigua), se guarda como filas en alergias_menor
  if (!alergiasLista && b.alergias !== undefined) alergiasLista = alergiasDeTexto(b.alergias);
  const grave = (condiciones || []).some(c => c.severidad === 'Grave') || (alergiasLista || []).some(a => a.severidad === 'Grave');
  const manual = esVerdadero(b.alerta_activa);
  const alerta = manual || grave ? 1 : 0;

  const cols = { restricciones_dieteticas: b.restricciones_dieteticas, alerta_activa: alerta };
  const ampliados = {
    tipo_sangre: v => TIPOS_SANGRE.includes(v) ? v : null,
    peso_kg: v => num(v, 0.5, 60),
    talla_cm: v => num(v, 30, 150),
    fecha_medicion: v => fechaValida(v),
    servicio_medico: v => txt(v, 30),
    num_afiliacion: v => txt(v, 40),
    unidad_medica: v => txt(v, 120),
    pediatra_nombre: v => txt(v, 120),
    pediatra_telefono: v => txt(v, 30),
    hospital_preferencia: v => txt(v, 150),
    vacunas_estado: v => ['Completa', 'Incompleta', 'Sin revisar'].includes(v) ? v : null,
    vacunas_revision: v => fechaValida(v),
    indicaciones_cuidado: v => txt(v, 4000),
  };
  let usaAmpliados = false;
  Object.entries(ampliados).forEach(([k, f]) => { if (b[k] !== undefined) { cols[k] = f(b[k]); usaAmpliados = true; } });
  if (usaAmpliados || condiciones || alergiasLista) { cols.actualizado_por = txt(b.usuario, 100); cols.actualizado_en = new Date(); }

  const keys = Object.keys(cols);
  try {
    await q(`INSERT INTO perfil_medico (menor_id, ${keys.join(', ')}) VALUES (?, ${keys.map(() => '?').join(', ')})
             ON DUPLICATE KEY UPDATE ${keys.map(k => `${k} = VALUES(${k})`).join(', ')}`,
      [menor_id, ...keys.map(k => cols[k])]);
    if ((cols.peso_kg != null || cols.talla_cm != null) && (b.peso_kg !== undefined || b.talla_cm !== undefined)) {
      try { await guardarMedicion({ menor_id, fecha: cols.fecha_medicion || hoyLocal(), peso_kg: cols.peso_kg ?? null, talla_cm: cols.talla_cm ?? null, registrado_por: cols.actualizado_por || null }); }
      catch (e) { console.error('No se pudo guardar la medición desde el perfil:', e.message); }
    }
    if (condiciones) {
      await q('DELETE FROM condiciones_medicas WHERE menor_id = ?', [menor_id]);
      if (condiciones.length) await q('INSERT INTO condiciones_medicas (menor_id, nombre, severidad, indicaciones, plan_crisis, orden) VALUES ?',
        [condiciones.map((c, i) => [menor_id, c.nombre, c.severidad, c.indicaciones, c.plan_crisis, i])]);
    }
    if (alergiasLista) {
      await q('DELETE FROM alergias_menor WHERE menor_id = ?', [menor_id]);
      if (alergiasLista.length) await q('INSERT INTO alergias_menor (menor_id, alergeno, tipo, reaccion, severidad, orden) VALUES ?',
        [alergiasLista.map((a, i) => [menor_id, a.alergeno, a.tipo, a.reaccion, a.severidad, i])]);
    }
    res.json({ success: true, message: 'Perfil médico actualizado correctamente', alerta_activa: alerta, alerta_automatica: grave && !manual });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Error al actualizar perfil médico: ' + e.message });
  }
});

// Cartilla de vacunación (archivo)
app.post('/api/salud/perfil/:menor_id/cartilla', upload.single('cartilla'), async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Adjunta la cartilla de vacunación.' });
  const url = `/uploads/${req.file.filename}`;
  try {
    await q(`INSERT INTO perfil_medico (menor_id, cartilla_url) VALUES (?, ?) ON DUPLICATE KEY UPDATE cartilla_url = VALUES(cartilla_url)`,
      [req.params.menor_id, url]);
    res.json({ success: true, message: 'Cartilla guardada', cartilla_url: url });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al guardar la cartilla: ' + e.message }); }
});

// ---------------------------------------------------------------------------
// Utilidades de salud
// ---------------------------------------------------------------------------
const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;
function limpiarHorarios(v) {
  const lista = (Array.isArray(v) ? v : String(v || '').split(','))
    .map(h => String(h).trim()).filter(h => RE_HORA.test(h));
  return [...new Set(lista)].sort().join(',');
}
const fechaValida = v => (RE_FECHA.test(String(v || '')) ? String(v) : null);
const esVerdadero = v => v === true || v === 1 || v === '1' || v === 'true' || v === 'on';
function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const ymdDe = v => {
  if (!v) return null;
  if (v instanceof Date) return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, '0')}-${String(v.getDate()).padStart(2, '0')}`;
  return String(v).slice(0, 10);
};

// Valida una dosis y devuelve la fila lista para insertar, o { error, status }
async function prepararAdministracion(b) {
  const menor_id = parseInt(b.menor_id, 10);
  const administrado_por = String(b.administrado_por || '').trim().slice(0, 100);
  const fecha_local = fechaValida(b.fecha_local) || hoyLocal();
  let medicamento = String(b.medicamento || '').trim().slice(0, 150);
  const dosis = String(b.dosis || '').trim().slice(0, 120);
  if (!menor_id) return { status: 400, error: 'Falta el menor.' };
  if (!administrado_por) return { status: 400, error: 'Indica quién administró el medicamento.' };
  if (!dosis) return { status: 400, error: 'Indica la dosis administrada.' };

  const fila = {
    menor_id, receta_id: null, visita_id: null, origen: 'Enfermería', medicamento, dosis,
    via: String(b.via || 'Oral').slice(0, 30),
    horario_programado: null,
    resultado: String(b.resultado || 'Completa').slice(0, 40),
    motivo: String(b.motivo || '').slice(0, 255) || null,
    administrado_por,
    autorizado_tutor: esVerdadero(b.autorizado_tutor) ? 1 : 0,
    autorizo_nombre: String(b.autorizo_nombre || '').trim().slice(0, 100) || null,
    observaciones: String(b.observaciones || '').slice(0, 2000) || null,
    fecha_local
  };

  if (b.receta_id) {
    const r = (await q('SELECT * FROM recetas_medicas WHERE id = ? AND menor_id = ?', [b.receta_id, menor_id]))[0];
    if (!r) return { status: 404, error: 'La receta no existe o no pertenece a este menor.' };
    if (r.activa === 0) return { status: 400, error: 'La receta está suspendida. Reactívala antes de registrar dosis.' };
    const fi = ymdDe(r.fecha_inicio), ff = ymdDe(r.fecha_fin);
    if (fi && fecha_local < fi) return { status: 400, error: `La receta inicia el ${fi}.` };
    if (ff && fecha_local > ff) return { status: 400, error: `La receta venció el ${ff}.` };
    fila.receta_id = r.id;
    fila.origen = 'Receta';
    fila.medicamento = medicamento || r.medicamento;
    if (b.horario_programado) {
      if (!RE_HORA.test(b.horario_programado)) return { status: 400, error: 'Horario programado inválido.' };
      fila.horario_programado = b.horario_programado;
      const previa = (await q(`SELECT administrado_por, fecha_hora FROM administraciones_medicamento
                                WHERE receta_id = ? AND fecha_local = ? AND horario_programado = ?`,
        [r.id, fecha_local, b.horario_programado]))[0];
      if (previa) return { status: 409, error: `La dosis de las ${b.horario_programado} ya fue registrada por ${previa.administrado_por}.` };
    }
  } else {
    if (!fila.medicamento) return { status: 400, error: 'Indica el medicamento.' };
    if (!fila.autorizado_tutor || !fila.autorizo_nombre) {
      return { status: 400, error: 'Para dar un medicamento sin receta se requiere la autorización del tutor (indica quién autorizó).' };
    }
  }
  return { fila };
}

async function insertarAdministracion(f) {
  const r = await q(`INSERT INTO administraciones_medicamento
    (menor_id, receta_id, visita_id, origen, medicamento, dosis, via, horario_programado, resultado, motivo,
     administrado_por, autorizado_tutor, autorizo_nombre, observaciones, fecha_local)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [f.menor_id, f.receta_id, f.visita_id, f.origen, f.medicamento, f.dosis, f.via, f.horario_programado, f.resultado,
     f.motivo, f.administrado_por, f.autorizado_tutor, f.autorizo_nombre, f.observaciones, f.fecha_local]);
  return r.insertId;
}

// Alta de receta con horarios de administración y vigencia
app.post('/api/salud/receta', upload.single('receta_pdf'), async (req, res) => {
  const { menor_id, medicamento, dosis_instrucciones } = req.body;
  if (!req.file) {
    return res.status(400).json({ success: false, message: '⚠️ Es obligatorio adjuntar el archivo digital de la receta médica.' });
  }
  if (!menor_id || !medicamento || !dosis_instrucciones) {
    return res.status(400).json({ success: false, message: 'Medicamento y dosis son obligatorios.' });
  }
  const prn = esVerdadero(req.body.segun_necesidad);
  const horarios = limpiarHorarios(req.body.horarios);
  if (!prn && !horarios) {
    return res.status(400).json({ success: false, message: 'Indica al menos un horario o marca la receta como "según necesidad".' });
  }
  const fi = fechaValida(req.body.fecha_inicio) || hoyLocal();
  const ff = fechaValida(req.body.fecha_fin);
  if (ff && ff < fi) return res.status(400).json({ success: false, message: 'La fecha de fin no puede ser anterior al inicio.' });

  try {
    await q(`INSERT INTO recetas_medicas (menor_id, medicamento, dosis_instrucciones, receta_pdf_url, horarios, segun_necesidad, fecha_inicio, fecha_fin, medico, activa)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [menor_id, medicamento, dosis_instrucciones, `/uploads/${req.file.filename}`, prn ? null : horarios, prn ? 1 : 0, fi, ff,
       String(req.body.medico || '').slice(0, 120) || null]);
    res.json({ success: true, message: 'Receta médica registrada y vinculada exitosamente' });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Error al guardar la receta médica: ' + e.message });
  }
});

// Editar horarios / vigencia / suspender o reactivar una receta
app.put('/api/salud/receta/:id', async (req, res) => {
  try {
    const r = (await q('SELECT * FROM recetas_medicas WHERE id = ?', [req.params.id]))[0];
    if (!r) return res.status(404).json({ success: false, message: 'Receta no encontrada.' });
    const b = req.body;
    const prn = b.segun_necesidad !== undefined ? esVerdadero(b.segun_necesidad) : !!r.segun_necesidad;
    const horarios = b.horarios !== undefined ? limpiarHorarios(b.horarios) : (r.horarios || '');
    const activa = b.activa !== undefined ? (esVerdadero(b.activa) ? 1 : 0) : (r.activa === 0 ? 0 : 1);
    const ff = b.fecha_fin !== undefined ? fechaValida(b.fecha_fin) : ymdDe(r.fecha_fin);
    if (activa && !prn && !horarios) return res.status(400).json({ success: false, message: 'Indica al menos un horario o marca "según necesidad".' });
    const fi = ymdDe(r.fecha_inicio);
    if (ff && fi && ff < fi) return res.status(400).json({ success: false, message: 'La fecha de fin no puede ser anterior al inicio.' });
    await q('UPDATE recetas_medicas SET horarios = ?, segun_necesidad = ?, activa = ?, fecha_fin = ? WHERE id = ?',
      [prn ? null : horarios, prn ? 1 : 0, activa, ff, r.id]);
    res.json({ success: true, message: activa ? 'Receta actualizada' : 'Receta suspendida' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al actualizar la receta: ' + e.message }); }
});

// Registrar una dosis administrada
app.post('/api/salud/administracion', async (req, res) => {
  try {
    const p = await prepararAdministracion(req.body);
    if (p.error) return res.status(p.status).json({ success: false, message: p.error });
    const id = await insertarAdministracion(p.fila);
    res.json({ success: true, message: 'Dosis registrada', id });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar la dosis: ' + e.message }); }
});

// Registrar visita a enfermería (con medicamento opcional)
app.post('/api/salud/enfermeria', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  const atendido_por = String(b.atendido_por || '').trim().slice(0, 100);
  const sintomas = String(b.sintomas || '').trim().slice(0, 255);
  if (!menor_id || !atendido_por) return res.status(400).json({ success: false, message: 'Faltan datos obligatorios (menor y quién atendió).' });
  if (!sintomas && !String(b.acciones || '').trim()) return res.status(400).json({ success: false, message: 'Indica los síntomas o el motivo de la visita.' });
  let temp = b.temperatura === '' || b.temperatura == null ? null : parseFloat(b.temperatura);
  if (temp !== null && (isNaN(temp) || temp < 34 || temp > 43)) return res.status(400).json({ success: false, message: 'La temperatura debe estar entre 34 y 43 °C.' });
  const fecha_local = fechaValida(b.fecha_local) || hoyLocal();

  try {
    // Validar el medicamento ANTES de guardar la visita
    let med = null;
    if (b.medicacion) {
      med = await prepararAdministracion({
        ...b.medicacion, menor_id, fecha_local,
        administrado_por: b.medicacion.administrado_por || atendido_por,
        motivo: b.medicacion.motivo || sintomas || 'Visita a enfermería'
      });
      if (med.error) return res.status(med.status).json({ success: false, message: med.error });
    }
    const v = await q(`INSERT INTO visitas_enfermeria (menor_id, sintomas, temperatura, acciones, destino, tutor_notificado, atendido_por, observaciones, fecha_local)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [menor_id, sintomas || null, temp, String(b.acciones || '').slice(0, 2000) || null, String(b.destino || 'Regresó a sala').slice(0, 60),
       esVerdadero(b.tutor_notificado) ? 1 : 0, atendido_por, String(b.observaciones || '').slice(0, 2000) || null, fecha_local]);
    const derivs = (Array.isArray(b.derivaciones) ? b.derivaciones : []).map(x => parseInt(x, 10)).filter(Boolean);
    if (derivs.length) {
      try {
        await q(`UPDATE derivaciones_enfermeria SET estado = 'Atendida', visita_id = ?, atendido_por = ?, fecha_atencion = CURRENT_TIMESTAMP
                 WHERE id IN (?) AND menor_id = ?`, [v.insertId, atendido_por, derivs, menor_id]);
      } catch (e) { console.error('No se pudieron cerrar derivaciones:', e.message); }
    }
    if (med) {
      med.fila.visita_id = v.insertId;
      med.fila.origen = med.fila.receta_id ? 'Receta' : 'Enfermería';
      await insertarAdministracion(med.fila);
    }
    res.json({ success: true, message: med ? 'Visita y medicamento registrados' : 'Visita a enfermería registrada', id: v.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar la visita: ' + e.message }); }
});

// Ronda del día: recetas vigentes de todos los menores + dosis y visitas de la fecha
app.get('/api/salud/hoy', async (req, res) => {
  const fecha = fechaValida(req.query.fecha) || hoyLocal();
  const out = { fecha, recetas: [], administraciones: [], visitas: [] };
  try {
    out.recetas = await q(`
      SELECT r.*, m.nombre AS menor_nombre, m.foto_url AS menor_foto, ${ALERGIAS_SQL('r.menor_id')} AS alergias
      FROM recetas_medicas r
      JOIN menores m ON m.id = r.menor_id
      LEFT JOIN perfil_medico pm ON pm.menor_id = r.menor_id
      WHERE COALESCE(r.activa, 1) = 1
        AND (r.fecha_inicio IS NULL OR r.fecha_inicio <= ?)
        AND (r.fecha_fin IS NULL OR r.fecha_fin >= ?)
      ORDER BY m.nombre`, [fecha, fecha]);
  } catch (e) { console.error('hoy/recetas', e.message); }
  try {
    out.administraciones = await q(`SELECT a.*, m.nombre AS menor_nombre FROM administraciones_medicamento a
                                    JOIN menores m ON m.id = a.menor_id WHERE a.fecha_local = ? ORDER BY a.fecha_hora`, [fecha]);
  } catch (e) { console.error('hoy/admin', e.message); }
  try {
    out.derivaciones = await q(`SELECT d.*, m.nombre AS menor_nombre, m.foto_url AS menor_foto FROM derivaciones_enfermeria d
                                JOIN menores m ON m.id = d.menor_id WHERE d.estado = 'Pendiente' ORDER BY d.fecha_hora`);
  } catch (e) { out.derivaciones = []; }
  try {
    out.visitas = await q(`SELECT v.*, m.nombre AS menor_nombre FROM visitas_enfermeria v
                           JOIN menores m ON m.id = v.menor_id WHERE v.fecha_local = ? ORDER BY v.fecha_hora`, [fecha]);
  } catch (e) { console.error('hoy/visitas', e.message); }
  res.json(out);
});

app.post('/api/salud/incidente', uploadFields, (req, res) => {
  const { menor_id, categoria, descripcion, atendido_por, inc_requiere_med, inc_medicamento, inc_dosis } = req.body;
  if (req.alumnos && !req.alumnos.has(+menor_id)) return res.status(403).json({ success: false, prohibido: true, message: 'Solo puedes registrar incidentes de tus alumnos.' });

  if (!menor_id || !descripcion || !atendido_por) {
    return res.status(400).json({ success: false, message: 'Todos los campos obligatorios deben llenarse.' });
  }

  let descFinal = descripcion;
  if (inc_requiere_med === 'si') {
    descFinal += ` | 💊 Medicamento requerido: ${inc_medicamento} (Dosis: ${inc_dosis})`;
    
    // Opcional: Si subió un archivo adjunto en el incidente, lo registramos como receta también
    if (req.files && req.files['inc_receta_archivo']) {
      const recetaUrl = `/uploads/${req.files['inc_receta_archivo'][0].filename}`;
      const queryReceta = `INSERT INTO recetas_medicas (menor_id, medicamento, dosis_instrucciones, receta_pdf_url) VALUES (?, ?, ?, ?)`;
      db.query(queryReceta, [menor_id, inc_medicamento, inc_dosis, recetaUrl]);
    }
  }

  const query = `INSERT INTO incidentes_diarios (menor_id, categoria, descripcion, atendido_por) VALUES (?, ?, ?, ?)`;
  db.query(query, [menor_id, categoria, descFinal, atendido_por], (err) => {
    if (err) return res.status(500).json({ success: false, message: 'Error al registrar el incidente: ' + err.message });
    res.json({ success: true, message: 'Incidente y control de medicamentos registrado exitosamente en la bitácora diaria' });
  });
});

app.get('/api/salud/resumen/:menor_id', async (req, res) => {
  const id = req.params.menor_id;
  const seguro = async (sql) => { try { return await q(sql, [id]); } catch (e) { console.error('resumen:', e.message); return []; } };
  try {
    const [perfil, recetas, incidentes, administraciones, visitas] = await Promise.all([
      seguro(`SELECT p.*, ${ALERGIAS_SQL('p.menor_id')} AS alergias FROM perfil_medico p WHERE p.menor_id = ?`),
      seguro('SELECT * FROM recetas_medicas WHERE menor_id = ? ORDER BY fecha_registro DESC'),
      seguro('SELECT * FROM incidentes_diarios WHERE menor_id = ? ORDER BY fecha_hora DESC'),
      seguro('SELECT * FROM administraciones_medicamento WHERE menor_id = ? ORDER BY fecha_hora DESC LIMIT 300'),
      seguro('SELECT * FROM visitas_enfermeria WHERE menor_id = ? ORDER BY fecha_hora DESC LIMIT 150')
    ]);
    const consumos = await seguro('SELECT * FROM consumo_alimentos WHERE menor_id = ? ORDER BY fecha_local DESC, fecha_hora DESC LIMIT 120');
    const derivaciones = await seguro('SELECT * FROM derivaciones_enfermeria WHERE menor_id = ? ORDER BY fecha_hora DESC LIMIT 60');
    const avisos_padres = await seguro('SELECT * FROM avisos_padres WHERE menor_id = ? ORDER BY fecha_hora DESC LIMIT 60');
    const tomas = await seguro('SELECT * FROM tomas_lactario WHERE menor_id = ? ORDER BY fecha_hora DESC LIMIT 200');
    const lactario = (await seguro('SELECT * FROM lactario_config WHERE menor_id = ?'))[0] || null;
    const extra = await cargarSaludExtra(parseInt(id, 10));
    res.json({
      perfil: perfil[0] || { restricciones_dieteticas: 'Sin restricciones', alergias: 'Ninguna', alerta_activa: 0 },
      condiciones: extra.condiciones(parseInt(id, 10)),
      alergias_lista: extra.alergias(parseInt(id, 10)),
      recetas, incidentes, administraciones, visitas, consumos, derivaciones, avisos_padres, tomas, lactario
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/comedor/actualizar', (req, res) => {
  const { menor_id, autonomia_alimentaria, zona_comedor } = req.body;
  const query = `UPDATE menores SET autonomia_alimentaria = ?, zona_comedor = ?, zona_manual = 1 WHERE id = ?`;
  db.query(query, [autonomia_alimentaria, zona_comedor, menor_id], (err) => {
    if (err) return res.status(500).json({ success: false, message: 'Error al actualizar comedor: ' + err.message });
    res.json({ success: true, message: 'Asignación de zona de comedor actualizada correctamente' });
  });
});

// ---------------------------------------------------------------------------
// Kit del día: lo entregado en Recepción y lo usado durante el día
// ---------------------------------------------------------------------------
app.get('/api/kit/dia', async (req, res) => {
  const fecha = fechaValida(req.query.fecha) || hoyLocal();
  const out = { fecha, entregas: [], uso: [] };
  try { out.entregas = await q('SELECT * FROM entregas_recepcion WHERE fecha_local = ? ORDER BY fecha_hora', [fecha]); } catch (_) {}
  try { out.uso = await q('SELECT * FROM uso_kit WHERE fecha_local = ? ORDER BY fecha_hora', [fecha]); } catch (_) {}
  // Entradas y salidas del día (límites del día del navegador) para saber qué kit está vigente
  const desde = new Date(req.query.desde), hasta = new Date(req.query.hasta);
  out.movimientos = [];
  if (!isNaN(desde) && !isNaN(hasta)) {
    try { out.movimientos = await q('SELECT id, menor_id, tipo_movimiento, fecha_hora FROM ingresos_bitacora WHERE fecha_hora BETWEEN ? AND ? ORDER BY fecha_hora, id', [desde, hasta]); } catch (_) {}
  }
  try { out.devoluciones = await devolucionesCon('fecha_local = ?', [fecha]); } catch (_) { out.devoluciones = []; }
  try { out.reposiciones = await q("SELECT id, menor_id, articulo, cantidad, pendiente, folio, DATE_FORMAT(fecha_prestamo, '%Y-%m-%d') AS fecha_prestamo FROM kit_reposiciones WHERE estado = 'Pendiente' ORDER BY fecha_prestamo"); } catch (_) { out.reposiciones = []; }
  res.json(out);
});
app.post('/api/kit/uso', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10), cantidad = Math.max(1, Math.min(20, parseInt(b.cantidad, 10) || 1));
  const articulo = txt(b.articulo, 80);
  if (!menor_id || !articulo) return res.status(400).json({ success: false, message: 'Faltan el menor o el artículo.' });
  try {
    const r = await q('INSERT INTO uso_kit (menor_id, fecha_local, articulo, cantidad, registrado_por) VALUES (?, ?, ?, ?, ?)',
      [menor_id, fechaValida(b.fecha_local) || hoyLocal(), articulo, cantidad, txt(b.registrado_por, 100)]);
    res.json({ success: true, id: r.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar el uso: ' + e.message }); }
});
app.delete('/api/kit/uso/:id', async (req, res) => {
  try { await q('DELETE FROM uso_kit WHERE id = ?', [req.params.id]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Resumen del día de un menor (para entregarlo a los papás a la salida)
app.get('/api/resumen-dia/:menor_id', async (req, res) => {
  const id = parseInt(req.params.menor_id, 10);
  const fecha = fechaValida(req.query.fecha) || hoyLocal();
  const desde = new Date(req.query.desde), hasta = new Date(req.query.hasta);
  const rango = !isNaN(desde) && !isNaN(hasta) ? [desde, hasta] : null;
  const seguro = async (sql, params) => { try { return await q(sql, params); } catch (e) { return []; } };
  const raciones_extra = await seguro('SELECT tiempo, resumen, nota, fecha_hora FROM v_raciones_extra WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [id, fecha]);
  // Kit de la estancia de ese día (última entrada dentro del día); sin rango, se usa lo del día como antes
  const estanciaResumen = async (mid, f, rg) => {
    try {
      const est = rg ? await estanciaDe(mid, rg[1]) : null;
      if (est && new Date(est.ingreso.fecha_hora) >= rg[0]) return await balanceEstancia(mid, est);
      if (rg) return { entregas: [], uso: [] };
    } catch (_) {}
    return { entregas: await seguro('SELECT * FROM entregas_recepcion WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [mid, f]),
             uso: await seguro('SELECT * FROM uso_kit WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [mid, f]) };
  };
  const avisos_padres = await seguro('SELECT * FROM avisos_padres WHERE menor_id = ? AND (notificado = 0 OR DATE(fecha_notificacion) = ?) ORDER BY fecha_hora', [id, fecha]);
  const [movimientos, entregas, uso, consumos, hidratacion, tomas, lactario, administraciones, visitas, incidentes, kit, negados] = await Promise.all([
    rango ? seguro(`SELECT b.tipo_movimiento, b.fecha_hora, b.tiene_marca, b.observacion_fisica, a.nombre AS autorizado_nombre, a.parentesco
                    FROM ingresos_bitacora b LEFT JOIN autorizados a ON a.id = b.autorizado_id
                    WHERE b.menor_id = ? AND b.fecha_hora BETWEEN ? AND ? ORDER BY b.fecha_hora`, [id, ...rango]) : [],
    estanciaResumen(id, fecha, rango).then(b => b.entregas),
    estanciaResumen(id, fecha, rango).then(b => b.uso),
    seguro('SELECT * FROM consumo_alimentos WHERE menor_id = ? AND fecha_local = ?', [id, fecha]),
    seguro('SELECT * FROM hidratacion WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [id, fecha]),
    seguro('SELECT * FROM tomas_lactario WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [id, fecha]),
    seguro('SELECT * FROM lactario_config WHERE menor_id = ?', [id]),
    seguro('SELECT * FROM administraciones_medicamento WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [id, fecha]),
    seguro('SELECT * FROM visitas_enfermeria WHERE menor_id = ? AND fecha_local = ? ORDER BY fecha_hora', [id, fecha]),
    rango ? seguro('SELECT * FROM incidentes_diarios WHERE menor_id = ? AND fecha_hora BETWEEN ? AND ? ORDER BY fecha_hora', [id, ...rango]) : [],
    seguro('SELECT articulo, cantidad, obligatorio FROM menor_kit WHERE menor_id = ? ORDER BY orden, id', [id]),
    rango ? seguro("SELECT faltantes, fecha_hora FROM kit_verificaciones WHERE menor_id = ? AND resultado = 'Incompleto' AND fecha_hora BETWEEN ? AND ?", [id, ...rango]) : [],
  ]);
  const reposiciones = await reposicionesPendientes(id);
  res.json({ fecha, movimientos, entregas, uso, consumos, raciones_extra, reposiciones, avisos_padres, hidratacion, tomas, lactario: lactario[0] || null,
             administraciones, visitas, incidentes, kit: kit.map(k => ({ ...k, obligatorio: !!k.obligatorio })), negados });
});

// Volver a la zona automática por edad
app.post('/api/comedor/zona-automatica/:menor_id', async (req, res) => {
  try {
    await q('UPDATE menores SET zona_manual = 0 WHERE id = ?', [req.params.menor_id]);
    res.json({ success: true, message: 'Zona asignada automáticamente por edad' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ---------------------------------------------------------------------------
// Comedor: consumo, menú y asistencia del día
// ---------------------------------------------------------------------------
const TIEMPOS_COMIDA = ['Desayuno', 'Colación matutina', 'Comida', 'Colación vespertina'];
const CONSUMOS = ['Todo', 'A medias', 'Nada'];

// Día completo: consumos, menú, presentes y derivaciones de la fecha
// desde/hasta = límites del día en la hora local del navegador (ISO), para saber quién está presente
app.get('/api/comedor/dia', async (req, res) => {
  const fecha = fechaValida(req.query.fecha) || hoyLocal();
  const out = { fecha, consumos: [], menu: [], presentes: null, derivaciones: [], tomas: [], hidratacion: [], lactario_config: [] };
  try { out.tomas = await q('SELECT * FROM tomas_lactario WHERE fecha_local = ? ORDER BY fecha_hora', [fecha]); } catch (_) {}
  try { out.hidratacion = await q('SELECT * FROM hidratacion WHERE fecha_local = ? ORDER BY fecha_hora', [fecha]); } catch (_) {}
  try { out.lactario_config = await q('SELECT * FROM lactario_config'); } catch (_) {}
  try { out.consumos = await q('SELECT * FROM consumo_alimentos WHERE fecha_local = ?', [fecha]); } catch (e) { console.error('comedor/consumos', e.message); }
  try { out.raciones_extra = await q('SELECT id, menor_id, tiempo, resumen, nota, registrado_por, fecha_hora FROM v_raciones_extra WHERE fecha_local = ? ORDER BY fecha_hora', [fecha]); } catch (_) { out.raciones_extra = []; }
  try { out.menu = await q('SELECT * FROM menu_dia WHERE fecha = ?', [fecha]); } catch (e) { console.error('comedor/menu', e.message); }
  try { out.derivaciones = await q('SELECT * FROM derivaciones_enfermeria WHERE fecha_local = ? AND origen = ?', [fecha, 'Comedor']); } catch (_) {}
  const desde = new Date(req.query.desde), hasta = new Date(req.query.hasta);
  if (!isNaN(desde) && !isNaN(hasta)) {
    try {
      // Presente = su último movimiento del día es un Ingreso
      const movs = await q(`SELECT menor_id, tipo_movimiento FROM ingresos_bitacora
                            WHERE fecha_hora BETWEEN ? AND ? ORDER BY fecha_hora`, [desde, hasta]);
      const ultimo = {};
      movs.forEach(m => { ultimo[m.menor_id] = m.tipo_movimiento; });
      out.presentes = Object.keys(ultimo).filter(id => ultimo[id] === 'Ingreso').map(Number);
      out.con_movimientos = movs.length > 0;
    } catch (e) { console.error('comedor/presentes', e.message); }
  }
  res.json(out);
});

// Registrar o cambiar el consumo (un registro por menor, día y tiempo). consumo vacío = borrar.
// Ración extra: el menor pidió más. items = [{ alimento, cantidad }]
const CANTIDADES_EXTRA = ['Poquito', '½ porción', '1 porción', 'Doble porción'];
function resumenExtra(items) {
  return items.map(i => `${i.alimento} (${i.cantidad})`).join(', ');
}
app.post('/api/comedor/racion-extra', async (req, res) => {
  const b = req.body, menor_id = parseInt(b.menor_id, 10);
  const tiempo = TIEMPOS_COMIDA.includes(b.tiempo) ? b.tiempo : null;
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 8)
    .map(i => ({ alimento: txt(i && i.alimento, 80), cantidad: CANTIDADES_EXTRA.includes(i && i.cantidad) ? i.cantidad : '½ porción' }))
    .filter(i => i.alimento);
  if (!menor_id || !tiempo) return res.status(400).json({ success: false, message: 'Faltan el menor o el tiempo de comida.' });
  if (!items.length) return res.status(400).json({ success: false, message: 'Indica qué se le dio.' });
  const fecha = fechaValida(b.fecha_local) || hoyLocal(), resumen = resumenExtra(items).slice(0, 255);
  try {
    const r = await q('INSERT INTO raciones_extra (menor_id, fecha_local, tiempo, nota, registrado_por) VALUES (?, ?, ?, ?, ?)',
      [menor_id, fecha, tiempo, txt(b.nota, 255), usuarioDe(req) || txt(b.registrado_por, 100)]);
    await q('INSERT INTO raciones_extra_detalle (racion_id, alimento, cantidad) VALUES ?', [items.map(i => [r.insertId, i.alimento, i.cantidad])]);
    res.json({ success: true, message: 'Ración extra registrada', id: r.insertId, resumen });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar: ' + e.message }); }
});
app.delete('/api/comedor/racion-extra/:id', async (req, res) => {
  try { await q('DELETE FROM raciones_extra WHERE id = ?', [parseInt(req.params.id, 10)]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

app.post('/api/comedor/consumo', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  const fecha = fechaValida(b.fecha_local) || hoyLocal();
  const tiempo = TIEMPOS_COMIDA.includes(b.tiempo) ? b.tiempo : null;
  if (!menor_id || !tiempo) return res.status(400).json({ success: false, message: 'Faltan el menor o el tiempo de comida.' });
  try {
    if (!b.consumo) {
      await q('DELETE FROM consumo_alimentos WHERE menor_id = ? AND fecha_local = ? AND tiempo = ?', [menor_id, fecha, tiempo]);
      return res.json({ success: true, message: 'Registro eliminado' });
    }
    if (!CONSUMOS.includes(b.consumo)) return res.status(400).json({ success: false, message: 'Consumo no válido.' });
    const ml = b.cantidad_ml === '' || b.cantidad_ml == null ? null : Math.max(0, Math.min(1000, parseInt(b.cantidad_ml, 10) || 0));
    await q(`INSERT INTO consumo_alimentos (menor_id, fecha_local, tiempo, consumo, cantidad_ml, motivo, observaciones, registrado_por)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE consumo = VALUES(consumo), cantidad_ml = VALUES(cantidad_ml), motivo = VALUES(motivo),
               observaciones = VALUES(observaciones), registrado_por = VALUES(registrado_por), fecha_hora = CURRENT_TIMESTAMP`,
      [menor_id, fecha, tiempo, b.consumo, ml, txt(b.motivo, 120), txt(b.observaciones, 1000), txt(b.registrado_por, 100)]);
    res.json({ success: true, message: 'Consumo registrado' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar el consumo: ' + e.message }); }
});

// Consumos de un rango de fechas (seguimiento semanal)
// Raciones extra de un rango de fechas (Seguimiento semanal)
app.get('/api/comedor/raciones-extra', async (req, res) => {
  const desde = fechaValida(req.query.desde), hasta = fechaValida(req.query.hasta);
  if (!desde || !hasta) return res.status(400).json({ success: false, message: 'Rango de fechas inválido.' });
  try { res.json(await q(`SELECT id, menor_id, DATE_FORMAT(fecha_local, '%Y-%m-%d') AS fecha_local, tiempo, resumen, nota, fecha_hora FROM v_raciones_extra WHERE fecha_local BETWEEN ? AND ? ORDER BY fecha_local, fecha_hora`, [desde, hasta])); }
  catch (e) { res.json([]); }
});
app.get('/api/comedor/consumos', async (req, res) => {
  const desde = fechaValida(req.query.desde), hasta = fechaValida(req.query.hasta);
  if (!desde || !hasta) return res.status(400).json({ success: false, message: 'Rango de fechas inválido.' });
  try {
    const filtro = req.query.menor_id ? ' AND menor_id = ?' : '';
    const params = req.query.menor_id ? [desde, hasta, req.query.menor_id] : [desde, hasta];
    res.json(await q(`SELECT * FROM consumo_alimentos WHERE fecha_local BETWEEN ? AND ?${filtro} ORDER BY fecha_local, tiempo`, params));
  } catch (e) { res.json([]); }
});

// Menú del día por tiempo de comida. Platillo vacío = borrar.
app.post('/api/comedor/menu', async (req, res) => {
  const b = req.body;
  const fecha = fechaValida(b.fecha);
  const tiempo = TIEMPOS_COMIDA.includes(b.tiempo) ? b.tiempo : null;
  if (!fecha || !tiempo) return res.status(400).json({ success: false, message: 'Faltan la fecha o el tiempo de comida.' });
  try {
    const platillo = txt(b.platillo, 200);
    if (!platillo) {
      await q('DELETE FROM menu_dia WHERE fecha = ? AND tiempo = ?', [fecha, tiempo]);
      return res.json({ success: true, message: 'Menú eliminado' });
    }
    const alergenos = (Array.isArray(b.alergenos) ? b.alergenos : String(b.alergenos || '').split(','))
      .map(a => String(a).trim()).filter(Boolean).join(',').slice(0, 255);
    await q(`INSERT INTO menu_dia (fecha, tiempo, platillo, descripcion, alergenos, actualizado_por) VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE platillo = VALUES(platillo), descripcion = VALUES(descripcion), alergenos = VALUES(alergenos), actualizado_por = VALUES(actualizado_por)`,
      [fecha, tiempo, platillo, txt(b.descripcion, 2000), alergenos || null, txt(b.usuario, 100)]);
    res.json({ success: true, message: 'Menú guardado' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al guardar el menú: ' + e.message }); }
});

// Menú de un rango de fechas (planeación semanal)
app.get('/api/comedor/menu', async (req, res) => {
  const desde = fechaValida(req.query.desde), hasta = fechaValida(req.query.hasta);
  if (!desde || !hasta) return res.status(400).json({ success: false, message: 'Rango de fechas inválido.' });
  try { res.json(await q('SELECT * FROM menu_dia WHERE fecha BETWEEN ? AND ? ORDER BY fecha, tiempo', [desde, hasta])); }
  catch (e) { res.json([]); }
});

// Copiar el menú de una semana (lunes a viernes) a otra
app.post('/api/comedor/menu/copiar', async (req, res) => {
  const origen = fechaValida(req.body.origen), destino = fechaValida(req.body.destino);
  if (!origen || !destino) return res.status(400).json({ success: false, message: 'Indica la semana de origen y la de destino.' });
  if (origen === destino) return res.status(400).json({ success: false, message: 'La semana de origen y destino es la misma.' });
  const sobrescribir = esVerdadero(req.body.sobrescribir);
  const mas = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); const f = new Date(y, m - 1, d + n); return ymdDe(f); };
  try {
    const filas = await q('SELECT * FROM menu_dia WHERE fecha BETWEEN ? AND ?', [origen, mas(origen, 4)]);
    if (!filas.length) return res.status(404).json({ success: false, message: 'La semana de origen no tiene menú registrado.' });
    const diff = Math.round((new Date(destino) - new Date(origen)) / 86400000);
    let copiados = 0;
    for (const f of filas) {
      const nueva = mas(ymdDe(f.fecha), diff);
      const r = await q(`INSERT ${sobrescribir ? '' : 'IGNORE '}INTO menu_dia (fecha, tiempo, platillo, descripcion, alergenos, actualizado_por)
                         VALUES (?, ?, ?, ?, ?, ?)${sobrescribir ? ' ON DUPLICATE KEY UPDATE platillo = VALUES(platillo), descripcion = VALUES(descripcion), alergenos = VALUES(alergenos), actualizado_por = VALUES(actualizado_por)' : ''}`,
        [nueva, f.tiempo, f.platillo, f.descripcion, f.alergenos, txt(req.body.usuario, 100)]);
      if (r.affectedRows) copiados++;
    }
    res.json({ success: true, message: copiados ? `Se copiaron ${copiados} platillo(s)` : 'No se copió nada: la semana destino ya tenía esos tiempos registrados', copiados });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al copiar el menú: ' + e.message }); }
});

// ---------------------------------------------------------------------------
// Lactario: tomas e indicaciones por bebé
// ---------------------------------------------------------------------------
const TIPOS_LECHE = ['Leche materna', 'Fórmula', 'Leche entera', 'Otra'];
app.post('/api/comedor/toma', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  const ml = parseInt(b.ml, 10);
  if (!menor_id) return res.status(400).json({ success: false, message: 'Falta el menor.' });
  const modo = b.modo === 'Biberón completo' ? 'Biberón completo' : 'Dosis';
  if (!ml || ml < 1 || ml > 500) return res.status(400).json({ success: false, message: 'La cantidad debe estar entre 1 y 500 ml.' });
  try {
    const r = await q(`INSERT INTO tomas_lactario (menor_id, fecha_local, tipo, ml, modo, notas, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [menor_id, fechaValida(b.fecha_local) || hoyLocal(), TIPOS_LECHE.includes(b.tipo) ? b.tipo : 'Fórmula', ml, modo, txt(b.notas, 255), txt(b.registrado_por, 100)]);
    res.json({ success: true, message: modo === 'Dosis' ? 'Dosis registrada' : 'Biberón registrado', id: r.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar la toma: ' + e.message }); }
});
app.delete('/api/comedor/toma/:id', async (req, res) => {
  try { await q('DELETE FROM tomas_lactario WHERE id = ?', [req.params.id]); res.json({ success: true, message: 'Toma eliminada' }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
});
app.put('/api/comedor/lactario/:menor_id', async (req, res) => {
  const b = req.body;
  const cada = num(b.cada_horas, 1, 8) || 3;
  // ml_por_toma = capacidad del biberón
  const ml = b.ml_por_toma === '' || b.ml_por_toma == null ? null : Math.max(30, Math.min(500, parseInt(b.ml_por_toma, 10) || 0)) || null;
  const meta = b.meta_biberones === '' || b.meta_biberones == null ? null : Math.max(1, Math.min(12, parseInt(b.meta_biberones, 10) || 0)) || null;
  try {
    await q(`INSERT INTO lactario_config (menor_id, cada_horas, ml_por_toma, tipo_leche, meta_biberones) VALUES (?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE ml_por_toma = VALUES(ml_por_toma), tipo_leche = VALUES(tipo_leche), meta_biberones = VALUES(meta_biberones)`,
      [req.params.menor_id, cada, ml, TIPOS_LECHE.includes(b.tipo_leche) ? b.tipo_leche : 'Fórmula', meta]);
    res.json({ success: true, message: 'Datos del biberón guardados' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al guardar: ' + e.message }); }
});

// ---------------------------------------------------------------------------
// Hidratación (uno o varios menores a la vez)
// ---------------------------------------------------------------------------
// Hidratación: el agua la deja el papá en Recepción; durante el día solo se registra "tomó agua" y, si aplica, "se terminó su agua"
app.post('/api/comedor/hidratacion', async (req, res) => {
  const b = req.body;
  const ids = (Array.isArray(b.menor_ids) ? b.menor_ids : [b.menor_id]).map(x => parseInt(x, 10)).filter(Boolean).slice(0, 300);
  if (!ids.length) return res.status(400).json({ success: false, message: 'Selecciona al menos un menor.' });
  const fecha = fechaValida(b.fecha_local) || hoyLocal();
  const accion = b.accion === 'terminada' ? 'terminada' : b.accion === 'toma' || b.ml == null || b.ml === '' ? 'toma' : 'ml';
  const ml = accion === 'ml' ? parseInt(b.ml, 10) : null;
  if (accion === 'ml' && (!ml || ml < 10 || ml > 1000)) return res.status(400).json({ success: false, message: 'La cantidad debe estar entre 10 y 1000 ml.' });
  try {
    let lista = ids;
    if (accion === 'terminada') {
      const ya = await q("SELECT menor_id FROM hidratacion WHERE fecha_local = ? AND tipo = 'terminada' AND menor_id IN (?)", [fecha, ids]);
      lista = ids.filter(id => !ya.some(r => r.menor_id === id));
      if (!lista.length) return res.json({ success: true, message: 'Ya estaba registrado que se terminó su agua' });
    }
    await q('INSERT INTO hidratacion (menor_id, fecha_local, ml, tipo, registrado_por) VALUES ?', [lista.map(id => [id, fecha, ml, accion, txt(b.registrado_por, 100)])]);
    const msg = accion === 'terminada' ? 'Registrado: se terminó su agua' : lista.length > 1 ? `Registrado: ${lista.length} menores tomaron agua` : 'Registrado: tomó agua';
    res.json({ success: true, message: msg });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al registrar: ' + e.message }); }
});
app.delete('/api/comedor/hidratacion/:id', async (req, res) => {
  try { await q('DELETE FROM hidratacion WHERE id = ?', [req.params.id]); res.json({ success: true }); }
  catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ---------------------------------------------------------------------------
// Crecimiento: historial de peso y talla
// ---------------------------------------------------------------------------
async function guardarMedicion({ menor_id, fecha, peso_kg, talla_cm, registrado_por }) {
  await q(`INSERT INTO mediciones (menor_id, fecha, peso_kg, talla_cm, registrado_por) VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE peso_kg = VALUES(peso_kg), talla_cm = VALUES(talla_cm), registrado_por = VALUES(registrado_por)`,
    [menor_id, fecha, peso_kg, talla_cm, registrado_por]);
  // El perfil médico muestra siempre la medición más reciente
  const ult = (await q('SELECT fecha, peso_kg, talla_cm FROM mediciones WHERE menor_id = ? ORDER BY fecha DESC LIMIT 1', [menor_id]))[0];
  if (ult) await q(`INSERT INTO perfil_medico (menor_id, peso_kg, talla_cm, fecha_medicion) VALUES (?, ?, ?, ?)
                    ON DUPLICATE KEY UPDATE peso_kg = VALUES(peso_kg), talla_cm = VALUES(talla_cm), fecha_medicion = VALUES(fecha_medicion)`,
    [menor_id, ult.peso_kg, ult.talla_cm, ult.fecha]);
}
app.get('/api/mediciones', async (req, res) => {
  try {
    const filtro = req.query.menor_id ? ' WHERE menor_id = ?' : '';
    res.json(await q(`SELECT * FROM mediciones${filtro} ORDER BY menor_id, fecha`, req.query.menor_id ? [req.query.menor_id] : []));
  } catch (e) { res.json([]); }
});
app.post('/api/mediciones', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  const fecha = fechaValida(b.fecha) || hoyLocal();
  const peso = b.peso_kg === '' || b.peso_kg == null ? null : num(b.peso_kg, 0.5, 60);
  const talla = b.talla_cm === '' || b.talla_cm == null ? null : num(b.talla_cm, 30, 150);
  if (!menor_id) return res.status(400).json({ success: false, message: 'Falta el menor.' });
  if (fecha > hoyLocal()) return res.status(400).json({ success: false, message: 'La fecha no puede ser futura.' });
  if ((b.peso_kg && peso === null) || (b.talla_cm && talla === null)) return res.status(400).json({ success: false, message: 'Peso (0.5–60 kg) o talla (30–150 cm) fuera de rango.' });
  if (peso === null && talla === null) return res.status(400).json({ success: false, message: 'Indica el peso o la talla.' });
  try { await guardarMedicion({ menor_id, fecha, peso_kg: peso, talla_cm: talla, registrado_por: txt(b.registrado_por, 100) }); res.json({ success: true, message: 'Medición registrada' }); }
  catch (e) { res.status(500).json({ success: false, message: 'Error al registrar la medición: ' + e.message }); }
});
app.delete('/api/mediciones/:id', async (req, res) => {
  try {
    const m = (await q('SELECT menor_id FROM mediciones WHERE id = ?', [req.params.id]))[0];
    if (!m) return res.status(404).json({ success: false, message: 'No encontrada.' });
    await q('DELETE FROM mediciones WHERE id = ?', [req.params.id]);
    const ult = (await q('SELECT fecha, peso_kg, talla_cm FROM mediciones WHERE menor_id = ? ORDER BY fecha DESC LIMIT 1', [m.menor_id]))[0];
    await q('UPDATE perfil_medico SET peso_kg = ?, talla_cm = ?, fecha_medicion = ? WHERE menor_id = ?',
      [ult ? ult.peso_kg : null, ult ? ult.talla_cm : null, ult ? ult.fecha : null, m.menor_id]);
    res.json({ success: true, message: 'Medición eliminada' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// ---------------------------------------------------------------------------
// Derivaciones a enfermería
// ---------------------------------------------------------------------------
app.post('/api/salud/derivacion', async (req, res) => {
  const b = req.body;
  const menor_id = parseInt(b.menor_id, 10);
  const motivo = txt(b.motivo, 255);
  if (!menor_id || !motivo) return res.status(400).json({ success: false, message: 'Faltan el menor o el motivo.' });
  try {
    const fecha = fechaValida(b.fecha_local) || hoyLocal();
    // Evita duplicar la misma derivación pendiente
    const dup = (await q(`SELECT id FROM derivaciones_enfermeria WHERE menor_id = ? AND fecha_local = ? AND motivo = ? AND estado = 'Pendiente'`,
      [menor_id, fecha, motivo]))[0];
    if (dup) return res.json({ success: true, message: 'Ya estaba enviado a enfermería', id: dup.id });
    const r = await q(`INSERT INTO derivaciones_enfermeria (menor_id, origen, motivo, detalle, fecha_local, creado_por) VALUES (?, ?, ?, ?, ?, ?)`,
      [menor_id, txt(b.origen, 30) || 'Comedor', motivo, txt(b.detalle, 2000), fecha, txt(b.creado_por, 100)]);
    res.json({ success: true, message: 'Enviado a enfermería', id: r.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al enviar a enfermería: ' + e.message }); }
});

app.get('/api/salud/derivaciones', async (req, res) => {
  try {
    const estado = ['Pendiente', 'Atendida', 'Descartada'].includes(req.query.estado) ? req.query.estado : 'Pendiente';
    res.json(await q(`SELECT d.*, m.nombre AS menor_nombre, m.foto_url AS menor_foto FROM derivaciones_enfermeria d
                      JOIN menores m ON m.id = d.menor_id WHERE d.estado = ? ORDER BY d.fecha_hora DESC LIMIT 100`, [estado]));
  } catch (e) { res.json([]); }
});

app.put('/api/salud/derivacion/:id', async (req, res) => {
  const estado = ['Atendida', 'Descartada', 'Pendiente'].includes(req.body.estado) ? req.body.estado : null;
  if (!estado) return res.status(400).json({ success: false, message: 'Estado no válido.' });
  try {
    await q(`UPDATE derivaciones_enfermeria SET estado = ?, atendido_por = ?, nota_cierre = ?, visita_id = COALESCE(?, visita_id),
             fecha_atencion = IF(? = 'Pendiente', NULL, CURRENT_TIMESTAMP) WHERE id = ?`,
      [estado, txt(req.body.atendido_por, 100), txt(req.body.nota, 255), req.body.visita_id || null, estado, req.params.id]);
    res.json({ success: true, message: estado === 'Descartada' ? 'Derivación descartada' : 'Derivación actualizada' });
  } catch (e) { res.status(500).json({ success: false, message: 'Error al actualizar la derivación: ' + e.message }); }
});

const servidor = app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});
// Apagado ordenado: Docker envía SIGTERM al reiniciar o detener el contenedor
function apagar(senal) {
  console.log(`🛑 ${senal} recibido: cerrando servidor...`);
  servidor.close(() => db.end(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => apagar('SIGTERM'));
process.on('SIGINT', () => apagar('SIGINT'));
