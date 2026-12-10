import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const requestSchema = z.object({
  service: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional(),
  state: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
});

// Public form endpoints: validated input, insert-only, never return stored data.
export const submitServiceRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => requestSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("service_requests").insert({
      service: data.service,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      state: data.state || null,
      message: data.message || null,
    });
    if (error) {
      console.error("service_requests insert failed", error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });

const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  source: z.string().trim().max(80).optional(),
});

export const subscribeNewsletter = createServerFn({ method: "POST" })
  .inputValidator((d) => newsletterSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("newsletter_signups")
      .upsert(
        { email: data.email, source: data.source || null },
        { onConflict: "email", ignoreDuplicates: true },
      );
    if (error) {
      console.error("newsletter_signups insert failed", error.message);
      return { ok: false as const };
    }
    return { ok: true as const };
  });
