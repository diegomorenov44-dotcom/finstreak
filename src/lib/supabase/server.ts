import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { crearClienteDemo, demoActivo } from "./demo";

async function clienteReal() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {}
        },
      },
    }
  );
}

export async function createClient() {
  // Modo demo local (solo localhost + NEXT_PUBLIC_DEMO_LOCAL=1): datos inventados, sin tocar Supabase.
  if (process.env.NEXT_PUBLIC_DEMO_LOCAL === "1" && demoActivo((await headers()).get("host"))) {
    return crearClienteDemo() as unknown as Awaited<ReturnType<typeof clienteReal>>;
  }
  return clienteReal();
}
