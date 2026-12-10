import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export function RouteNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">We could not find that page</h1>
      <p className="mt-3 text-muted-foreground">It may have moved. Try the tool directory or search from the top of the page.</p>
      <Button asChild variant="gold" size="pill" className="mt-6">
        <Link to="/tools">Browse all tools</Link>
      </Button>
    </div>
  );
}

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">This page did not load</h1>
      <p className="mt-3 text-muted-foreground">Something went wrong on our end. Please try again.</p>
      <Button
        variant="gold"
        size="pill"
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}
