import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { isAlwaysAdminEmail } from "@/lib/admin-emails";

/**
 * Grants the admin role to an allowlisted account that already exists.
 * Registration covers new accounts; this covers accounts created before their
 * email was allowlisted. The email comes from the verified access token, never
 * from the request body.
 */
export const ensureAdminRole = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ accessToken: z.string().min(1) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: verified, error } = await supabaseAdmin.auth.getUser(data.accessToken);
    const user = verified?.user;
    if (error || !user || !isAlwaysAdminEmail(user.email)) return { admin: false };

    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: user.id, role: "admin" });

    // 23505 = the account already holds the admin role.
    if (roleError && roleError.code !== "23505") {
      console.error("[ensure-admin] could not grant admin role", roleError.message);
      return { admin: false };
    }

    return { admin: true };
  });
