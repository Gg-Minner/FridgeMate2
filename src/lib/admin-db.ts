import { init, id } from '@instantdb/admin';
import schema from '../../instant.schema';

const APP_ID =
  process.env.NEXT_PUBLIC_INSTANT_APP_ID ?? '77ccd2e1-af3c-4dc4-958f-f8612fa3dc20';

const ADMIN_TOKEN = process.env.INSTANT_APP_ADMIN_TOKEN;

if (!ADMIN_TOKEN) {
  // eslint-disable-next-line no-console
  console.warn(
    'INSTANT_APP_ADMIN_TOKEN is not set. Admin InstantDB operations will be disabled.',
  );
}

export const adminDb = ADMIN_TOKEN
  ? init({
      appId: APP_ID,
      adminToken: ADMIN_TOKEN,
      schema,
    })
  : null;

export { id };

