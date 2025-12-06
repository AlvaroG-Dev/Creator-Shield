# CreatorShield 🛡️

**CreatorShield** es una plataforma SaaS potenciada por Inteligencia Artificial diseñada para ayudar a los creadores de contenido a verificar la conformidad legal de sus videos antes de publicarlos. Utilizando la potencia de **Google Gemini AI**, la aplicación analiza el contenido audiovisual para detectar posibles infracciones de derechos de autor, problemas de licencias y cumplimiento de normas comunitarias.

![Status](https://img.shields.io/badge/Status-En%20Desarrollo-green)
![Next.js](https://img.shields.io/badge/Next.js-16.0-black)
![React](https://img.shields.io/badge/React-19-blue)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green)
![Stripe](https://img.shields.io/badge/Stripe-Payments-635bff)

## 🚀 Características Principales

- **🤖 Análisis de Video con IA**: Sube tus videos y deja que nuestro sistema impulsado por Google Gemini detecte problemas legales potenciales.
- **🔒 Autenticación Segura**: Sistema de usuarios robusto gestionado por Supabase (Email y Social Login).
- **💳 Suscripciones y Pagos**: Integración completa con Stripe para gestionar planes y accesos premium.
- **✉️ Notificaciones Inteligentes**: Recibe alertas por correo electrónico (vía Resend) cuando tus análisis estén listos.
- **📊 Dashboard Interactivo**: Gestiona tus videos analizados, revisa estados y mantén el control de tu contenido.

## 🛠️ Stack Tecnológico

Este proyecto está construido con las tecnologías más modernas del ecosistema React:

*   **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
*   **Lenguaje**: [TypeScript](https://www.typescriptlang.org/)
*   **Frontend**: React 19, TailwindCSS, Lucide Icons
*   **Backend / BaaS**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Storage)
*   **IA**: [Google Generative AI SDK](https://ai.google.dev/) (Gemini)
*   **Pagos**: [Stripe](https://stripe.com/)
*   **Emails**: [Resend](https://resend.com/) & React Email

## 💻 Instalación y Configuración Local

Sigue estos pasos para ejecutar el proyecto en tu máquina local:

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd distant-coronal
```

### 2. Instalar dependencias

```bash
npm install
# o
pnpm install
# o
yarn install
```

### 3. Configurar Variables de Entorno

Renombra el archivo `.env.example` (si existe) a `.env.local` o crea uno nuevo. Necesitarás las siguientes claves (consulta `ENV_VARIABLES.md` para más detalles):

```bash
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase
NEXT_PUBLIC_SUPABASE_URL=tu_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key

# Google Gemini AI
GEMINI_API_KEY=tu_api_key

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=tu_stripe_pk
STRIPE_SECRET_KEY=tu_stripe_sk
STRIPE_WEBHOOK_SECRET=tu_stripe_webhook_secret

# Resend (Email)
RESEND_API_KEY=tu_resend_api_key
```

### 4. Ejecutar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la aplicación.

## 🌍 Despliegue en Vercel

La forma más sencilla de desplegar esta aplicación es usando [Vercel](https://vercel.com/):

1.  Sube tu código a un repositorio de GitHub, GitLab o Bitbucket.
2.  Importa el proyecto en Vercel.
3.  **Importante**: Configura las Variables de Entorno en el panel de Vercel (Project Settings > Environment Variables).
4.  Haz clic en **Deploy**.

Para más detalles sobre la configuración post-despliegue (Webhooks de Stripe, Auth de Supabase en producción), consulta el archivo [DEPLOYMENT.md](./DEPLOYMENT.md).

## 📂 Estructura del Proyecto

```
/src
  /app          # Rutas y páginas (Next.js App Router)
  /components   # Componentes reutilizables (UI, Layouts)
  /lib          # Utilidades, configuración de clientes (Stripe, Supabase, Gemini)
  /emails       # Plantillas de correo (React Email)
  /actions      # Server Actions
```

## 📄 Licencia

Este proyecto es propiedad de AlvWare Technology.
