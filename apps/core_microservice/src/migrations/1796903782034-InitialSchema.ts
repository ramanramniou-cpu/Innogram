import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796903782034 implements MigrationInterface {
  name = 'InitialSchema1796903782034';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID generation extension before creating the table
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(
      `CREATE TABLE "posts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "content" text NOT NULL, "isDeleted" boolean NOT NULL DEFAULT false, "isArchived" boolean NOT NULL DEFAULT false, "mediaFiles" text array NOT NULL DEFAULT '{}', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "posts"`);
  }
}
