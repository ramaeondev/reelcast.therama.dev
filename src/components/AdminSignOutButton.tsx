import { useState } from "react";
import { Button } from "@/components/ui/button";
import { logoutAdmin } from "@/lib/admin-auth.functions";

export function AdminSignOutButton() {
  const [pending, setPending] = useState(false);

  async function signOut() {
    setPending(true);
    try {
      await logoutAdmin();
    } finally {
      window.location.assign("/admin/login?redirect=/status");
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={signOut} disabled={pending}>
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}
