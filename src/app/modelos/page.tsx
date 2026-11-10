import type { Metadata } from 'next';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Image from 'next/image';

import Container from '@/components/ui/Container';
import Eyebrow from '@/components/ui/Eyebrow';
import Reveal from '@/components/ui/Reveal';
import Section from '@/components/ui/Section';
import ModeloCard from '@/features/modelos/ModeloCard';
import { getModelos, getPromocion } from '@/data/repository';
import { layout } from '@/theme/tokens';
import JsonLd from '@/components/seo/JsonLd';
import { schemaListaModelos, schemaMigas } from '@/features/seo/schema';
import { OG_BASE } from '@/lib/site';

// El catálogo lo edita el equipo en /admin/modelos: publicar u ocultar
// un modelo debe verse de inmediato, no en el próximo build
export const dynamic = 'force-dynamic';

const TITULO = 'Modelos de casas en panel SIP · kits de autoconstrucción';
const DESCRIPCION =
  'Catálogo de casas MundoSIP en kit de autoconstrucción: diseños propios en panel SIP desde 60 m², con planos, dimensionado y capacitación incluidos. Precios con IVA.';

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  alternates: { canonical: '/modelos' },
  openGraph: { ...OG_BASE, title: TITULO, description: DESCRIPCION, url: '/modelos' },
};

export default async function ModelosPage() {
  const [modelos, promocion] = await Promise.all([getModelos(), getPromocion()]);

  return (
    <>
      <JsonLd data={[schemaListaModelos(modelos), schemaMigas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Modelos', ruta: '/modelos' }])]} />
        <Section
          tone="paper"
          belowHeader
          // Menos aire arriba que otras páginas interiores: las cards de los
          // modelos deben asomar sin tener que bajar
          sx={{ position: 'relative', overflow: 'hidden', pt: { md: `${layout.headerHeight.desktop + 40}px` } }}
        >
        {/*
          Acuarela de una casa MundoSIP de fondo, a la derecha del titular.
          El papel de la ilustración se volvió transparente al exportarla
          (images/croquis-acuarela.webp), así se funde con el fondo blanco
          sin dejar un rectángulo crema; el degradado solo suaviza los bordes.
        */}
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            top: { md: `${layout.headerHeight.desktop - 24}px` },
            right: { md: '-6%', lg: '-3%' },
            width: { md: '70%', lg: '64%' },
            maxWidth: 1180,
            aspectRatio: '1500 / 835',
            display: { xs: 'none', md: 'block' },
            opacity: 0.92,
            pointerEvents: 'none',
            maskImage: 'linear-gradient(90deg, transparent 0%, black 22%, black 100%), linear-gradient(180deg, black 70%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 22%, black 100%), linear-gradient(180deg, black 70%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        >
          <Image
            src="/images/croquis-acuarela.webp"
            alt=""
            fill
            priority
            sizes="(max-width: 1200px) 70vw, 1180px"
            style={{ objectFit: 'contain', objectPosition: 'top right' }}
          />
        </Box>

        <Container sx={{ position: 'relative' }}>
          {/* Todo el texto a la izquierda: la derecha queda libre para la
              acuarela, que no debe quedar debajo de ningún párrafo */}
          <Box
            sx={{
              maxWidth: { md: '44%' },
              mb: { xs: 5, md: 7 },
            }}
          >
            <Eyebrow>Kit de autoconstrucción</Eyebrow>
            <Typography variant="h1" component="h1" sx={{ mt: 2, maxWidth: '14ch' }}>
              Casas listas para armar.
            </Typography>
            <Typography variant="subtitle1" sx={{ color: 'text.secondary', maxWidth: 460, mt: { xs: 3, md: 3.5 } }}>
              Diseños propios en panel SIP, vendidos como kit listo para armar: planos, paneles
              dimensionados, fijaciones y capacitación en terreno incluidos.
            </Typography>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(3, 1fr)' },
              gap: { xs: 3, md: 4 },
            }}
          >
            {modelos.map((modelo, i) => (
              // El escalonado se reinicia por fila y la card aparece apenas
              // asoma: con cards altas, esperar al 25 % visible + 0,5 s de
              // retardo acumulado dejaba la segunda fila en blanco al bajar
              <Reveal key={modelo.slug} delay={(i % 3) * 0.08} y={20}>
                <ModeloCard modelo={modelo} promocion={promocion} />
              </Reveal>
            ))}
          </Box>
        </Container>
      </Section>
    </>
  );
}
