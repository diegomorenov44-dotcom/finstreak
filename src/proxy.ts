import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { demoActivo } from "@/lib/supabase/demo";

export async function proxy(request: NextRequest) {
  // Modo demo local: hay un usuario inventado con sesión, sin pasar por Supabase.
  if (demoActivo(request.headers.get("host"))) {
    const p = request.nextUrl.pathname;
    if (p.startsWith("/login") || p.startsWith("/register")) return NextResponse.redirect(new URL("/dashboard", request.url));
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/register");

  // Públicas a propósito (no van aquí): /privacidad, /eliminar-cuenta (URL de Google Play) y /cuenta-eliminada.
  const isProtectedPage =
    request.nextUrl.pathname.startsWith("/dashboard") ||
    request.nextUrl.pathname.startsWith("/challenge") ||
    request.nextUrl.pathname.startsWith("/profile") ||
    request.nextUrl.pathname.startsWith("/ruta") ||
    request.nextUrl.pathname.startsWith("/repaso") ||
    request.nextUrl.pathname.startsWith("/calculadoras") ||
    request.nextUrl.pathname.startsWith("/noticias") ||
    request.nextUrl.pathname.startsWith("/videos") ||
    request.nextUrl.pathname.startsWith("/logros") ||
    (request.nextUrl.pathname.startsWith("/diploma") && !request.nextUrl.pathname.startsWith("/diploma/muestra"));

  if (!user && isProtectedPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!\\.well-known|_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|offline.html|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
