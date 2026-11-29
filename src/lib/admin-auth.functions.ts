import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  clearAdminSession,
  createAdminSession,
  isAdminLoginConfigured,
  isAdminSessionValid,
  verifyAdminCredentials,
} from "./admin-session.server";

const LoginInput = z.object({
  username: z.string().max(128),
  password: z.string().max(1024),
});

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => ({
  configured: isAdminLoginConfigured(),
  authenticated: await isAdminSessionValid(),
}));

export const loginAdmin = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => LoginInput.parse(data))
  .handler(async ({ data }) => {
    if (!isAdminLoginConfigured()) {
      return {
        ok: false,
        error:
          "Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET.",
      };
    }
    if (!verifyAdminCredentials(data.username, data.password)) {
      return { ok: false, error: "Invalid username or password." };
    }
    await createAdminSession();
    return { ok: true };
  });

export const logoutAdmin = createServerFn({ method: "POST" }).handler(() => {
  clearAdminSession();
  return { ok: true };
});
