import { MigrationInterface, QueryRunner } from "typeorm";

export class CommentsSchema1797439559599 implements MigrationInterface {
    name = 'CommentsSchema1797439559599'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_263af41b161a6e789f69cef38ff"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "FK_bf1be917aaaa9a5947af467b564"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "FK_77c16926a887e8cf8bd14b8f3c0"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_263af41b161a6e789f69cef38f"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f2bd19d698d8b4ac643c1f237a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_bf1be917aaaa9a5947af467b56"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_77c16926a887e8cf8bd14b8f3c"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_31140cc0af5b5b3ea1479396e74"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad" PRIMARY KEY ("postId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "postId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_8a2a30835d9457a63891b3b58c5"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_77c16926a887e8cf8bd14b8f3c0" PRIMARY KEY ("commentId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP COLUMN "userId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_77c16926a887e8cf8bd14b8f3c0"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP COLUMN "commentId"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "user_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "post_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_c679c42558f8e2dd1f00f603e51" PRIMARY KEY ("user_id", "post_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD "user_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_3c9ae84946851b705bf6b38b2ad" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD "comment_id" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_3c9ae84946851b705bf6b38b2ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_f160fdfc81740abc4f59e9dd003" PRIMARY KEY ("user_id", "comment_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_65cd0790a6f38bc0c6e899ec5a" ON "user_liked_posts"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_43ca2a05dab2abaf7605d8a135" ON "user_liked_posts"  ("post_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_3c9ae84946851b705bf6b38b2a" ON "user_liked_comments"  ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_f2acd5def377763d8ed847bf9e" ON "user_liked_comments"  ("comment_id") `);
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
        await queryRunner.query(`DROP INDEX "public"."IDX_f2acd5def377763d8ed847bf9e"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_3c9ae84946851b705bf6b38b2a"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_43ca2a05dab2abaf7605d8a135"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_65cd0790a6f38bc0c6e899ec5a"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_f160fdfc81740abc4f59e9dd003"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_3c9ae84946851b705bf6b38b2ad" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP COLUMN "comment_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_3c9ae84946851b705bf6b38b2ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_c679c42558f8e2dd1f00f603e51"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6" PRIMARY KEY ("user_id")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "post_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_65cd0790a6f38bc0c6e899ec5a6"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP COLUMN "user_id"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD "commentId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_77c16926a887e8cf8bd14b8f3c0" PRIMARY KEY ("commentId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD "userId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" DROP CONSTRAINT "PK_77c16926a887e8cf8bd14b8f3c0"`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "PK_8a2a30835d9457a63891b3b58c5" PRIMARY KEY ("userId", "commentId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "postId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad" PRIMARY KEY ("postId")`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD "userId" uuid NOT NULL`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" DROP CONSTRAINT "PK_f2bd19d698d8b4ac643c1f237ad"`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "PK_31140cc0af5b5b3ea1479396e74" PRIMARY KEY ("userId", "postId")`);
        await queryRunner.query(`CREATE INDEX "IDX_77c16926a887e8cf8bd14b8f3c" ON "user_liked_comments" USING btree ("commentId") `);
        await queryRunner.query(`CREATE INDEX "IDX_bf1be917aaaa9a5947af467b56" ON "user_liked_comments" USING btree ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f2bd19d698d8b4ac643c1f237a" ON "user_liked_posts" USING btree ("postId") `);
        await queryRunner.query(`CREATE INDEX "IDX_263af41b161a6e789f69cef38f" ON "user_liked_posts" USING btree ("userId") `);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "FK_77c16926a887e8cf8bd14b8f3c0" FOREIGN KEY ("commentId") REFERENCES "comments"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_comments" ADD CONSTRAINT "FK_bf1be917aaaa9a5947af467b564" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_f2bd19d698d8b4ac643c1f237ad" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_liked_posts" ADD CONSTRAINT "FK_263af41b161a6e789f69cef38ff" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

}
