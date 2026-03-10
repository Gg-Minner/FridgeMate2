import { NextResponse } from 'next/server';
import Twilio from 'twilio';
import { adminDb } from '@/lib/admin-db';

type Channel = 'phone';

/** Normalize US-style phone to E.164 for Twilio (e.g. 302-287-4919 → +13022874919) */
function toE164(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return phone.startsWith('+') ? phone : `+${phone}`;
}

export async function POST(request: Request) {
  if (!adminDb) {
    return NextResponse.json(
      { error: 'Server auth not configured. Set INSTANT_APP_ADMIN_TOKEN.' },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      userId?: string;
      channel?: Channel;
      phone?: string;
    };
    const userId = body.userId?.trim().toLowerCase() ?? '';
    const channel = body.channel;
    const phoneFromBody = body.phone?.trim() ?? '';

    if (!userId || channel !== 'phone') {
      return NextResponse.json(
        { error: 'userId and channel=\"phone\" are required.' },
        { status: 400 },
      );
    }

    const email = userId;

    // Use phone from request body (login form) when provided; otherwise use profile
    let phoneToSend = phoneFromBody;
    if (!phoneToSend) {
      const data = await adminDb.query({
        userProfiles: { $: { where: { email } } },
      });
      const profile = data.userProfiles[0];
      if (!profile?.phone || typeof profile.phone !== 'string') {
        return NextResponse.json(
          { error: 'No phone number on file for this user.' },
          { status: 400 },
        );
      }
      phoneToSend = profile.phone;
    }

    const { code } = await adminDb.auth.generateMagicCode(email);

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (accountSid && authToken && fromNumber) {
      const client = Twilio(accountSid, authToken);
      const to = toE164(phoneToSend);
      await client.messages.create({
        body: `Your FridgeMate code is ${code}`,
        from: fromNumber,
        to,
      });
    } else {
      // eslint-disable-next-line no-console
      console.log(
        `SMS magic code ${code} would be sent to ${phoneToSend}. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env to send for real.`
      );
      return NextResponse.json(
        {
          error:
            'SMS is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env and restart the server.',
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('send-magic-code error', err);
    return NextResponse.json(
      { error: 'Failed to send magic code.' },
      { status: 500 },
    );
  }
}

