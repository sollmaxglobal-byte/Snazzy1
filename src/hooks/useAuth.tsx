import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { isAlwaysAdminEmail } from "@/lib/admin-emails";
import { ensureAdminRole } from "@/lib/ensure-admin.functions";

type AuthCtx = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  user: null,
  session: null,
  loading: true,
  isAdmin: false,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkSuspended(uid: string) {
      const { data } = await supabase
        .from("profiles")
        .select("is_suspended")
        .eq("id", uid)
        .maybeSingle();
      if ((data as { is_suspended?: boolean } | null)?.is_suspended) {
        await supabase.auth.signOut();
        if (typeof window !== "undefined") {
          alert("Your account has been suspended. Please contact support.");
        }
        return true;
      }
      return false;
    }

    async function resolveAdmin(s: Session) {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", s.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (data) {
        setIsAdmin(true);
        return;
      }

      setIsAdmin(false);
      if (!isAlwaysAdminEmail(s.user.email)) return;

      // Allowlisted accounts created before their email was allowlisted are
      // granted the role here, then recognised as admin on this same load.
      try {
        const result = await ensureAdminRole({ data: { accessToken: s.access_token } });
        setIsAdmin(!!result?.admin);
      } catch (error) {
        console.error("[auth] could not ensure admin role", error);
      }
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        setTimeout(async () => {
          if (await checkSuspended(s.user.id)) return;
          await resolveAdmin(s);
        }, 0);
      } else {
        setIsAdmin(false);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
      if (s?.user) {
        if (await checkSuspended(s.user.id)) return;
        await resolveAdmin(s);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <Ctx.Provider
      value={{
        user,
        session,
        loading,
        isAdmin,
        signOut: async () => {
          await supabase.auth.signOut();
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
