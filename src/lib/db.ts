import { init } from '@instantdb/react';
import schema from '../../instant.schema';

const APP_ID = '77ccd2e1-af3c-4dc4-958f-f8612fa3dc20';

export const db = init({
  appId: APP_ID,
  schema,
  useDateObjects: true,
});
