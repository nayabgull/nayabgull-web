import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Case study system (PR feature/case-studies, approved by Nayab 2026-12-02): category, industry,
 * client approval, problem, solution, timeline, results, quote approval, cover image, gallery and
 * dates. Only ADDS types, tables and nullable columns; no existing row changes. `stack` and
 * `relatedPages` are text lists and use the existing case_studies_texts table.
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_case_studies_category" AS ENUM('ai-agents', 'ai-receptionist', 'chatbots', 'gohighlevel', 'automation', 'websites', 'shopify-wordpress', 'other');
  CREATE TYPE "public"."enum__case_studies_v_version_category" AS ENUM('ai-agents', 'ai-receptionist', 'chatbots', 'gohighlevel', 'automation', 'websites', 'shopify-wordpress', 'other');
  CREATE TABLE "case_studies_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "case_studies_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_case_studies_v_version_results" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_case_studies_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "case_studies" ADD COLUMN "category" "enum_case_studies_category";
  ALTER TABLE "case_studies" ADD COLUMN "industry" varchar;
  ALTER TABLE "case_studies" ADD COLUMN "client_approved" boolean DEFAULT false;
  ALTER TABLE "case_studies" ADD COLUMN "problem" jsonb;
  ALTER TABLE "case_studies" ADD COLUMN "solution" jsonb;
  ALTER TABLE "case_studies" ADD COLUMN "timeline" varchar;
  ALTER TABLE "case_studies" ADD COLUMN "quote" varchar;
  ALTER TABLE "case_studies" ADD COLUMN "quote_approved" boolean DEFAULT false;
  ALTER TABLE "case_studies" ADD COLUMN "cover_image_id" integer;
  ALTER TABLE "case_studies" ADD COLUMN "date_published" timestamp(3) with time zone;
  ALTER TABLE "case_studies" ADD COLUMN "date_modified" timestamp(3) with time zone;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_category" "enum__case_studies_v_version_category";
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_industry" varchar;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_client_approved" boolean DEFAULT false;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_problem" jsonb;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_solution" jsonb;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_timeline" varchar;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_quote" varchar;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_quote_approved" boolean DEFAULT false;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_cover_image_id" integer;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_date_published" timestamp(3) with time zone;
  ALTER TABLE "_case_studies_v" ADD COLUMN "version_date_modified" timestamp(3) with time zone;
  ALTER TABLE "case_studies_results" ADD CONSTRAINT "case_studies_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."case_studies"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "case_studies_rels" ADD CONSTRAINT "case_studies_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_version_results" ADD CONSTRAINT "_case_studies_v_version_results_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_case_studies_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_case_studies_v_rels" ADD CONSTRAINT "_case_studies_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "case_studies_results_order_idx" ON "case_studies_results" USING btree ("_order");
  CREATE INDEX "case_studies_results_parent_id_idx" ON "case_studies_results" USING btree ("_parent_id");
  CREATE INDEX "case_studies_rels_order_idx" ON "case_studies_rels" USING btree ("order");
  CREATE INDEX "case_studies_rels_parent_idx" ON "case_studies_rels" USING btree ("parent_id");
  CREATE INDEX "case_studies_rels_path_idx" ON "case_studies_rels" USING btree ("path");
  CREATE INDEX "case_studies_rels_media_id_idx" ON "case_studies_rels" USING btree ("media_id");
  CREATE INDEX "_case_studies_v_version_results_order_idx" ON "_case_studies_v_version_results" USING btree ("_order");
  CREATE INDEX "_case_studies_v_version_results_parent_id_idx" ON "_case_studies_v_version_results" USING btree ("_parent_id");
  CREATE INDEX "_case_studies_v_rels_order_idx" ON "_case_studies_v_rels" USING btree ("order");
  CREATE INDEX "_case_studies_v_rels_parent_idx" ON "_case_studies_v_rels" USING btree ("parent_id");
  CREATE INDEX "_case_studies_v_rels_path_idx" ON "_case_studies_v_rels" USING btree ("path");
  CREATE INDEX "_case_studies_v_rels_media_id_idx" ON "_case_studies_v_rels" USING btree ("media_id");
  ALTER TABLE "case_studies" ADD CONSTRAINT "case_studies_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_case_studies_v" ADD CONSTRAINT "_case_studies_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "case_studies_cover_image_idx" ON "case_studies" USING btree ("cover_image_id");
  CREATE INDEX "_case_studies_v_version_version_cover_image_idx" ON "_case_studies_v" USING btree ("version_cover_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "case_studies_results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "case_studies_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_version_results" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_case_studies_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "case_studies_results" CASCADE;
  DROP TABLE "case_studies_rels" CASCADE;
  DROP TABLE "_case_studies_v_version_results" CASCADE;
  DROP TABLE "_case_studies_v_rels" CASCADE;
  ALTER TABLE "case_studies" DROP CONSTRAINT "case_studies_cover_image_id_media_id_fk";
  
  ALTER TABLE "_case_studies_v" DROP CONSTRAINT "_case_studies_v_version_cover_image_id_media_id_fk";
  
  DROP INDEX "case_studies_cover_image_idx";
  DROP INDEX "_case_studies_v_version_version_cover_image_idx";
  ALTER TABLE "case_studies" DROP COLUMN "category";
  ALTER TABLE "case_studies" DROP COLUMN "industry";
  ALTER TABLE "case_studies" DROP COLUMN "client_approved";
  ALTER TABLE "case_studies" DROP COLUMN "problem";
  ALTER TABLE "case_studies" DROP COLUMN "solution";
  ALTER TABLE "case_studies" DROP COLUMN "timeline";
  ALTER TABLE "case_studies" DROP COLUMN "quote";
  ALTER TABLE "case_studies" DROP COLUMN "quote_approved";
  ALTER TABLE "case_studies" DROP COLUMN "cover_image_id";
  ALTER TABLE "case_studies" DROP COLUMN "date_published";
  ALTER TABLE "case_studies" DROP COLUMN "date_modified";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_category";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_industry";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_client_approved";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_problem";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_solution";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_timeline";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_quote";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_quote_approved";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_cover_image_id";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_date_published";
  ALTER TABLE "_case_studies_v" DROP COLUMN "version_date_modified";
  DROP TYPE "public"."enum_case_studies_category";
  DROP TYPE "public"."enum__case_studies_v_version_category";`)
}
