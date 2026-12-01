'use strict';

const SAFETY_FLAGS = Object.freeze(['humo', 'bateria_danada', 'cables_expuestos', 'equipo_inestable']);

function diagnose(db, { deviceId, symptomIds, safetyFlags = [] }) {
  const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(deviceId);
  if (!device) return { error: 'Dispositivo no encontrado.' };
  if (!Array.isArray(symptomIds) || symptomIds.length < 1 || symptomIds.length > 8 ||
    !symptomIds.every(Number.isInteger) || new Set(symptomIds).size !== symptomIds.length) {
    return { error: 'Selecciona entre 1 y 8 síntomas distintos.' };
  }
  if (!Array.isArray(safetyFlags) || !safetyFlags.every(f => SAFETY_FLAGS.includes(f))) {
    return { error: 'Los indicadores de seguridad no son válidos.' };
  }
  const found = db.prepare(`SELECT id, label FROM symptoms WHERE id IN (${symptomIds.map(() => '?').join(',')})`).all(...symptomIds);
  if (found.length !== symptomIds.length) return { error: 'Alguno de los síntomas seleccionados no existe.' };
  if (safetyFlags.length) {
    return {
      blocked: true,
      device: { id: device.id, name: device.name, type: device.type },
      warning: 'Se detectó una condición de riesgo. Detén el uso del equipo, evita encenderlo, cargarlo o manipularlo y solicita revisión técnica presencial.',
      action: 'No se ofrecerán pasos de reparación ni una hipótesis de falla con estos indicadores.'
    };
  }
  const candidates = db.prepare(`SELECT f.id, f.title, f.description, f.severity, f.guide_id,
     g.title AS guide_title, r.symptom_id, r.points, s.label AS symptom_label
     FROM faults f JOIN rules r ON r.fault_id=f.id JOIN symptoms s ON s.id=r.symptom_id
     JOIN guides g ON g.id=f.guide_id
     WHERE f.device_type IN (?, 'all') AND r.symptom_id IN (${symptomIds.map(() => '?').join(',')})`).all(device.type, ...symptomIds);
  const scored = new Map();
  for (const item of candidates) {
    if (!scored.has(item.id)) scored.set(item.id, {
      id: item.id, title: item.title, description: item.description, severity: item.severity,
      guideId: item.guide_id, guideTitle: item.guide_title, score: 0, matches: []
    });
    const out = scored.get(item.id);
    out.score += item.points;
    out.matches.push(item.symptom_label);
  }
  const sorted = [...scored.values()].sort((a, b) => b.score - a.score || a.id - b.id).slice(0, 3).map(x => ({
    ...x,
    matchLevel: x.score >= 6 && x.matches.length >= 2 ? 'Alta coincidencia' :
      x.score >= 3 ? 'Coincidencia media' : 'Coincidencia inicial',
    explanation: `Coincide con: ${x.matches.join(', ')}.`,
    score: undefined
  }));
  return {
    blocked: false,
    device: { id: device.id, name: device.name, type: device.type },
    selectedSymptoms: found.map(x => x.label),
    results: sorted,
    note: sorted.length
      ? 'Estas son hipótesis orientativas, no un diagnóstico confirmado. Consulta la guía y detén cualquier revisión que no sea segura.'
      : 'No hay reglas suficientes para orientar esta combinación. Consulta el manual del equipo o un servicio técnico.'
  };
}

module.exports = { diagnose, SAFETY_FLAGS };
