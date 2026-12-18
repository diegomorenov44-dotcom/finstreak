-- =============================================
-- FINSTREAK: Muro de logros (decisión de Diego, 2026-12-18)
--   · Solo lo ven los amigos aceptados (y no si hay un bloqueo entre los dos).
--   · Foto opcional, que nadie más ve hasta que un admin la aprueba.
--   · Sin comentarios: solo reacciones (aplauso, fuego, fuerza).
--   · Denunciar y bloquear; con 2 denuncias de personas distintas el logro se oculta solo.
-- APLICADO en Supabase (proyecto finstreak) el 2026-12-18 y comprobado (4 tablas, 13 políticas, 3 de Storage, bucket privado 1 MB).
-- Es idempotente: se puede ejecutar más de una vez.
-- Requiere public.is_admin() (fix-admin.sql) y friendships (friends.sql).
-- =============================================

-- ---------- Funciones auxiliares (SECURITY DEFINER para no depender de las políticas de friendships) ----------

CREATE OR REPLACE FUNCTION public.son_amigos(a uuid, b uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM friendships
    WHERE status = 'accepted'
      AND ((user_id = a AND friend_id = b) OR (user_id = b AND friend_id = a))
  )
$$;

CREATE TABLE IF NOT EXISTS public.bloqueos (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  bloqueado_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, bloqueado_id),
  CHECK (user_id <> bloqueado_id)
);

CREATE OR REPLACE FUNCTION public.hay_bloqueo(a uuid, b uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM bloqueos
    WHERE (user_id = a AND bloqueado_id = b) OR (user_id = b AND bloqueado_id = a)
  )
$$;

-- ¿Puede el usuario actual ver lo que publica «autor»?
CREATE OR REPLACE FUNCTION public.puede_ver_logros_de(autor uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public AS $$
  SELECT auth.uid() IS NOT NULL AND (
    autor = auth.uid()
    OR (public.son_amigos(auth.uid(), autor) AND NOT public.hay_bloqueo(auth.uid(), autor))
  )
$$;

-- ---------- Logros ----------

CREATE TABLE IF NOT EXISTS public.logros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('modulo', 'racha', 'reto', 'objetivo')),
  titulo TEXT NOT NULL CHECK (char_length(titulo) BETWEEN 3 AND 80),
  texto TEXT CHECK (texto IS NULL OR char_length(texto) <= 280),
  foto_path TEXT,
  foto_estado TEXT NOT NULL DEFAULT 'sin' CHECK (foto_estado IN ('sin', 'pendiente', 'aprobada', 'rechazada')),
  oculto BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS logros_user_fecha ON public.logros (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS logros_pendientes ON public.logros (foto_estado) WHERE foto_estado = 'pendiente';

-- Al publicar, el usuario no decide el estado de la foto ni si está oculto: lo fija la base de datos.
-- La foto tiene que estar en la carpeta del propio usuario.
CREATE OR REPLACE FUNCTION public.logros_al_insertar()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.user_id := auth.uid();
  NEW.oculto := false;
  NEW.created_at := NOW();
  IF NEW.foto_path IS NULL THEN
    NEW.foto_estado := 'sin';
  ELSE
    IF split_part(NEW.foto_path, '/', 1) <> auth.uid()::text THEN
      RAISE EXCEPTION 'foto fuera de tu carpeta';
    END IF;
    NEW.foto_estado := 'pendiente';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS logros_al_insertar ON public.logros;
CREATE TRIGGER logros_al_insertar BEFORE INSERT ON public.logros
  FOR EACH ROW EXECUTE FUNCTION public.logros_al_insertar();

-- Límite anti-abuso: 10 logros al día por usuario.
CREATE OR REPLACE FUNCTION public.logros_limite_diario()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM logros WHERE user_id = auth.uid() AND created_at > NOW() - interval '1 day') >= 10 THEN
    RAISE EXCEPTION 'limite diario de logros';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS logros_limite_diario ON public.logros;
CREATE TRIGGER logros_limite_diario BEFORE INSERT ON public.logros
  FOR EACH ROW EXECUTE FUNCTION public.logros_limite_diario();

ALTER TABLE public.logros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver logros" ON public.logros;
CREATE POLICY "Ver logros" ON public.logros FOR SELECT USING (
  user_id = auth.uid()
  OR public.is_admin()
  OR (NOT oculto AND public.puede_ver_logros_de(user_id))
);

DROP POLICY IF EXISTS "Publicar mis logros" ON public.logros;
CREATE POLICY "Publicar mis logros" ON public.logros FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Borrar mis logros" ON public.logros;
CREATE POLICY "Borrar mis logros" ON public.logros FOR DELETE USING (user_id = auth.uid() OR public.is_admin());

-- Solo los admins cambian un logro (aprobar o rechazar la foto, ocultar o mostrar).
DROP POLICY IF EXISTS "Admins moderan logros" ON public.logros;
CREATE POLICY "Admins moderan logros" ON public.logros FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------- Reacciones ----------

