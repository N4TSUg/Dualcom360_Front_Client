# Manual Técnico de Despliegue, Seguridad HTTP y Rollback — `Dualcom360_Front_Client`

Este documento describe el procedimiento técnico estándar para compilar, publicar, verificar y revertir el portal estático corporativo (P0) de **DUALCOM INGENIEROS S.R.L.** una vez que Gerencia autorice formalmente el alojamiento y el dominio definitivo.

> **Nota operativa:** este repositorio genera un sitio **100 % estático (`output: 'static'`)**. No requiere servidor Node.js en tiempo de ejecución ni base de datos en producción.

---

## 1. Parámetros de compilación (build)

| Parámetro                                   | Valor recomendado                                                 |
| :------------------------------------------ | :---------------------------------------------------------------- |
| **Versión de Node.js**                      | `22 LTS` (`>= 22.22.0`)                                           |
| **Comando de instalación**                  | `npm ci`                                                          |
| **Comando de compilación**                  | `npm run build:deploy`                                            |
| **Directorio de salida**                    | `dist`                                                            |
| **Rama de producción**                      | `main` (tras aprobación e integración controlada desde `develop`) |
| **Rama de preproducción (preview/staging)** | `develop` (siempre con `PUBLIC_ALLOW_INDEXING=false`)             |

El script `npm run build:deploy` fuerza `PUBLIC_DISABLE_DEMO=true` y `PUBLIC_DEPLOY_TARGET=release`, generando exactamente `17` páginas HTML estáticas y excluyendo `/demo-componentes`.

---

## 2. Variables de entorno por ambiente

Todas las variables son públicas (`PUBLIC_*`). **Nunca configurar secretos, tokens privados ni credenciales en estas variables.**

| Variable                 | Preproducción (`develop` / Preview) | Producción (`main`, tras aprobación final)                                        |
| :----------------------- | :---------------------------------- | :-------------------------------------------------------------------------------- |
| `PUBLIC_DISABLE_DEMO`    | `true`                              | `true`                                                                            |
| `PUBLIC_DEPLOY_TARGET`   | `release`                           | `release`                                                                         |
| `PUBLIC_ALLOW_INDEXING`  | `false` (**obligatorio**)           | `true` _(solo tras autorización formal de lanzamiento)_                           |
| `PUBLIC_ENABLE_HSTS`     | `false` (**obligatorio**)           | `true` _(solo tras verificar HTTPS en dominio propio; sin `preload`)_             |
| `PUBLIC_SITE_URL`        | _(vacío)_                           | `https://<dominio-oficial-confirmado>` (sin `/` final)                            |
| `PUBLIC_WHATSAPP_NUMBER` | `51944326402`                       | `51944326402`                                                                     |
| `PUBLIC_COMPANY_RUC`     | `20604438901`                       | `20604438901`                                                                     |
| `PUBLIC_LEGAL_ADDRESS`   | _(vacío o confirmado)_              | Domicilio legal confirmado por Gerencia                                           |
| `PUBLIC_BUSINESS_HOURS`  | _(vacío o confirmado)_              | Horario confirmado por Gerencia                                                   |
| `PUBLIC_BROCHURE_URL`    | _(vacío hasta aprobar PDF)_         | `/docs/portafolio-dualcom.pdf` _(solo si el PDF está aprobado en `public/docs/`)_ |
| `PUBLIC_SOCIAL_*`        | _(vacío o confirmadas)_             | URLs oficiales verificadas                                                        |

> **Doble protección SEO:** `sitemap-index.xml` / `sitemap-0.xml`, `<link rel="canonical">` y `Allow: /` en `robots.txt` se activan **únicamente** cuando tanto `PUBLIC_ALLOW_INDEXING=true` como un `PUBLIC_SITE_URL` válido están configurados simultáneamente. Incluso en producción, `/privacidad`, `/blog` (sin artículos publicados) y `/404` permanecen con `noindex, nofollow` y excluidas del sitemap hasta su aprobación correspondiente.

---

## 3. Cabeceras HTTP de seguridad y manejo real de HTTP 404

### 3.1 Plataforma recomendada: Cloudflare Pages (o alternativa Netlify)

`npm run build:deploy` ejecuta automáticamente `scripts/generate-headers.mjs` y genera `dist/_headers` de forma determinista a partir del artefacto compilado y de las variables de entorno (sin versionar un `public/_headers` estático que pudiera filtrar reglas temporales de preproducción hacia producción):

