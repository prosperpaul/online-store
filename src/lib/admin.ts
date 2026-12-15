import { notFound } from 'next/navigation';
import { currentUser } from '@clerk/nextjs/server';

/** Emails allowed into /admin, from the ADMIN_EMAILS setting (comma separated). */
function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

/** True when the signed-in user has a verified email listed in ADMIN_EMAILS. */
export async function isAdmin(): Promise<boolean> {
  const allowed = adminEmails();
  if (allowed.length === 0) return false;
  const user = await currentUser();
  if (!user) return false;
  return user.emailAddresses.some(
    (e) => e.verification?.status === 'verified' && allowed.includes(e.emailAddress.toLowerCase()),
  );
}

/**
 * Call at the top of every admin page and server action. Non-admins get a
 * 404, so the admin area doesn't reveal that it exists.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) notFound();
}
