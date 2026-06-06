import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { sendOtpFn, verifyOtpFn } from "@/rpc";

const AUTH_KEY = "hon_auth_v1";

export interface User {
  id: string;
  name: string;
  phone: string;
}

interface Stored {
  user: User;
  token: string;
}

interface AuthCtx {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  /** Request an OTP via the backend. Returns devOtp only outside production. */
  sendOtp: (phone: string) => Promise<{ ok: boolean; devOtp?: string; error?: string }>;
  /** Verify the OTP via the backend; logs in on success. */
  verify: (phone: string, code: string, name?: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) {
        const s = JSON.parse(raw) as Stored;
        setUser(s.user);
        setToken(s.token);
      }
    } catch {}
  }, []);

  const persist = (s: Stored | null) => {
    if (s) localStorage.setItem(AUTH_KEY, JSON.stringify(s));
    else localStorage.removeItem(AUTH_KEY);
    setUser(s?.user ?? null);
    setToken(s?.token ?? null);
  };

  const sendOtp = useCallback(async (phone: string) => {
    try {
      return await sendOtpFn({ data: { phone } });
    } catch {
      return { ok: false, error: "Network error. Please try again." };
    }
  }, []);

  const verify = useCallback(async (phone: string, code: string, name?: string) => {
    try {
      // A referral code captured from a ?ref= link rewards both sides on first sign-up
      let refCode: string | undefined;
      try {
        refCode = localStorage.getItem("hon_ref") || undefined;
      } catch {
        /* ignore */
      }
      const res = await verifyOtpFn({ data: { phone, code, name, refCode } });
      if (res.ok && res.token && res.user) {
        persist({ user: res.user, token: res.token });
        try {
          localStorage.removeItem("hon_ref");
        } catch {
          /* ignore */
        }
        return { ok: true };
      }
      return { ok: false, error: res.error ?? "Verification failed" };
    } catch {
      return { ok: false, error: "Network error. Please try again." };
    }
  }, []);

  const logout = useCallback(() => persist(null), []);

  return (
    <AuthContext.Provider value={{ user, token, isLoggedIn: !!user, sendOtp, verify, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
};