- **Cálculo automático de CSP:** calcula el hash SHA-256 exacto de los scripts inline ejecutables presentes en `dist/*.html` (cero `'unsafe-inline'`, cero `'unsafe-eval'`).
- **Aislamiento de ambientes:**
  - En **preproducción** (`PUBLIC_ALLOW_INDEXING=false` o sin `PUBLIC_SITE_URL` HTTPS): emite `X-Robots-Tag: noindex, nofollow` globalmente y omite `Strict-Transport-Security`.
  - En **producción indexable** (`PUBLIC_ALLOW_INDEXING=true` + `PUBLIC_SITE_URL` HTTPS válido): retira el `X-Robots-Tag` global, conserva `X-Robots-Tag: noindex, nofollow` solo en `/privacidad`, `/blog` y `/404`, y añade `Strict-Transport-Security: max-age=31536000; includeSubDomains` (**sin `preload`**) únicamente si `PUBLIC_ENABLE_HSTS=true`.
- **Validación automática de exclusiones:** falla el build si existe `dist/demo-componentes`, si existe `dist/docs/portafolio-dualcom.pdf` sin aprobación o si falta `dist/404.html`.
- **HTTP 404 real:** no configurar reglas SPA catch-all (`/* /index.html 200`); Cloudflare Pages y Netlify sirven automáticamente `dist/404.html` con estado HTTP `404` real.

Ejemplo de `dist/_headers` generado en **preproducción** (`PUBLIC_ALLOW_INDEXING=false`):

```text
/*
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-9O336meSi2POFfFFVwB3tiQ9ABNAHFmUZMkO8Gg2bxI='; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  X-Frame-Options: DENY
  Cross-Origin-Opener-Policy: same-origin
  X-Robots-Tag: noindex, nofollow

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

### 3.2 Alternativa servidor propio: Nginx

```nginx
error_page 404 /404.html;
location = /404.html {
  internal;
}

add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'sha256-9O336meSi2POFfFFVwB3tiQ9ABNAHFmUZMkO8Gg2bxI='; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests" always;
```

---

## 4. Verificación post-despliegue (smoke test obligatorio)

Tras cada publicación en preproducción o producción, comprobar:

1. **HTTP 200 en rutas activas:** `/`, `/nosotros`, `/servicios`, 6 fichas `/servicios/*`, `/sectores`, `/training`, `/protege`, `/contacto`, `/cotizacion`, `/privacidad`, `/blog`.
2. **HTTP 404 real en rutas inexistentes:** solicitar `/ruta-inexistente-verificacion` y comprobar código HTTP `404` (no `200`) mostrando la página corporativa `404.html`.
3. **Exclusión de recursos restringidos:** confirmar HTTP `404` en `/demo-componentes` y en `/docs/portafolio-dualcom.pdf` (mientras no exista aprobación del PDF).
4. **Cabeceras HTTP y TLS:** inspeccionar cabeceras de respuesta (`curl -I https://<dominio>`) verificando HTTPS válido, CSP sin errores en consola del navegador y ausencia de contenido mixto.
5. **Control de indexación:**
   - En **preproducción:** `/robots.txt` debe devolver `Disallow: /` y `<meta name="robots" content="noindex, nofollow">`.
   - En **producción autorizada:** `/robots.txt` debe declarar `Allow: /` + `Sitemap: https://<dominio>/sitemap-index.xml`, y `/sitemap-0.xml` debe listar exactamente las URLs publicables aprobadas.
6. **Flujo comercial real:** probar apertura de menú móvil, validación y generación de resumen en `/cotizacion`, enlaces `wa.me/51944326402`, `tel:+51944326402` y `mailto:dualcomsrl@gmail.com`.
7. **Lighthouse en URL HTTPS real:** ejecutar auditoría Lighthouse (escritorio y móvil) desde DevTools/PageSpeed Insights sobre la URL publicada para registrar métricas con compresión Brotli/Gzip y red real.

---

## 5. Procedimiento de rollback y actualización

### Rollback inmediato (< 2 minutos en Cloudflare Pages / Netlify)

1. Abrir el historial de despliegues (_Deployments_) en la plataforma de alojamiento.
2. Seleccionar el último despliegue estable verificado y ejecutar **Rollback / Promote to production**.
3. Confirmar HTTP `200` en `/` y funcionamiento del sitio restaurado.

### Rollback trazable en Git (sin `force push`)

1. Crear una rama `fix/rollback-<motivo>` desde `main`.
2. Revertir el commit defectuoso mediante `git revert <hash>` (preservando historial auditable).
3. Validar con `npm ci`, `npm run verify`, `npm run build:deploy` y `npm run test:e2e`.
4. Abrir Pull Request hacia `main` pasando el workflow CI (`.github/workflows/ci.yml`) y promover el despliegue corregido.

### Actualizaciones futuras

- Toda mejora funcional o actualización de dependencias debe desarrollarse desde `develop`, superar el pipeline `.github/workflows/ci.yml` y consolidarse en `main` mediante Pull Request aprobado.
- Nunca ejecutar `npm audit fix --force` ni modificar `src/styles/tokens/design-tokens.css` sin sincronización controlada desde la fuente maestra.
