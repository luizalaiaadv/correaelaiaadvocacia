import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { LucideIcon } from 'lucide-react';
import { ImageResponse } from 'next/og';

/** Tamanho padrao de previa em WhatsApp, Facebook, LinkedIn e X. */
export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Montserrat em TTF (o gerador nao le WOFF2, formato do next/font). Baixada do
 * Google Fonts no build; se falhar, a imagem sai com a fonte padrao em vez de
 * derrubar o build.
 */
async function loadFont(weight: 500 | 600) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=Montserrat:wght@${weight}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('truetype'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    if (!res.ok) return null;
    return { name: 'Montserrat', data: await res.arrayBuffer(), weight, style: 'normal' as const };
  } catch {
    return null;
  }
}

type OgProps = {
  title: string;
  /** Pilula no topo (editoria). */
  label: string;
  /** Linha do rodape (autora ou endereco do site). */
  footer: string;
  /** Degrade da editoria: [claro, escuro]. */
  tone: [string, string];
  icon: LucideIcon;
};

export async function renderOgImage({ title, label, footer, tone, icon: Icon }: OgProps) {
  const [logo, ...loaded] = await Promise.all([
    readFile(join(process.cwd(), 'app/blog/_assets/logo-claro.png'), 'base64'),
    loadFont(500),
    loadFont(600),
  ]);
  const fonts = loaded.filter((f) => f !== null);
  const titleSize = title.length > 70 ? 52 : title.length > 45 ? 58 : 72;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          padding: 64,
          color: '#f5f5dc',
          fontFamily: 'Montserrat',
          backgroundImage: `linear-gradient(135deg, ${tone[0]}, ${tone[1]})`,
        }}
      >
        {/* Mesmos aneis e icone das capas do blog. */}
        <div style={{ position: 'absolute', top: -55, left: 616, width: 740, height: 740, borderRadius: 370, border: '2px solid rgba(255,255,255,0.10)' }} />
        <div
          style={{
            position: 'absolute',
            top: 165,
            left: 836,
            width: 300,
            height: 300,
            borderRadius: 150,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.07)',
            border: '2px solid rgba(255,255,255,0.16)',
          }}
        >
          <Icon size={148} color="#f5f5dc" strokeWidth={1.1} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 730 }}>
          <div style={{ display: 'flex' }}>
            <div style={{ display: 'flex', padding: '10px 24px', borderRadius: 999, backgroundColor: '#ecdccb', color: '#644836', fontSize: 24, fontWeight: 600 }}>
              {label}
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 600, lineHeight: 1.14, letterSpacing: '-0.025em' }}>
            {title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`data:image/png;base64,${logo}`} width={130} height={96} alt="" />
            <div style={{ display: 'flex', marginLeft: 26, paddingLeft: 26, borderLeft: '2px solid rgba(245,245,220,0.3)', fontSize: 26, fontWeight: 500 }}>
              {footer}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, ...(fonts.length > 0 && { fonts }) },
  );
}
