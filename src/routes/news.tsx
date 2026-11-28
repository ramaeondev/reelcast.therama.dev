import { createFileRoute, redirect } from "@tanstack/react-router";

// Old address of the Articles page; keep links to it working.
export const Route = createFileRoute("/news")({
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/", search, statusCode: 301 });
  },
});
