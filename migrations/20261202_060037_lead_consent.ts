import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Lead form: "Not sure yet" becomes "Other", "Custom project" is added, and the consent fields are
 * saved on every lead (approved by Nayab 2026-12-02).
 *
 * Payload generated a drop-and-recreate of "enum_leads_service", which fails as soon as one saved
 * lead uses "not-sure". Instead, RENAME VALUE turns every saved "not-sure" lead into "other" in
 * place (the closest meaning, Nayab's decision) and ADD VALUE adds "custom-project". No column is
 * rewritten. The rename runs only while "not-sure" exists, so up → down → up works (down keeps
 * the enum). Leads saved before this change keep consent = false: there is no record of consent.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN
    IF EXISTS (
      SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'enum_leads_service' AND e.enumlabel = 'not-sure'
    ) THEN
      ALTER TYPE "public"."enum_leads_service" RENAME VALUE 'not-sure' TO 'other';
    END IF;
  END $$;
  ALTER TYPE "public"."enum_leads_service" ADD VALUE IF NOT EXISTS 'custom-project' BEFORE 'other';
  ALTER TABLE "leads" ADD COLUMN "consent" boolean DEFAULT false NOT NULL;
  ALTER TABLE "leads" ADD COLUMN "sms_consent" boolean DEFAULT false;
  ALTER TABLE "leads" ADD COLUMN "consent_at" timestamp(3) with time zone;`)
}

/**
 * Drops the consent columns. The enum is left as it is: PostgreSQL cannot drop "custom-project",
 * and renaming "other" back to "not-sure" would relabel leads that really chose "Other".
 */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "leads" DROP COLUMN "consent";
  ALTER TABLE "leads" DROP COLUMN "sms_consent";
  ALTER TABLE "leads" DROP COLUMN "consent_at";`)
}
