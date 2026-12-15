import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSignupOffer } from '@/lib/signup-offer';

// What the sign-up forms promise. The code itself is only sent after sign-up.
export async function GET() {
  const offer = await getSignupOffer();
  return NextResponse.json({ offer: offer?.text ?? null });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  await prisma.subscriber.upsert({ where: { email }, create: { email }, update: {} });

  const offer = await getSignupOffer();
  return NextResponse.json({ ok: true, code: offer?.code ?? null, offer: offer?.text ?? null });
}
