# DUALCOM 360 — Frontend del Cliente (`Dualcom360_Front_Client`)

Portal web corporativo público (P0) de **DUALCOM INGENIEROS S.R.L.** (`RUC 20604438901`) dentro de la arquitectura de tres repositorios independientes de **DUALCOM 360**:

1. **Frontend del cliente (`Dualcom360_Front_Client`):** Astro 7 + Tailwind CSS v4 + TypeScript estricto _(este repositorio)_.
2. **Frontend administrativo y gerencial:** Angular + TypeScript _(repositorio independiente)_.
3. **Backend empresarial:** Spring Boot + Java 21 + PostgreSQL + Flyway _(repositorio independiente)_.

---

## Arquitectura y alcance técnico

- **Generación estática (SSG):** `output: 'static'` (`17` páginas en `npm run build:deploy`) con JavaScript mínimo en cliente (reservado únicamente para el menú móvil accesible y el asistente local de cotización).
- **Ramas principales:** `main` (código estable y aprobado) y `develop` (integración continua).
- **Alcance P0:** portal público corporativo responsive (`320 px` a `1920 px`), accesible (WCAG 2.2 AA), optimizado para SEO técnico y conversión comercial directa (`/contacto`, `/cotizacion`, WhatsApp y correo corporativo). No incluye backend, administración, CRM, pagos, inscripciones, certificados ni inteligencia artificial.
- **Integración Continua (CI):** `.github/workflows/ci.yml` ejecuta `check`, `lint`, `format:check`, `test:unit`, `build:deploy`, verificación de exclusiones, Playwright E2E + `axe-core` y `npm audit --audit-level=high` en cada `push` y `pull_request` sobre `main` y `develop` (solo CI, sin despliegue automático).

### Stack tecnológico

