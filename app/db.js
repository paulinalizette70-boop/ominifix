'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const devices = [
  ['dron-campo', 'Dron agrícola multirrotor', 'drone', 'Agricultura', 'Equipo demostrativo de monitoreo agrícola; comportamiento de vuelo y energía.', 'DR'],
  ['dron-inspeccion', 'Dron de inspección', 'drone', 'Inspección', 'Equipo demostrativo de observación con cámara y navegación.', 'DI'],
  ['robot-almacen', 'Robot móvil de almacén', 'robot', 'Logística', 'Vehículo autónomo de muestra; desplazamiento, sensores y ruedas.', 'RM'],
  ['brazo-mesa', 'Brazo robótico de mesa', 'arm', 'Robótica', 'Manipulador demostrativo con articulaciones y actuadores.', 'BR']
];
const symptoms = [
  ['No responde al encender', 'Energía'],
  ['No parece cargar correctamente', 'Energía'],
  ['Indicadores luminosos parpadean', 'Energía'],
  ['El movimiento es irregular', 'Movimiento'],
  ['Presenta vibraciones inusuales', 'Movimiento'],
  ['Pierde la conexión con el control', 'Conectividad'],
  ['La ubicación GPS es inestable', 'Navegación'],
  ['Muestra una alerta de sensor', 'Sensores'],
  ['No consigue avanzar', 'Movimiento'],
  ['Se escucha ruido en las ruedas', 'Movimiento'],
  ['Marca un obstáculo sin haberlo', 'Sensores'],
  ['Pierde la referencia de posición', 'Navegación'],
  ['Muestra error en una articulación', 'Actuadores'],
  ['Se escucha ruido en un motor', 'Movimiento'],
  ['La imagen de cámara no aparece', 'Cámara']
];
const guides = [
  {title:'Revisión externa de alimentación', level:'Básica', intro:'Comprobaciones visuales sin abrir el equipo ni intervenir la batería.', steps:['Apaga el equipo y desconéctalo de fuentes de energía, si es seguro hacerlo.','Comprueba que el cargador sea compatible y que no haya daños externos visibles.','Revisa indicadores siguiendo el manual específico del fabricante.','Si no responde, registra las observaciones y consulta asistencia técnica.'], warnings:['No abras, perfores ni recargues una batería hinchada, caliente o dañada.','No manipules conectores internos ni circuitos energizados.']},
  {title:'Inspección visual de partes móviles', level:'Básica', intro:'Identifica daños externos sin activar motores ni desmontar componentes.', steps:['Apaga el dispositivo y verifica que no pueda arrancar accidentalmente.','Observa hélices, ruedas o engranajes desde fuera, buscando daños evidentes.','No fuerces piezas atascadas: documenta la anomalía.','Acude a un técnico si existen vibraciones, deformaciones o ruidos persistentes.'],warnings:['Nunca acerques manos a hélices o mecanismos en movimiento.','No pruebes motores con piezas dañadas.']},
  {title:'Comprobación de enlace y control', level:'Básica', intro:'Verifica ajustes y estado de enlace sin efectuar vuelos de prueba.',steps:['Mantén el dispositivo apagado o en estado seguro según su manual.','Comprueba el estado del control y sus indicadores de conexión.','Revisa si existen mensajes de actualización o enlace en la aplicación oficial.','Si la conexión falla, consulta el procedimiento oficial del modelo con un técnico.'],warnings:['No realices pruebas de vuelo cuando la comunicación sea intermitente.']},
  {title:'Verificación de alertas de sensores', level:'Intermedia', intro:'Recopila información sobre sensores sin calibraciones automáticas peligrosas.',steps:['Lee y registra el código de error mostrado por el fabricante.','Observa desde fuera si la superficie del sensor está claramente obstruida.','Consulta el manual del modelo para interpretar el indicador.','Solicita una revisión técnica si la alerta continúa.'],warnings:['No tapes ni desactives sensores de seguridad para continuar usando el equipo.']},
  {title:'Inspección del sistema de navegación', level:'Básica', intro:'Revisión orientativa de alertas de posicionamiento.',steps:['Consulta si el fabricante reporta ausencia de señal o calibración pendiente.','Verifica en la aplicación oficial el estado de navegación.','Registra el entorno en el que apareció el problema sin realizar vuelos ni movimientos.','Recurre al servicio técnico si el posicionamiento no es fiable.'],warnings:['No pongas en movimiento un robot o dron con navegación inestable.']},
  {title:'Registro de error de actuadores y cámara', level:'Intermedia', intro:'Documenta errores de actuadores o de cámara sin apertura del equipo.',steps:['Interrumpe el funcionamiento y anota el código o descripción del error.','Inspecciona el exterior en busca de golpes, obstrucciones o conexiones visibles sueltas sin tocarlas.','Consulta el manual para identificar el subsistema afectado.','Solicita revisión profesional y conserva el registro del caso.'],warnings:['No energices actuadores dañados ni intentes forzar una articulación.','No desconectes cables internos del sistema de cámara.']}
];
const faults = [
  ['Alimentación insuficiente', 'all', 1, 'El dispositivo podría no recibir energía suficiente.', 'media', [[1,4],[2,5],[3,2]]],
  ['Conexión externa de carga deficiente', 'all', 1, 'Podría existir una incompatibilidad o problema externo con la alimentación.', 'media', [[2,5],[3,2],[1,2]]],
  ['Elemento móvil dañado u obstruido', 'drone', 2, 'Vibración o movimiento irregular asociado a componentes móviles.', 'alta', [[5,5],[4,3],[14,2]]],
  ['Enlace con el control intermitente', 'drone', 3, 'La comunicación podría perder estabilidad.', 'alta', [[6,6],[3,1]]],
  ['Posicionamiento no disponible', 'drone', 5, 'El sistema de posicionamiento muestra una señal insuficiente.', 'alta', [[7,6],[12,2]]],
  ['Alerta de sensor de vuelo', 'drone', 4, 'El equipo informa un posible problema de sensado o calibración.', 'alta', [[8,6],[4,2]]],
  ['Rueda bloqueada o desgastada', 'robot', 2, 'La movilidad del robot puede verse limitada.', 'alta', [[9,4],[10,6],[14,2]]],
  ['Sensor de obstáculos con alerta', 'robot', 4, 'La detección de obstáculos podría ser incorrecta.', 'alta', [[11,6],[8,3],[9,1]]],
  ['Referencia de articulación incorrecta', 'arm', 6, 'Un actuador podría no conocer su posición de referencia.', 'alta', [[13,6],[12,4],[4,2]]],
  ['Problema de captura de imagen', 'drone', 6, 'La captura visual no está disponible en la aplicación.', 'media', [[15,7],[8,1]]]
];
function initDatabase(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), {recursive:true});
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  db.exec(`CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user');
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS devices (id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL, sector TEXT NOT NULL, summary TEXT NOT NULL, badge TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS symptoms (id INTEGER PRIMARY KEY, label TEXT NOT NULL, group_name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS guides (id INTEGER PRIMARY KEY, title TEXT NOT NULL, level TEXT NOT NULL, intro TEXT NOT NULL, steps_json TEXT NOT NULL, warnings_json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS faults (id INTEGER PRIMARY KEY, title TEXT NOT NULL, device_type TEXT NOT NULL, guide_id INTEGER NOT NULL REFERENCES guides(id), description TEXT NOT NULL, severity TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS rules (id INTEGER PRIMARY KEY, fault_id INTEGER NOT NULL REFERENCES faults(id), symptom_id INTEGER NOT NULL REFERENCES symptoms(id), points INTEGER NOT NULL CHECK(points>0), UNIQUE(fault_id,symptom_id));
    CREATE TABLE IF NOT EXISTS cases (id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, device_id INTEGER NOT NULL REFERENCES devices(id), symptoms_json TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', result_json TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'abierto' CHECK(status IN ('abierto','resuelto','sin_resolver')), created_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS evidence (id TEXT PRIMARY KEY, case_id TEXT NOT NULL REFERENCES cases(id) ON DELETE CASCADE, file_name TEXT NOT NULL, mime TEXT NOT NULL, storage_name TEXT NOT NULL, size INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS idx_case_owner ON cases(user_id, created_at DESC);`);
  if (!db.prepare('SELECT id FROM devices LIMIT 1').get()) {
    const addDevice = db.prepare('INSERT INTO devices (slug,name,type,sector,summary,badge) VALUES (?,?,?,?,?,?)');
    for (const item of devices) addDevice.run(...item);
    const addSymptom = db.prepare('INSERT INTO symptoms (label,group_name) VALUES (?,?)');
    for (const item of symptoms) addSymptom.run(...item);
    const addGuide = db.prepare('INSERT INTO guides (title,level,intro,steps_json,warnings_json) VALUES (?,?,?,?,?)');
    for(const g of guides) addGuide.run(g.title,g.level,g.intro,JSON.stringify(g.steps),JSON.stringify(g.warnings));
    const addFault = db.prepare('INSERT INTO faults (title,device_type,guide_id,description,severity) VALUES (?,?,?,?,?)');
    const addRule = db.prepare('INSERT INTO rules (fault_id,symptom_id,points) VALUES (?,?,?)');
    for(const [title,type,guide,desc,severity,ruleSet] of faults) {
      const id = Number(addFault.run(title,type,guide,desc,severity).lastInsertRowid);
      for(const [symptom,weight] of ruleSet) addRule.run(id,symptom,weight);
    }
  }
  return db;
}
module.exports = { initDatabase };