CREATE TABLE IF NOT EXISTS public.logro_reacciones (
  logro_id UUID NOT NULL REFERENCES public.logros(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('aplauso', 'fuego', 'fuerza')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (logro_id, user_id, tipo)
);
ALTER TABLE public.logro_reacciones ENABLE ROW LEVEL SECURITY;

-- Se ven y se dan solo sobre logros que el usuario puede ver (la subconsulta pasa por la RLS de logros).
DROP POLICY IF EXISTS "Ver reacciones" ON public.logro_reacciones;
CREATE POLICY "Ver reacciones" ON public.logro_reacciones FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.logros l WHERE l.id = logro_id));

DROP POLICY IF EXISTS "Reaccionar" ON public.logro_reacciones;
CREATE POLICY "Reaccionar" ON public.logro_reacciones FOR INSERT
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.logros l WHERE l.id = logro_id AND NOT l.oculto));

DROP POLICY IF EXISTS "Quitar mi reaccion" ON public.logro_reacciones;
CREATE POLICY "Quitar mi reaccion" ON public.logro_reacciones FOR DELETE USING (user_id = auth.uid());

-- ---------- Bloqueos ----------

ALTER TABLE public.bloqueos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Mis bloqueos" ON public.bloqueos;
CREATE POLICY "Mis bloqueos" ON public.bloqueos FOR SELECT USING (user_id = auth.uid());
DROP POLICY IF EXISTS "Bloquear" ON public.bloqueos;
CREATE POLICY "Bloquear" ON public.bloqueos FOR INSERT WITH CHECK (user_id = auth.uid());
DROP POLICY IF EXISTS "Desbloquear" ON public.bloqueos;
CREATE POLICY "Desbloquear" ON public.bloqueos FOR DELETE USING (user_id = auth.uid());

-- ---------- Denuncias ----------

CREATE TABLE IF NOT EXISTS public.denuncias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  logro_id UUID NOT NULL REFERENCES public.logros(id) ON DELETE CASCADE,
  denunciante UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  motivo TEXT NOT NULL CHECK (motivo IN ('inapropiado', 'datos_personales', 'acoso', 'spam', 'otro')),
  resuelta BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (logro_id, denunciante)
);
ALTER TABLE public.denuncias ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Denunciar" ON public.denuncias;
CREATE POLICY "Denunciar" ON public.denuncias FOR INSERT
  WITH CHECK (denunciante = auth.uid() AND EXISTS (SELECT 1 FROM public.logros l WHERE l.id = logro_id));
DROP POLICY IF EXISTS "Admins ven denuncias" ON public.denuncias;
CREATE POLICY "Admins ven denuncias" ON public.denuncias FOR SELECT USING (public.is_admin());
DROP POLICY IF EXISTS "Admins resuelven denuncias" ON public.denuncias;
CREATE POLICY "Admins resuelven denuncias" ON public.denuncias FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Con 2 denuncias de personas distintas, el logro se oculta hasta que un admin lo revise.
CREATE OR REPLACE FUNCTION public.denuncias_ocultar()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (SELECT count(*) FROM denuncias WHERE logro_id = NEW.logro_id AND NOT resuelta) >= 2 THEN
    UPDATE logros SET oculto = true WHERE id = NEW.logro_id;
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS denuncias_ocultar ON public.denuncias;
CREATE TRIGGER denuncias_ocultar AFTER INSERT ON public.denuncias
  FOR EACH ROW EXECUTE FUNCTION public.denuncias_ocultar();

-- ---------- Fotos (Storage, bucket privado) ----------
-- Ruta: <user_id>/<uuid>.webp. Máx. 1 MB, solo webp/jpeg (la app las reduce y quita los metadatos GPS antes de subir).

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('logros', 'logros', false, 1048576, ARRAY['image/webp', 'image/jpeg'])
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 1048576, allowed_mime_types = ARRAY['image/webp', 'image/jpeg'];

DROP POLICY IF EXISTS "logros: subir a mi carpeta" ON storage.objects;
CREATE POLICY "logros: subir a mi carpeta" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'logros' AND (storage.foldername(name))[1] = auth.uid()::text);

-- La foto la ven: su autor, los admins y, SOLO si está aprobada, los amigos que pueden ver el logro.
DROP POLICY IF EXISTS "logros: ver fotos" ON storage.objects;
CREATE POLICY "logros: ver fotos" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'logros' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
      OR EXISTS (
        SELECT 1 FROM public.logros l
        WHERE l.foto_path = name AND l.foto_estado = 'aprobada' AND NOT l.oculto
          AND public.puede_ver_logros_de(l.user_id)
      )
    )
  );

DROP POLICY IF EXISTS "logros: borrar mis fotos" ON storage.objects;
CREATE POLICY "logros: borrar mis fotos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'logros' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin()));

-- ---------- Permisos de las funciones ----------
REVOKE ALL ON FUNCTION public.son_amigos(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.hay_bloqueo(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.puede_ver_logros_de(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.son_amigos(uuid, uuid) FROM authenticated;  -- solo por dentro (no sondear amistades ajenas)
REVOKE ALL ON FUNCTION public.hay_bloqueo(uuid, uuid) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.puede_ver_logros_de(uuid) TO authenticated;

-- Borrado de cuenta: logros, reacciones, bloqueos y denuncias caen en cascada al borrar el perfil.
-- Las FOTOS no: Supabase no deja borrar storage.objects desde SQL. Las borra la app
-- (components/EliminarCuenta.tsx) con la API de Storage justo antes de llamar a eliminar_mi_cuenta().
