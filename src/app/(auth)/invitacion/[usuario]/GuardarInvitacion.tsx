"use client";
import { useEffect } from "react";
import { guardarInvitacion } from "@/lib/invitacion";

/** Recuerda la invitación en este navegador para ofrecerla al entrar en la app (tras registrarse o iniciar sesión). */
export default function GuardarInvitacion({ usuario }: { usuario: string }) {
  useEffect(() => { guardarInvitacion(usuario); }, [usuario]);
  return null;
}
