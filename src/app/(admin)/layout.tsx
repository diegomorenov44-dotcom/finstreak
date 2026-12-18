import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, BookOpen, Tag, Zap, LogOut, Medal } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, full_name")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/dashboard");

  // Pendiente de moderar en el muro de logros (fotos sin revisar y denuncias abiertas).
  const [{ count: fotos }, { count: denuncias }] = await Promise.all([
    supabase.from("logros").select("id", { count: "exact", head: true }).eq("foto_estado", "pendiente"),
    supabase.from("denuncias").select("id", { count: "exact", head: true }).eq("resuelta", false),
  ]);
  const porModerar = (fotos ?? 0) + (denuncias ?? 0);

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-60 bg-navy min-h-screen fixed left-0 top-0 flex flex-col p-5">
        <Link href="/admin" className="flex items-center gap-2 mb-8">
          <div className="w-7 h-7 bg-accent-solid rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-display font-bold text-white text-lg">Admin</span>
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {[
            { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
            { href: "/admin/challenges", label: "Retos", icon: BookOpen },
            { href: "/admin/categories", label: "Categorías", icon: Tag },
            { href: "/admin/logros", label: "Muro de logros", icon: Medal },
          ].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium"
            >
              <Icon className="w-4 h-4" />
              {label}
              {href === "/admin/logros" && porModerar > 0 && (
                <span className="ml-auto rounded-full bg-red-500 text-white text-xs font-bold px-2 py-0.5" aria-label={`${porModerar} por moderar`}>
                  {porModerar}
                </span>
              )}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 pt-4">
          <p className="text-gray-500 text-xs mb-3 px-3">{profile.full_name}</p>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors text-sm"
          >
            <LogOut className="w-4 h-4" />
            Volver a la app
          </Link>
        </div>
      </aside>

      <main className="ml-60 flex-1 p-8">{children}</main>
    </div>
  );
}
