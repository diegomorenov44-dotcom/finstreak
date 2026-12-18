"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { LayoutDashboard, Map, Calculator, User, LogOut, Users, Sun, Moon, Newspaper } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);


  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const links: { href: string; label: string; icon: typeof Map; tambien?: string[] }[] = [
    { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
    { href: "/ruta", label: "Curso", icon: Map },
    { href: "/calculadoras", label: "Calculadoras", icon: Calculator },
    { href: "/noticias", label: "Explorar", icon: Newspaper, tambien: ["/videos"] },
    { href: "/logros", label: "Comunidad", icon: Users, tambien: ["/friends"] },
    { href: "/profile", label: "Perfil", icon: User },
  ];

  const esActivo = (href: string, tambien: string[] = []) =>
    [href, ...tambien].some((h) => pathname === h || (h !== "/dashboard" && pathname.startsWith(h)));

  const isDark = theme === "dark";

  function toggleTheme() {
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-navy-deep min-h-screen fixed left-0 top-0 p-6 border-r border-white/5">
        <Link href="/dashboard" className="flex items-center gap-2 mb-10">
          <Image src="/logo-af.svg" alt="" width={36} height={36} className="rounded-lg" priority />
          <span className="leading-tight">
            <span className="block font-display font-bold text-xl text-white">FinStreak</span>
            <span className="block font-mono text-[9px] uppercase tracking-wider text-gold whitespace-nowrap">de Arquitectura Financiera</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {links.map(({ href, label, icon: Icon, tambien }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                esActivo(href, tambien)
                  ? "bg-gold/15 text-gold border border-gold/20"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-1">
          {mounted && (
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors w-full"
            >
              {isDark
                ? <Sun className="w-5 h-5 text-yellow-400" />
                : <Moon className="w-5 h-5 text-blue-400" />
              }
              <span className="text-sm font-medium">{isDark ? "Modo claro" : "Modo oscuro"}</span>
            </button>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-red-400 transition-colors rounded-xl hover:bg-red-500/10 w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-navy-deep border-t border-white/10 flex items-center justify-around px-2 py-2 z-50">
        {links.map(({ href, label, icon: Icon, tambien }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors ${
              esActivo(href, tambien) ? "text-gold" : "text-gray-400 hover:text-gray-300"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
        {mounted && (
          <button
            onClick={toggleTheme}
            className="flex flex-col items-center gap-0.5 px-3 py-2 text-gray-400 transition-colors rounded-xl hover:text-yellow-400"
          >
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
            <span className="text-[10px] font-medium">Tema</span>
          </button>
        )}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-3 py-2 text-gray-400 hover:text-red-400 transition-colors rounded-xl"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[10px] font-medium">Salir</span>
        </button>
      </nav>
    </>
  );
}
