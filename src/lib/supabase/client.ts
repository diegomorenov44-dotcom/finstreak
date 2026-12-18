import { createBrowserClient } from "@supabase/ssr";
import { crearClienteDemo, demoActivo } from "./demo";

function clienteReal() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export function createClient() {
  // Modo demo local (solo localhost + NEXT_PUBLIC_DEMO_LOCAL=1): datos inventados, sin tocar Supabase.
  if (demoActivo()) return crearClienteDemo() as unknown as ReturnType<typeof clienteReal>;
  return clienteReal();
}
