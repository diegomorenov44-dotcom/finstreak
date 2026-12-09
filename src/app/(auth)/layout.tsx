import Link from "next/link";
import PieDePagina from "@/components/PieDePagina";
import { Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#1A1A2E] flex flex-col items-center justify-center px-4">
      <Link href="/" className="flex items-center gap-2 mb-10">
        <div className="w-9 h-9 bg-[#00C853] rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-white fill-white" />
        </div>
        <span className="font-display font-bold text-2xl text-white">FinStreak</span>
      </Link>
      {children}
      <div className="mt-8"><PieDePagina oscuro /></div>
    </div>
  );
}
