import { NextResponse } from 'next/server';
import { APP_BUILD_ID } from '@/lib/app-version';

export const dynamic = 'force-dynamic';

/** Versao no ar, para o painel aberto saber que saiu uma nova. */
export function GET() {
  return NextResponse.json({ id: APP_BUILD_ID }, { headers: { 'Cache-Control': 'no-store' } });
}
