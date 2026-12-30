import path from 'node:path';
import dotenv from 'dotenv';
import dotenvExpand from 'dotenv-expand';

export const ENV_FILE_PATH = path.resolve(
  import.meta.dirname,
  '../../../../.env',
);

function loadEnvironment() {
  const myEnv = dotenv.config({ path: ENV_FILE_PATH });

  dotenvExpand.expand(myEnv);
}

loadEnvironment();
