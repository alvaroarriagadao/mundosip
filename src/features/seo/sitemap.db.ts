import { neon } from '@neondatabase/serverless';

import { enCache } from '@/lib/cache';

/**
 * Lo mínimo que el sitemap necesita de cada contenido publicado: su
 * slug y cuándo cambió por última vez. Si la base no responde, el
 * sitemap sale igual con las páginas fijas.
 *
 * En caché (ver lib/cache.ts): Google pide el sitemap seguido y no debe
 * despertar la base cada vez.
 */

export interface EntradaSitemap {
  slug: string;
  actualizado: Date;
}

/** Lectura real. Devuelve fechas como texto (la caché guarda JSON) y lanza si falla. */
const consultarEnCache = enCache(async (tabla: 'modelos' | 'proyectos'): Promise<Array<{ slug: string; actualizado: string }>> => {
  const url = process.env.DATABASE_URL;
  if (!url) return [];
  const sql = neon(url);
  const filas = (await sql.query(
    `select slug, updated_at from ${tabla} where publicado order by orden`,
  )) as Array<{ slug: string; updated_at: string }>;
  return filas.map((f) => ({ slug: f.slug, actualizado: new Date(f.updated_at).toISOString() }));
}, 'sitemap');

async function consultar(tabla: 'modelos' | 'proyectos'): Promise<EntradaSitemap[]> {
  try {
    const filas = await consultarEnCache(tabla);
    return filas.map((f) => ({ slug: f.slug, actualizado: new Date(f.actualizado) }));
  } catch (error) {
    console.error(`[sitemap] no se pudo leer ${tabla}`, error);
    return [];
  }
}

export const getModelosParaSitemap = () => consultar('modelos');
export const getProyectosParaSitemap = () => consultar('proyectos');
