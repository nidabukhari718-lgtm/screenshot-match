import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { submitServiceRequest, subscribeNewsletter } from "@/lib/leads.functions";
import { US_STATES } from "@/lib/us-states";
import { useUsState } from "@/lib/state-context";
import { cn } from "@/lib/utils";

const field =
  "min-h-12 w-full rounded-xl border border-input bg-card px-4 text-base text-foreground placeholder:text-muted-foreground";

export function NewsletterForm({ source, dark }: { source: string; dark?: boolean }) {
  const subscribe = useServerFn(subscribeNewsletter);
  const [email, setEmail] = useState("");
  const m = useMutation({ mutationFn: (value: string) => subscribe({ data: { email: value, source } }) });
  const done = m.data?.ok === true;
  const failed = m.isError || m.data?.ok === false;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    m.mutate(email);
  };

  if (done) {
    return (
      <p role="status" className={cn("flex items-center gap-2 font-medium", dark ? "text-on-navy" : "text-foreground")}>
        <CheckCircle2 className="size-5 text-positive" aria-hidden="true" /> You are on the list.
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
      <label className="sr-only" htmlFor={`nl-${source}`}>
        Email address
      </label>
      <input
        id={`nl-${source}`}
        type="email"
        required
        maxLength={255}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        autoComplete="email"
        className={cn(field, "sm:flex-1")}
      />
      <Button type="submit" variant="gold" size="pill" disabled={m.isPending}>
        {m.isPending ? "Joining…" : "Subscribe"}
      </Button>
      {failed && (
        <p role="alert" className={cn("text-sm sm:basis-full", dark ? "text-warning" : "text-negative")}>
          That did not go through. Please check your email and try again.
        </p>
      )}
    </form>
  );
}

export function RequestForm({ service, label, messageHint }: { service: string; label: string; messageHint: string }) {
  const submit = useServerFn(submitServiceRequest);
  const { state } = useUsState();
  const [form, setForm] = useState({ name: "", email: "", phone: "", state: "", message: "" });
  const m = useMutation({
    mutationFn: () => {
      const st = form.state || state?.code || "";
      return submit({
        data: {
          service,
          name: form.name,
          email: form.email,
          ...(form.phone ? { phone: form.phone } : {}),
          ...(st ? { state: st } : {}),
          ...(form.message ? { message: form.message } : {}),
        },
      });
    },
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  if (m.data?.ok) {
    return (
      <div role="status" className="rounded-2xl bg-accent p-6">
        <p className="flex items-center gap-2 font-display text-lg font-semibold">
          <CheckCircle2 className="size-5 text-positive-strong" aria-hidden="true" /> Request received
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Thanks, {form.name.split(" ")[0]}. We have your details and will reply by email.</p>
      </div>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
      className="grid gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Full name
          <input required maxLength={120} value={form.name} onChange={set("name")} autoComplete="name" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Email
          <input required type="email" maxLength={255} value={form.email} onChange={set("email")} autoComplete="email" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Phone (optional)
          <input type="tel" maxLength={40} value={form.phone} onChange={set("phone")} autoComplete="tel" className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          State
          <select value={form.state || state?.code || ""} onChange={set("state")} className={field}>
            <option value="">Select a state</option>
            {US_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        Details
        <textarea rows={4} maxLength={2000} value={form.message} onChange={set("message")} placeholder={messageHint} className={cn(field, "py-3")} />
      </label>
      {(m.isError || m.data?.ok === false) && (
        <p role="alert" className="text-sm font-medium text-negative">
          We could not send your request. Please check the form and try again.
        </p>
      )}
      <Button type="submit" variant="gold" size="pill" disabled={m.isPending} className="justify-self-start">
        {m.isPending ? "Sending…" : label}
      </Button>
    </form>
  );
}
