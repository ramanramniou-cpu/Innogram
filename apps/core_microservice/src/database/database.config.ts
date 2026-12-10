import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({
  path: path.resolve(process.cwd(), '../../.env'),
});

export const databaseConfig = {
  type: 'postgres' as const,

  host: process.env.POSTGRES_HOST,
  port: Number(process.env.POSTGRES_PORT ?? 5432),
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,

  entities: [path.resolve(import.meta.dirname, '../**/*.entity{.ts,.js}')],

  migrations: [path.resolve(import.meta.dirname, '../migrations/*{.ts,.js}')],

  synchronize: false,
  migrationsTableName: 'typeorm_migrations',
};
