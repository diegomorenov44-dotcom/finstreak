This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:8512](http://localhost:8512) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## App instalable

FinStreak es una PWA: se instala gratis desde el navegador, sin tienda.
- **Android (Chrome):** abre la web, pulsa «Instalar app» (o menú ⋮ → Instalar aplicación).
- **iPhone (Safari):** abre la web, pulsa Compartir → Añadir a pantalla de inicio.
- Se abre a pantalla completa, con su icono y sin barra del navegador.
- Sin conexión muestra una pantalla de aviso en español; tus lecciones se guardarán cuando vuelvas.
- Se actualiza sola: la versión nueva se activa al volver a abrir la app.
- Si ya está instalada, el botón desaparece; si lo descartas, no vuelve a salir en ese navegador.

Notas técnicas: `src/app/manifest.ts`, `public/sw.js` (se registra solo en producción; sube `VERSION` si cambias el SW), `public/offline.html`, iconos con `node scripts/generar-iconos.mjs`. El SW no cachea Supabase, `/api` ni HTML con sesión.

### Notificaciones de racha (preparadas, desactivadas)
No se piden permisos todavía. Faltaría: claves VAPID (variables de entorno), tabla en Supabase para guardar las suscripciones push, un endpoint de servidor que las registre y envíe (web-push), un manejador `push`/`notificationclick` en `sw.js`, una tarea programada diaria que avise a quien no haya completado su racha, y un botón en Perfil que pida el permiso.

## Newsletter y correo de bienvenida

- **Consentimiento:** la casilla de `/register` va sin marcar. El opt-in viaja en `options.data.newsletter_optin` del signUp y se copia a `profiles` con el trigger. Si el SQL no está aplicado, el registro funciona igual y el opt-in queda en los metadatos de `auth.users`. El interruptor de `/profile` necesita las columnas (si no, muestra un error). Texto y versión: `src/lib/newsletter.ts` (si cambias el texto, sube `NEWSLETTER_TEXTO_VERSION`).
- **SQL (sin aplicar):** pega `supabase/newsletter-consentimiento.sql` en Supabase → SQL Editor, después de `seguridad-xp.sql`. Añade las columnas, el GRANT y adapta `handle_new_user`; recupera además los opt-in de metadatos de quien ya se registró.
- **Sincronizar con MailerLite (pendiente, cuando haya dominio):** `newsletter_optin = true AND newsletter_sincronizado = false` → alta; `newsletter_optin = false AND newsletter_sincronizado = false` → baja. Después se marca `newsletter_sincronizado = true` desde el servidor.
- **Plantilla de bienvenida:** Supabase → Authentication → Email Templates → **Confirm signup**. Pega el contenido de `supabase/plantilla-bienvenida.html` en el cuerpo, pon el asunto «Bienvenido a FinStreak: confirma tu cuenta» y guarda. Ahí debe seguir `{{ .ConfirmationURL }}`.
- **Límite de envío:** el SMTP integrado de Supabase es solo para pruebas: unos 2 correos por hora (cifra de la documentación a fecha de hoy; compruébala), solo a miembros del equipo del proyecto y sin garantía de entrega. Para registrar a público real hace falta un SMTP propio (Authentication → SMTP Settings) con dominio verificado.
