import { revalidateTag, unstable_cache } from 'next/cache';

/**
 * Caché del contenido público (modelos, paneles, proyectos, preguntas,
 * promoción, plantillas de cotización y sitemap).
 *
 * Por qué existe: la base de Neon se apaga tras 5 minutos sin consultas.
 * Si cada visita (personas, Google, robots, monitores) consulta la base,
 * nunca se apaga y el plan gratuito no alcanza (dic-2026 hubo que pagar
 * US$5 de "limit increase"). Con esta caché las visitas leen una copia
 * guardada y la base solo se usa al guardar en el admin, al emitir
 * cotizaciones y con los formularios.
 *
 * Todo el contenido público comparte UNA etiqueta: cualquier cambio en el
 * admin la invalida entera (son pocas lecturas y el admin se usa poco, así
 * que no vale la pena afinar por sección). Además vence sola cada 24 h.
 */

export const ETIQUETA_CONTENIDO = 'contenido-publico';
const UN_DIA = 86_400;

/**
 * La caché de Vercel sobrevive a los despliegues. Con la versión del código
 * en la clave, cada despliegue parte limpio y nunca lee datos guardados con
 * la forma de una versión anterior (cuesta una lectura por despliegue).
 */
const VERSION = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.VERCEL_DEPLOYMENT_ID ?? 'local';

/** Envuelve una lectura pública: mismo resultado, sin tocar la base en cada visita */
export function enCache<A extends unknown[], R>(lectura: (...args: A) => Promise<R>, clave: string): (...args: A) => Promise<R> {
  return unstable_cache(lectura, [clave, VERSION], { tags: [ETIQUETA_CONTENIDO], revalidate: UN_DIA });
}

/**
 * Llamar después de guardar algo en el admin: la próxima visita ya ve el
 * cambio (vencimiento inmediato, no "sirve lo viejo y refresca después").
 */
export function invalidarContenidoPublico(): void {
  revalidateTag(ETIQUETA_CONTENIDO, { expire: 0 });
}
