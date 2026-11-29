import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdminSession, loginAdmin } from "@/lib/admin-auth.functions";

export const Route = createFileRoute("/admin/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect:
      typeof search.redirect === "string" &&
      search.redirect.startsWith("/") &&
      !search.redirect.startsWith("//") &&
      !search.redirect.includes("\\")
        ? search.redirect
        : "/status",
  }),
  loader: () => getAdminSession(),
  head: () => ({
    meta: [{ title: "Admin login — Reelcast" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { configured } = Route.useLoaderData();
  const { redirect: destination } = Route.useSearch();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await loginAdmin({ data: { username, password } });
      if (!result.ok) {
        setError(result.error ?? "Sign in failed.");
        return;
      }
      window.location.assign(destination);
    } catch {
      setError("Unable to sign in right now. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <section className="w-full rounded-xl border bg-card p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold">Status page login</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to view Reelcast operations and OTT ingest status.
        </p>

        {!configured ? (
          <p
            role="alert"
            className="mt-5 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm"
          >
            Admin login is unavailable until the server has ADMIN_USERNAME, ADMIN_PASSWORD, and a
            32-character ADMIN_SESSION_SECRET configured.
          </p>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={submit}>
            <label className="block space-y-1.5 text-sm font-medium">
              <span>Username</span>
              <Input
                autoComplete="username"
                name="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label className="block space-y-1.5 text-sm font-medium">
              <span>Password</span>
              <Input
                autoComplete="current-password"
                name="password"
                required
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && (
              <p
                role="alert"
                className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm"
              >
                {error}
              </p>
            )}
            <Button className="w-full" disabled={pending} type="submit">
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
