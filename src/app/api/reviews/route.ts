import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/user';
import { hasPurchased, saveReview } from '@/lib/reviews';
import { MAX_COMMENT_LENGTH } from '@/types/review';

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to leave a review.' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const productId = body?.productId;
  const rating = body?.rating;
  const comment = typeof body?.comment === 'string' ? body.comment.trim() : '';

  if (typeof productId !== 'string' || !productId) {
    return NextResponse.json({ error: 'Missing product.' }, { status: 400 });
  }
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Please choose a rating from 1 to 5 stars.' }, { status: 400 });
  }
  if (comment.length > MAX_COMMENT_LENGTH) {
    return NextResponse.json(
      { error: `Please keep your comment under ${MAX_COMMENT_LENGTH} characters.` },
      { status: 400 },
    );
  }

  if (!(await hasPurchased(user.id, productId))) {
    return NextResponse.json(
      { error: 'Only customers who bought this product can review it.' },
      { status: 403 },
    );
  }

  await saveReview(user.id, productId, rating, comment || null);
  return NextResponse.json({ ok: true });
}
