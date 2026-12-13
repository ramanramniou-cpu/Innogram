import { MigrationInterface, QueryRunner } from "typeorm";

export class UsersSchema1797188533457 implements MigrationInterface {
    name = 'UsersSchema1797188533457'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" text NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "profileFirstname" text, "profileLastname" text, "profileIsprivate" boolean NOT NULL DEFAULT false, "profileBio" text, "profileAvatar" text, CONSTRAINT "UQ_fe0bb3f6520ee0469504521e710" UNIQUE ("username"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."followRequests_status_enum" AS ENUM('ACCEPTED', 'REJECTED', 'PENDING', 'CANCELED')`);
        await queryRunner.query(`CREATE TABLE "followRequests" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "status" "public"."followRequests_status_enum" NOT NULL DEFAULT 'PENDING', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "followerId" uuid, "followingId" uuid, CONSTRAINT "PK_3ef44471e62ecfc680730c19b24" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_liked_posts" ("userId" uuid NOT NULL, "postId" uuid NOT NULL, CONSTRAINT "PK_31140cc0af5b5b3ea1479396e74" PRIMARY KEY ("userId", "postId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_263af41b161a6e789f69cef38f" ON "user_liked_posts"  ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f2bd19d698d8b4ac643c1f237a" ON "user_liked_posts"  ("postId") `);
        await queryRunner.query(`CREATE TABLE "user_followers" ("user_id" uuid NOT NULL, "follower_id" uuid NOT NULL, CONSTRAINT "PK_d7b47e785d7dbc74b2f22f30045" PRIMARY KEY ("user_id", "follower_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_a59d62cda8101214445e295cdc" ON "user_followers"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_da722d93356ae3119d6be40d98" ON "user_followers"  ("follower_id") `);
        await queryRunner.query(`ALTER TABLE "posts" ADD "userId" uuid`);
        await queryRunner.query(`ALTER TABLE "posts" ADD CONSTRAINT "FK_ae05faaa55c866130abef6e1fee" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "followRequests" ADD CONSTRAINT "FK_098da8cc5e8063a567e26aae21f" FOREIGN KEY ("followerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "followRequests" ADD CONSTRAINT "FK_2b3c06378ffc446466e63ee29b5" FOREIGN KEY ("followingId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_263af41b161a6e789f69cef38ff" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_followers" ADD CONSTRAINT "FK_a59d62cda8101214445e295cdc8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_followers" ADD CONSTRAINT "FK_da722d93356ae3119d6be40d988" FOREIGN KEY ("follower_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_followers" DROP CONSTRAINT "FK_da722d93356ae3119d6be40d988"`);
        await queryRunner.query(`ALTER TABLE "user_followers" DROP CONSTRAINT "FK_a59d62cda8101214445e295cdc8"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_263af41b161a6e789f69cef38ff"`);
        await queryRunner.query(`ALTER TABLE "followRequests" DROP CONSTRAINT "FK_2b3c06378ffc446466e63ee29b5"`);
        await queryRunner.query(`ALTER TABLE "followRequests" DROP CONSTRAINT "FK_098da8cc5e8063a567e26aae21f"`);
        await queryRunner.query(`ALTER TABLE "posts" DROP CONSTRAINT "FK_ae05faaa55c866130abef6e1fee"`);
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN "userId"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_da722d93356ae3119d6be40d98"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a59d62cda8101214445e295cdc"`);
        await queryRunner.query(`DROP TABLE "user_followers"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2bd19d698d8b4ac643c1f237a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_263af41b161a6e789f69cef38f"`);
        await queryRunner.query(`DROP TABLE "user_liked_posts"`);
        await queryRunner.query(`DROP TABLE "followRequests"`);
        await queryRunner.query(`DROP TYPE "public"."followRequests_status_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }

}
