# DUALCOM 360 — Frontend del Cliente (`Dualcom360_Front_Client`)

Portal web corporativo público de **DUALCOM INGENIEROS S.R.L.** dentro de la arquitectura de tres repositorios independientes de **DUALCOM 360**:

1. **Frontend del cliente (`Dualcom360_Front_Client`):** Astro 5 + Tailwind CSS v4 + TypeScript estricto _(este repositorio)_.
2. **Frontend administrativo y gerencial:** Angular + TypeScript _(repositorio independiente)_.
3. **Backend empresarial:** Spring Boot + Java 21 + PostgreSQL + Flyway _(repositorio independiente)_.

---

## Arquitectura y alcance técnico

- **Generación estática (SSG):** `output: 'static'` con JavaScript mínimo en cliente (reservado únicamente para interacciones accesibles como el menú móvil).
- **Rama principal:** `main` (código estable y aprobado).
- **Alcance P0:** portal público corporativo responsive, accesible (WCAG 2.2 AA), optimizado para SEO y canales de contacto directos. No incluye backend, administración, CRM, pagos, inscripciones, certificados ni inteligencia artificial.

### Stack tecnológico

- **Framework:** Astro 5 (`astro`, `@astrojs/sitemap`)
- **Lenguaje:** TypeScript en modo estricto (`astro/tsconfigs/strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- **Estilos:** Tailwind CSS v4 local integrado mediante `@tailwindcss/vite` (sin CDN ni `@astrojs/tailwind`) sobre tokens corporativos oficiales (`src/styles/tokens/design-tokens.css`)
- **Análisis estático y formato:** ESLint (`eslint-plugin-astro`, `eslint-plugin-jsx-a11y`, `typescript-eslint`) y Prettier (`prettier-plugin-astro`, `prettier-plugin-tailwindcss`)
- **Pruebas:** Vitest (unitarias e integridad SHA-256 de design tokens) y Playwright + `@axe-core/playwright` (E2E, responsive y WCAG 2.2 AA)

---

## Requisitos de instalación

- **Node.js:** `>= 20.19.0` (recomendado `22 LTS`)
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

| Comando                | Propósito                                                                          |
| :--------------------- | :--------------------------------------------------------------------------------- |
| `npm run dev`          | Inicia el servidor de desarrollo local (`http://localhost:4321`)                   |
| `npm run build`        | Genera la compilación estática en `dist/`                                          |
| `npm run preview`      | Sirve localmente la compilación generada en `dist/`                                |
| `npm run check`        | Ejecuta `astro check` (tipado estricto en `.ts` y `.astro`)                        |
| `npm run lint`         | Ejecuta ESLint (TypeScript, Astro y `jsx-a11y`)                                    |
| `npm run format`       | Formatea el código y ordena clases Tailwind con Prettier                           |
| `npm run format:check` | Valida formato sin modificar archivos                                              |
| `npm run test:unit`    | Ejecuta pruebas unitarias e integridad de tokens con Vitest                        |
| `npm run test:e2e`     | Ejecuta pruebas E2E, responsive y WCAG 2.2 AA con Playwright + `axe-core`          |
| `npm run verify`       | Ejecuta la cadena completa: `check`, `lint`, `format:check`, `test:unit` y `build` |

> En Windows con Microsoft Edge disponible localmente, las pruebas E2E pueden ejecutarse sin instalar navegadores adicionales:
>
> ```powershell
> $env:PLAYWRIGHT_CHANNEL="msedge"; npm run test:e2e
> ```

---

## Variables de entorno (`.env.example`)

Todas las variables son públicas (`PUBLIC_*`) y opcionales. **No almacenar secretos, claves privadas ni credenciales.**

| Variable                 | Por defecto | Descripción                                                                                                          |
| :----------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------- |
| `PUBLIC_SITE_URL`        | _(vacío)_   | Dominio definitivo en producción (activa `canonical` y `sitemap` únicamente junto con `PUBLIC_ALLOW_INDEXING=true`). |
| `PUBLIC_ALLOW_INDEXING`  | `false`     | Impide la indexación en entornos locales/pruebas (`noindex, nofollow` y `robots.txt` con `Disallow: /`).             |
| `PUBLIC_DISABLE_DEMO`    | `false`     | Excluye `/demo-componentes` del build (también se excluye automáticamente si `PUBLIC_ALLOW_INDEXING=true`).          |
| `PUBLIC_WHATSAPP_NUMBER` | _(vacío)_   | Número corporativo de WhatsApp en formato internacional (solo dígitos).                                              |
| `PUBLIC_BROCHURE_URL`    | _(vacío)_   | Ruta relativa del portafolio PDF aprobado en `public/docs/`.                                                         |
| `PUBLIC_COMPANY_RUC`     | _(vacío)_   | RUC corporativo confirmado.                                                                                          |
| `PUBLIC_LEGAL_ADDRESS`   | _(vacío)_   | Domicilio legal confirmado.                                                                                          |
| `PUBLIC_SOCIAL_*`        | _(vacío)_   | URLs oficiales verificadas de LinkedIn, Facebook, Instagram y YouTube.                                               |

---

## Organización de directorios

```text
.
├── .env.example
├── .gitignore
├── .prettierignore
├── .prettierrc.mjs
├── AGENTS.md
├── README.md
├── astro.config.mjs
├── eslint.config.mjs
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
├── vitest.config.ts
├── public/
│   ├── favicon.svg
│   └── docs/                    # Portafolio corporativo PDF aprobado
├── src/
│   ├── assets/
│   │   ├── brand/               # Logotipo oficial independiente
│   │   └── images/              # Fotografías locales autorizadas
│   ├── components/
│   │   ├── layout/              # SiteHeader, SiteFooter, SkipLink, Breadcrumbs
│   │   ├── sections/            # HomeHero, PageHero, CtaBanner, ContactChannels, BrochureBanner, MethodologySteps
│   │   ├── seo/                 # SeoHead (Open Graph, canonical condicional, JSON-LD seguro)
│   │   └── ui/                  # BrandLogo, Button, Badge, Icon, StatusNotice, SectionHeader, ServiceCard, SectorCard, AccordionFaq
│   ├── config/                  # site.ts, navigation.ts
│   ├── content/                 # Colecciones Astro (services, sectors, blog)
│   ├── data/                    # Datos tipados de páginas institucionales
│   ├── layouts/                 # BaseLayout.astro
│   ├── lib/                     # contact.ts, seo.ts
│   ├── pages/                   # Rutas estáticas y robots.txt.ts
│   ├── styles/
│   │   ├── tokens/              # design-tokens.css + tokens-manifest.json (solo lectura)
│   │   ├── tokens-bridge.css    # Puente de importación de tokens
│   │   ├── global.css           # Tailwind CSS v4 + @theme inline
│   │   └── base.css             # Reglas mínimas en @layer base
│   └── types/                   # Tipos compartidos internos
└── tests/
    ├── unit/                    # Vitest (contacto, navegación, SEO, integridad SHA-256 de tokens)
    └── e2e/                     # Playwright + axe-core WCAG 2.2 AA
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
- `feature/*`: desarrollo de nuevas funcionalidades desde `develop`.
- `fix/*`: correcciones puntuales.

### Criterios obligatorios antes de abrir Pull Request o integrar cambios

1. Ejecutar `npm run verify` y `npm run test:e2e` sin errores ni advertencias de lint/tipos/accesibilidad.
2. Utilizar identificadores de código en inglés e interfaz de usuario en español.
3. Usar exclusivamente clases Tailwind v4 mapeadas a los design tokens oficiales (`bg-ui-*`, `text-ui-*`, `bg-brand-*`), sin Tailwind CDN, sin colores arbitrarios y con clases estáticamente detectables.
4. Mantener controles interactivos con altura mínima de `44px` (`min-h-control`), foco visible doble contorno y cumplimiento WCAG 2.2 AA.
5. Mantener `package-lock.json` reproducible; no ejecutar `npm audit fix --force` ni instalar dependencias sin justificación.
6. Nunca versionar `.env`, secretos, credenciales, datos personales/clientes, prototipos ni documentación empresarial interna.
7. Prohibido `force push` o reescritura de historial en `main` y `develop`.