- **Framework:** Astro `7.4.1` (`astro`, `@astrojs/sitemap`)
- **Lenguaje:** TypeScript en modo estricto (`astro/tsconfigs/strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- **Estilos:** Tailwind CSS `v4.3.5` local integrado mediante `@tailwindcss/vite` (sin CDN ni `@astrojs/tailwind`) sobre tokens corporativos oficiales (`src/styles/tokens/design-tokens.css`)
- **Contenido tipado:** Astro Content Layer + Zod (`astro/zod`) para las colecciones `services`, `sectors` y `blog`
- **Análisis estático y formato:** ESLint (`eslint-plugin-astro`, `eslint-plugin-jsx-a11y`, `typescript-eslint`) y Prettier (`prettier-plugin-astro`, `prettier-plugin-tailwindcss`)
- **Pruebas:** Vitest `5.1.2` (unitarias e integridad SHA-256 de design tokens) y Playwright + `@axe-core/playwright` (E2E, responsive 320–1920 px y WCAG 2.2 AA)

---

## Requisitos de instalación

- **Node.js:** `>= 22.22.0` (`22 LTS`)
- **npm:** `>= 10.0.0`
- **Git:** `>= 2.40`

### Instalación tras clonación limpia

```bash
git clone https://github.com/N4TSUg/Dualcom360_Front_Client.git
cd Dualcom360_Front_Client
npm ci
```

Para configuración local opcional, crear `.env` desde `.env.example` (nunca versionar `.env` ni secretos):

```bash
cp .env.example .env
```

---

## Comandos de desarrollo, pruebas y compilación

| Comando                | Propósito                                                                                   |
| :--------------------- | :------------------------------------------------------------------------------------------ |
| `npm run dev`          | Inicia el servidor de desarrollo local (`http://localhost:4321`)                            |
| `npm run build`        | Genera la compilación estática local en `dist/` (incluye vista técnica local)               |
| `npm run build:deploy` | Genera el artefacto de publicación en `dist/` excluyendo `/demo-componentes` (`17` páginas) |
| `npm run preview`      | Sirve localmente la compilación generada en `dist/`                                         |
| `npm run check`        | Ejecuta `astro check` (tipado estricto en `.ts` y `.astro`)                                 |
| `npm run lint`         | Ejecuta ESLint (TypeScript, Astro y `jsx-a11y`)                                             |
| `npm run format`       | Formatea el código y ordena clases Tailwind con Prettier                                    |
| `npm run format:check` | Valida formato sin modificar archivos                                                       |
| `npm run test:unit`    | Ejecuta pruebas unitarias e integridad de tokens con Vitest                                 |
| `npm run test:e2e`     | Ejecuta pruebas E2E, responsive y WCAG 2.2 AA con Playwright + `axe-core`                   |
| `npm run verify`       | Ejecuta la cadena completa: `check`, `lint`, `format:check`, `test:unit` y `build`          |

> En Windows con Microsoft Edge disponible localmente, las pruebas E2E pueden ejecutarse sin instalar navegadores adicionales:
>
> ```powershell
> $env:PLAYWRIGHT_CHANNEL="msedge"; npm run test:e2e
> ```

Para el procedimiento completo de publicación, cabeceras de seguridad HTTP, manejo de `404.html`, indexación controlada y rollback, consultar [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Variables de entorno (`.env.example`)

Todas las variables son públicas (`PUBLIC_*`) y opcionales. **No almacenar secretos, claves privadas ni credenciales.**

| Variable                 | Por defecto                        | Descripción                                                                                                                |
| :----------------------- | :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`        | _(vacío)_                          | Dominio definitivo en producción (activa `canonical` y `sitemap` únicamente junto con `PUBLIC_ALLOW_INDEXING=true`).       |
| `PUBLIC_ALLOW_INDEXING`  | `false`                            | Impide la indexación por defecto (`noindex, nofollow` y `robots.txt` con `Disallow: /`).                                   |
| `PUBLIC_DISABLE_DEMO`    | `false` (`true` en `build:deploy`) | Excluye `/demo-componentes` del artefacto compilado.                                                                       |
| `PUBLIC_WHATSAPP_NUMBER` | `51944326402`                      | Único número corporativo de teléfono y WhatsApp autorizado (`+51 944 326 402`).                                            |
| `PUBLIC_BROCHURE_URL`    | _(vacío)_                          | Ruta relativa del portafolio PDF aprobado en `public/docs/`. Mientras esté vacío, activa el canal de solicitud por correo. |
| `PUBLIC_COMPANY_RUC`     | `20604438901`                      | RUC corporativo confirmado de DUALCOM INGENIEROS S.R.L.                                                                    |
| `PUBLIC_LEGAL_ADDRESS`   | _(vacío)_                          | Domicilio legal exacto (mostrar únicamente cuando sea confirmado por Gerencia).                                            |
| `PUBLIC_BUSINESS_HOURS`  | _(vacío)_                          | Horario de atención oficial (configurable hasta su confirmación).                                                          |
| `PUBLIC_SOCIAL_*`        | _(vacío)_                          | URLs oficiales verificadas de LinkedIn, Facebook, Instagram y YouTube.                                                     |

---

## Organización de directorios

```text
.
├── .github/workflows/ci.yml     # Pipeline de Integración Continua (solo CI, permisos mínimos)
├── .env.example
├── .gitignore
├── .prettierignore
├── .prettierrc.mjs
├── AGENTS.md
├── DEPLOYMENT.md                # Manual técnico de publicación, cabeceras HTTP y rollback
├── README.md
├── astro.config.mjs
├── eslint.config.mjs
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
├── vitest.config.ts
├── public/
│   ├── favicon.png              # Favicon derivado fielmente del logotipo oficial
│   └── docs/                    # Reservado para portafolio corporativo PDF aprobado
├── src/
│   ├── assets/
│   │   ├── brand/               # logo-dualcom.png (logotipo oficial intacto)
│   │   └── images/              # Reservado para fotografías corporativas locales autorizadas
│   ├── components/
│   │   ├── layout/              # SiteHeader, SiteFooter, SkipLink, Breadcrumbs
│   │   ├── sections/            # HomeHero, PageHero, CtaBanner, ContactChannels, BrochureBanner, MethodologySteps
│   │   ├── seo/                 # SeoHead (Open Graph, canonical condicional, JSON-LD seguro)
│   │   └── ui/                  # BrandLogo, Button, Badge, Icon, StatusNotice, SectionHeader, ServiceCard, SectorCard, AccordionFaq, WhatsAppFloatingButton
│   ├── config/                  # site.ts, navigation.ts
│   ├── content/                 # Colecciones Astro (services, sectors, blog)
│   ├── content.config.ts        # Esquemas Zod (astro/zod)
│   ├── data/                    # Datos institucionales y de programas especializados
│   ├── layouts/                 # BaseLayout.astro
│   ├── lib/                     # contact.ts, content.ts, quote.ts, seo.ts
│   ├── pages/                   # 17 rutas de publicación + robots.txt.ts + [demo].astro (solo dev)
│   ├── styles/
│   │   ├── tokens/              # design-tokens.css + tokens-manifest.json (solo lectura)
│   │   ├── tokens-bridge.css    # Puente de importación de tokens
│   │   ├── global.css           # Tailwind CSS v4 + @theme inline
│   │   └── base.css             # Reglas mínimas en @layer base
│   └── types/                   # Tipos compartidos internos
└── tests/
    ├── unit/                    # Vitest (contacto, cotización, navegación, SEO, contenido, SHA-256 de tokens)
    └── e2e/                     # Playwright + axe-core WCAG 2.2 AA (Etapas 1 a 6D)
```

---

## Gobernanza de design tokens

- El archivo maestro de identidad visual de **DUALCOM 360** continúa siendo administrado en el espacio privado de documentación y diseño del proyecto (compartido con el futuro frontend administrativo Angular).
- Este repositorio mantiene una copia íntegra de solo lectura en `src/styles/tokens/design-tokens.css`, junto con su manifiesto `src/styles/tokens/tokens-manifest.json`.
- La integridad byte a byte del archivo se verifica automáticamente contra el hash SHA-256 oficial mediante `tests/unit/tokens-integrity.test.ts`.
- **No editar `design-tokens.css` directamente en este repositorio.** Toda actualización visual aprobada debe sincronizarse de manera controlada y versionada actualizando el manifiesto y los repositorios consumidores.

---

## Reglas de contribución

### Flujo de ramas

- `main`: código estable, verificado y aprobado.
- `develop`: integración continua de funcionalidades.
- `feature/*`, `fix/*`, `chore/*`: ramas de trabajo desde `develop`.

### Criterios obligatorios antes de abrir Pull Request o integrar cambios

1. Ejecutar `npm run verify`, `npm run build:deploy` y `npm run test:e2e` sin errores ni advertencias de lint/tipos/accesibilidad.
2. Utilizar identificadores de código en inglés e interfaz de usuario en español.
3. Usar exclusivamente clases Tailwind v4 mapeadas a los design tokens oficiales (`bg-ui-*`, `text-ui-*`, `bg-brand-*`), sin Tailwind CDN, sin colores arbitrarios y con clases estáticamente detectables.
4. Mantener controles interactivos con altura mínima de `44px` (`min-h-control`), foco visible doble contorno y cumplimiento WCAG 2.2 AA.
5. Mantener `package-lock.json` reproducible; no ejecutar `npm audit fix --force` ni instalar dependencias sin justificación.
6. Nunca versionar `.env`, secretos, credenciales, datos personales/clientes, prototipos, PDFs sin aprobar ni documentación empresarial interna.
7. Prohibido `force push` o reescritura de historial en `main` y `develop`.
