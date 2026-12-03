CREATE INDEX "account_user_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "calculation_log_user_idx" ON "calculation_log" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "session_user_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "session_ip_idx" ON "session" USING btree ("ip_address");--> statement-breakpoint
CREATE INDEX "user_created_idx" ON "user" USING btree ("created_at");