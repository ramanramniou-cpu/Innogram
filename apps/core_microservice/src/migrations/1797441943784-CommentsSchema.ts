import { MigrationInterface, QueryRunner } from "typeorm";

export class CommentsSchema1797441943784 implements MigrationInterface {
    name = 'CommentsSchema1797441943784'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_263af41b161a6e789f69cef38ff"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_263af41b161a6e789f69cef38f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2bd19d698d8b4ac643c1f237a"`);
        await queryRunner.query(`CREATE TABLE "comments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "text" text NOT NULL, "userId" uuid NOT NULL, "postId" uuid NOT NULL, "isDeleted" boolean NOT NULL DEFAULT false, "parentId" uuid, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_8bf68bc960f2b69e818bdb90dcb" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_03b5ef741ec60e8b18dfcb849c" ON "comments"  ("postId", "isDeleted", "createdAt") `);
        await queryRunner.query(`CREATE TABLE "user_liked_comments" ("user_id" uuid NOT NULL, "comment_id" uuid NOT NULL, CONSTRAINT "PK_f160fdfc81740abc4f59e9dd003" PRIMARY KEY ("user_id", "comment_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_3c9ae84946851b705bf6b38b2a" ON "user_liked_comments"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_f2acd5def377763d8ed847bf9e" ON "user_liked_comments"  ("comment_id") `);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_31140cc0af5b5b3ea1479396e74"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad" PRIMARY KEY ("postId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "postId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "user_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "post_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_c679c42558f8e2dd1f00f603e51" PRIMARY KEY ("user_id", "post_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_65cd0790a6f38bc0c6e899ec5a" ON "user_liked_posts"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_43ca2a05dab2abaf7605d8a135" ON "user_liked_posts"  ("post_id") `);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_7e8d7c49f218ebb14314fdb3749" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_e44ddaaa6d058cb4092f83ad61f" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "comments" ADD CONSTRAINT "FK_8770bd9030a3d13c5f79a7d2e81" FOREIGN KEY ("parentId") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_65cd0790a6f38bc0c6e899ec5a6" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_43ca2a05dab2abaf7605d8a1352" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "FK_3c9ae84946851b705bf6b38b2ad" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "FK_f2acd5def377763d8ed847bf9ea" FOREIGN KEY ("comment_id") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "FK_f2acd5def377763d8ed847bf9ea"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "FK_3c9ae84946851b705bf6b38b2ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_43ca2a05dab2abaf7605d8a1352"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_65cd0790a6f38bc0c6e899ec5a6"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_8770bd9030a3d13c5f79a7d2e81"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_e44ddaaa6d058cb4092f83ad61f"`);
        await queryRunner.query(`ALTER TABLE "comments" DROP CONSTRAINT "FK_7e8d7c49f218ebb14314fdb3749"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_43ca2a05dab2abaf7605d8a135"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_65cd0790a6f38bc0c6e899ec5a"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_c679c42558f8e2dd1f00f603e51"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "post_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "postId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad" PRIMARY KEY ("postId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "userId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_31140cc0af5b5b3ea1479396e74" PRIMARY KEY ("userId", "postId")`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2acd5def377763d8ed847bf9e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3c9ae84946851b705bf6b38b2a"`);
        await queryRunner.query(`DROP TABLE "user_liked_comments"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_03b5ef741ec60e8b18dfcb849c"`);
        await queryRunner.query(`DROP TABLE "comments"`);
        await queryRunner.query(`CREATE INDEX "IDX_f2bd19d698d8b4ac643c1f237a" ON "user_liked_posts" USING btree ("postId") `);
        await queryRunner.query(`CREATE INDEX "IDX_263af41b161a6e789f69cef38f" ON "user_liked_posts" USING btree ("userId") `);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_263af41b161a6e789f69cef38ff" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

}
