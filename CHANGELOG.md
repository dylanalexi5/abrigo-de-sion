# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Sin publicar]

### Seguridad
- El rol y el id interno del usuario salen de `app_metadata` y el servidor verifica la sesión con `getUser()`; antes un usuario podía cambiar su rol desde el navegador (#6).
- El checkout exige el permiso `ventas.crear` y valida el cuerpo con Zod; un descuento mayor que el total ya no crea ventas con total negativo (#6).
- RLS: la migración 001 corre completa, la auditoría ya no acepta inserciones de usuarios y hay una migración 003 para bases existentes (#6).
- `npm audit` en 0 vulnerabilidades (#4).

### Agregado
- Tests con Vitest, incluidos tests contra PostgreSQL real, y CI en GitHub Actions.
- Licencia MIT.

### Cambiado
- README y ESTADO.md reescritos a partir del código.
- `bcryptjs` pasa a `dependencies`; `npm run lint` usa `eslint .`.
