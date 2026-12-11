import path from 'node:path';
import dotenv from 'dotenv';

export const ENV_FILE_PATH = path.resolve(
  import.meta.dirname,
  '../../../../.env',
);

export function loadEnvironment() {
  dotenv.config({
    path: ENV_FILE_PATH,
  });
}
