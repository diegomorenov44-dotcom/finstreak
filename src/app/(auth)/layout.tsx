import Link from "next/link";
import Image from "next/image";
import PieDePagina from "@/components/PieDePagina";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-4">
      <Link href="/" className="flex items-center gap-2 mb-10">
        <Image src="/logo-af.svg" alt="" width={40} height={40} className="rounded-xl" priority />
        <span className="leading-tight">
          <span className="block font-display font-bold text-2xl text-white">FinStreak</span>
          <span className="block font-mono text-[9px] uppercase tracking-wider text-gold whitespace-nowrap">de Arquitectura Financiera</span>
        </span>
      </Link>
      {children}
      <div className="mt-8"><PieDePagina oscuro /></div>
    </div>
  );
}
