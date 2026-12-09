CREATE TYPE "public"."platform_audit_outcome" AS ENUM('pending', 'completed', 'unconfirmed');--> statement-breakpoint
CREATE TYPE "public"."platform_user_audit_action" AS ENUM('platform_user.created', 'platform_user.updated', 'platform_user.role_changed', 'platform_user.banned', 'platform_user.unbanned', 'platform_user.session_revoked', 'platform_user.sessions_revoked', 'platform_user.deactivated', 'platform_user.reactivated', 'platform_user.password_reset_requested', 'platform_user.impersonated', 'platform_user.impersonation_stopped');--> statement-breakpoint
CREATE TABLE "platform_user_audit" (
	"id" uuid PRIMARY KEY NOT NULL,
	"action" "platform_user_audit_action" NOT NULL,
	"actor_id" text,
	"target_user_id" text,
	"reason" text NOT NULL,
	"previous_role" text,
	"new_role" text,
	"outcome" "platform_audit_outcome" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP INDEX "store_lifecycle_audit_store_id_idx";--> statement-breakpoint
CREATE INDEX "platform_user_audit_created_idx" ON "platform_user_audit" USING btree ("created_at","id");--> statement-breakpoint
CREATE INDEX "store_lifecycle_audit_store_created_idx" ON "store_lifecycle_audit" USING btree ("store_id","created_at","id");--> statement-breakpoint
CREATE INDEX "store_lifecycle_audit_created_idx" ON "store_lifecycle_audit" USING btree ("created_at","id");