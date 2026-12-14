-- DT-20: la RPC dejaba que cualquiera con la clave pública averiguara si un correo tiene una cuenta
-- activa (enumeración de correos). El frontend ya no la llama: la pantalla de recuperación pide el
-- enlace directo a Auth y responde con el mismo texto exista o no el correo.
-- Se elimina la función en lugar de solo quitar el grant, para que no quede expuesta por error.
drop function if exists public.correo_habilitado_para_recuperacion(text);

notify pgrst, 'reload schema';
