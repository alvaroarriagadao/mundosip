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
