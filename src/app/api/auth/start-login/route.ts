import { NextResponse } from 'next/server';
import { adminDb, id } from '@/lib/admin-db';

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}***@${domain}`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  const last4 = digits.slice(-4);
  return `***-***-${last4}`;
}

export async function POST(request: Request) {
  if (!adminDb) {
    return NextResponse.json(
      { error: 'Server auth not configured. Set INSTANT_APP_ADMIN_TOKEN.' },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as { email?: string; phone?: string };
    const email = body.email?.trim().toLowerCase() ?? '';
    const phone = body.phone?.trim() ?? '';

    if (!email || !phone) {
      return NextResponse.json(
        { error: 'Email and phone are required.' },
        { status: 400 },
      );
    }

    const data = await adminDb.query({
      userProfiles: { $: { where: { email } } },
    });
    const existing = data.userProfiles[0];

    if (existing) {
      await adminDb.transact([
        adminDb.tx.userProfiles[existing.id].update({ phone }),
      ]);
    } else {
      await adminDb.transact([
        adminDb.tx.userProfiles[id()].update({
          email,
          phone,
          createdAt: new Date(),
        }),
      ]);
    }

    return NextResponse.json({
      userId: email,
      maskedEmail: maskEmail(email),
      maskedPhone: maskPhone(phone),
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('start-login error', err);
    return NextResponse.json(
      { error: 'Failed to start login.' },
      { status: 500 },
    );
  }
}

