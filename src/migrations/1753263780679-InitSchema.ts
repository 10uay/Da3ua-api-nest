import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1753263780679 implements MigrationInterface {
    name = 'InitSchema1753263780679'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."card_brand_enum" AS ENUM('visa', 'mastercard', 'amex', 'discover', 'other')`);
        await queryRunner.query(`CREATE TABLE "card" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cardNumber" character varying NOT NULL, "cardHolder" character varying(100) NOT NULL, "expiration" date NOT NULL, "brand" "public"."card_brand_enum" NOT NULL DEFAULT 'other', "token" character varying NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, CONSTRAINT "UQ_9dbe7d2e7c35303121052dd8509" UNIQUE ("token"), CONSTRAINT "PK_9451069b6f1199730791a7f4ae4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "followers" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying NOT NULL, "email" character varying, "mobile" character varying, "id_card" character varying NOT NULL, "serial_numbers" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, CONSTRAINT "PK_c90cfc5b18edd29bd15ba95c1a4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d052aca09cecd2e9b8b94e3c67" ON "followers" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_f521c10ed3c002465470bfd0f9" ON "followers" ("id_card") `);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "username" character varying NOT NULL, "email" character varying NOT NULL, "password" character varying NOT NULL, "balance" numeric NOT NULL DEFAULT '1', "balanceExpiresAt" TIMESTAMP NOT NULL, "id_card" integer NOT NULL, "isVerified" boolean NOT NULL DEFAULT false, "resetPasswordCode" integer, "resetPasswordExpiresAt" TIMESTAMP, "verificationCode" integer, "verificationCodeExpiresAt" TIMESTAMP, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_89aa9ad39c2632ebc99ad935f1f" UNIQUE ("id_card"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "certificate_image" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "url" character varying, "rounded" integer NOT NULL, "size" integer array NOT NULL, "position" integer array NOT NULL, "opacity" double precision NOT NULL DEFAULT '1', "certificateId" uuid, CONSTRAINT "PK_46e9d52696f4a70bf9483d2f64b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_text_family_enum" AS ENUM('Amiri', 'Cairo', 'Qahiri', 'Rakkas', 'ReemKufi', 'Rubik', 'BigShoulders', 'BigShouldersStencil', 'lansui', 'jaini', 'PlaywriteHU', 'Ponomar', 'Roboto', 'RockSalt', 'Tektur')`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_text_weight_enum" AS ENUM('Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black')`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_text_align_enum" AS ENUM('left', 'center', 'right')`);
        await queryRunner.query(`CREATE TABLE "certificate_text" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "content" character varying(30) NOT NULL, "size" integer array NOT NULL, "position" integer array NOT NULL, "font_size" integer NOT NULL, "family" "public"."certificate_text_family_enum" NOT NULL, "color" character varying NOT NULL, "opacity" double precision NOT NULL DEFAULT '1', "weight" "public"."certificate_text_weight_enum" NOT NULL DEFAULT 'Regular', "align" "public"."certificate_text_align_enum" NOT NULL DEFAULT 'center', "certificateId" uuid, CONSTRAINT "PK_e3b6decdb7488692f47b219fba8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_classification_enum" AS ENUM('trainee', 'appreciation', 'congratulations', 'event', 'advertise', 'special order')`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_accessibility_enum" AS ENUM('private', 'public')`);
        await queryRunner.query(`CREATE TYPE "public"."certificate_language_enum" AS ENUM('EN', 'AR')`);
        await queryRunner.query(`CREATE TABLE "certificate" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "classification" "public"."certificate_classification_enum" NOT NULL, "name" character varying(30) NOT NULL, "accessibility" "public"."certificate_accessibility_enum" NOT NULL DEFAULT 'private', "language" "public"."certificate_language_enum" NOT NULL, "backgroundUrl" character varying NOT NULL, "backgroundSize" integer array NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" uuid NOT NULL, "qrPosition" integer array NOT NULL, "qrWidth" integer NOT NULL, "qrColor" character varying NOT NULL, CONSTRAINT "UQ_4b1bd8ef914fb0c83ae7754b14f" UNIQUE ("name"), CONSTRAINT "PK_8daddfc65f59e341c2bbc9c9e43" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "card" ADD CONSTRAINT "FK_77d7cc9d95dccd574d71ba221b0" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "followers" ADD CONSTRAINT "FK_d052aca09cecd2e9b8b94e3c671" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certificate_image" ADD CONSTRAINT "FK_01fdaa9b1cf79921abbf8ad8b13" FOREIGN KEY ("certificateId") REFERENCES "certificate"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certificate_text" ADD CONSTRAINT "FK_a03d3ae2d242b0f911bed7ff365" FOREIGN KEY ("certificateId") REFERENCES "certificate"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "certificate" ADD CONSTRAINT "FK_52422eba9e5b9d779d3e173a25d" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "certificate" DROP CONSTRAINT "FK_52422eba9e5b9d779d3e173a25d"`);
        await queryRunner.query(`ALTER TABLE "certificate_text" DROP CONSTRAINT "FK_a03d3ae2d242b0f911bed7ff365"`);
        await queryRunner.query(`ALTER TABLE "certificate_image" DROP CONSTRAINT "FK_01fdaa9b1cf79921abbf8ad8b13"`);
        await queryRunner.query(`ALTER TABLE "followers" DROP CONSTRAINT "FK_d052aca09cecd2e9b8b94e3c671"`);
        await queryRunner.query(`ALTER TABLE "card" DROP CONSTRAINT "FK_77d7cc9d95dccd574d71ba221b0"`);
        await queryRunner.query(`DROP TABLE "certificate"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_language_enum"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_accessibility_enum"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_classification_enum"`);
        await queryRunner.query(`DROP TABLE "certificate_text"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_text_align_enum"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_text_weight_enum"`);
        await queryRunner.query(`DROP TYPE "public"."certificate_text_family_enum"`);
        await queryRunner.query(`DROP TABLE "certificate_image"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f521c10ed3c002465470bfd0f9"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d052aca09cecd2e9b8b94e3c67"`);
        await queryRunner.query(`DROP TABLE "followers"`);
        await queryRunner.query(`DROP TABLE "card"`);
        await queryRunner.query(`DROP TYPE "public"."card_brand_enum"`);
    }

}
