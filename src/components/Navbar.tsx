"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";
import { LayoutDashboard, Map, Calculator, User, LogOut, Zap, Users, Sun, Moon } from "lucide-react";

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

  const links = [
    { href: "/dashboard", label: "Inicio", icon: LayoutDashboard },
    { href: "/ruta", label: "Curso", icon: Map },
    { href: "/calculadoras", label: "Calculadoras", icon: Calculator },
    { href: "/friends", label: "Amigos", icon: Users },
    { href: "/profile", label: "Perfil", icon: User },
  ];

  const isDark = theme === "dark";

  function toggleTheme() {
    setTheme(isDark ? "light" : "dark");
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-[#0d1117] min-h-screen fixed left-0 top-0 p-6 border-r border-white/5">
        <Link href="/dashboard" className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 bg-[#00C853] rounded-lg flex items-center justify-center shadow-lg shadow-[#00C853]/30">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-display font-bold text-xl text-white">FinStreak</span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
                pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
                  ? "bg-[#00C853]/15 text-[#00C853] border border-[#00C853]/20"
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
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0d1117] border-t border-white/10 flex items-center justify-around px-2 py-2 z-50">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-colors ${
              pathname === href ? "text-[#00C853]" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        ))}
        {mounted && (
          <button
            onClick={toggleTheme}
            className="flex flex-col items-center gap-0.5 px-3 py-2 text-gray-500 transition-colors rounded-xl hover:text-yellow-400"
          >
            {isDark ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-blue-400" />}
            <span className="text-[10px] font-medium">Tema</span>
          </button>
        )}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-3 py-2 text-gray-500 hover:text-red-400 transition-colors rounded-xl"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[10px] font-medium">Salir</span>
        </button>
      </nav>
    </>
  );
}
