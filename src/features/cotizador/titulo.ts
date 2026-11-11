import type { KitCotizacion } from './cotizacion.types';

/**
 * Qué se está cotizando, según cuántas secciones eligió el cliente:
 *  - 'solo-kit': solo el kit de autoconstrucción (las secciones obligatorias)
 *  - 'parcial': el kit + algunos servicios de construcción
 *  - 'llave-en-mano': el kit + TODOS los servicios
 */
export type AlcanceCotizacion = 'solo-kit' | 'parcial' | 'llave-en-mano';

export function alcanceCotizacion(
  elegidas: Array<{ obligatoria: boolean }>,
  totalSecciones: number,
): AlcanceCotizacion {
  if (elegidas.length >= totalSecciones) return 'llave-en-mano';
  if (elegidas.every((s) => s.obligatoria)) return 'solo-kit';
  return 'parcial';
}

/**
 * Título del documento. El de la plantilla viene del Excel y siempre dice
 * "MODELO CHILCO 50M2 LLAVE EN MANO RADIER", pero "llave en mano" solo es
 * cierto si van todos los servicios:
 *  - llave en mano → el título de la plantilla, tal cual
 *  - solo el kit   → "MODELO CHILCO 50M2 · KIT DE AUTOCONSTRUCCIÓN PARA RADIER"
 *  - parcial       → "MODELO CHILCO 50M2 · KIT DE AUTOCONSTRUCCIÓN PARA RADIER + SERVICIOS"
 */
export function tituloCotizacion(tituloPlantilla: string, kit: KitCotizacion, alcance: AlcanceCotizacion): string {
  if (alcance === 'llave-en-mano') return tituloPlantilla;
  const base = tituloPlantilla.replace(/\s*LLAVE\s+EN\s+MANO.*$/i, '').trim() || tituloPlantilla;
  // Kit Inicial va sobre radier de hormigón; Kit Full trae piso SIP sobre apoyos
  const sobre = /APOYO/i.test(tituloPlantilla) || kit === 'full' ? 'PARA APOYOS' : 'PARA RADIER';
  const kitTexto = `KIT DE AUTOCONSTRUCCIÓN ${sobre}`;
  return `${base} · ${alcance === 'solo-kit' ? kitTexto : `${kitTexto} + SERVICIOS`}`;
}

/** Anticipo cuando se cotiza SOLO el kit de autoconstrucción */
export const ANTICIPO_SOLO_KIT_PCT = 60;

/**
 * Condiciones de pago según lo que se cotiza. Las plantillas traen las de
 * la obra llave en mano ("40% inicio de obra y restante por estado de
 * pago"), que valen también si se suman servicios de construcción. Solo el
 * kit, sin obra, lleva un anticipo mayor: se cambia el porcentaje inicial.
 */
export function condicionesSegunAlcance(condiciones: string | null, alcance: AlcanceCotizacion): string | null {
  if (alcance !== 'solo-kit' || !condiciones) return condiciones;
  return /^\s*\d+(?:[.,]\d+)?\s*%/.test(condiciones)
    ? condiciones.replace(/^\s*\d+(?:[.,]\d+)?\s*%/, `${ANTICIPO_SOLO_KIT_PCT}%`)
    : condiciones;
}
