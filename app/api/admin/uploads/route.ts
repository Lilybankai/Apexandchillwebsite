/**
 * `POST /api/admin/uploads` — a one-time link for a product photo. The browser
 * sends the file straight to Supabase, which enforces the size and type.
 */

import { NextResponse } from 'next/server';
import { createPhotoUpload } from '@/lib/merch/admin-products';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(request: Request): Promise<NextResponse> {
  const body = (await request.json().catch(() => null)) as { type?: unknown } | null;
  const extension = EXTENSIONS[String(body?.type)];
  if (!extension) return NextResponse.json({ error: 'Photos need to be JPG, PNG, WebP or AVIF.' }, { status: 400 });
  const upload = await createPhotoUpload(extension);
  return upload.ok ? NextResponse.json(upload) : NextResponse.json({ error: upload.error }, { status: 409 });
}
