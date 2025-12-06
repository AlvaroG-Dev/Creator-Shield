---
description: Desplegar la aplicación en Vercel
---

# Workflow: Desplegar en Vercel

Este workflow te guía paso a paso para desplegar tu SaaS de evaluación de videos con IA en Vercel.

## Prerrequisitos

- Cuenta en Vercel (https://vercel.com)
- Cuenta en Supabase configurada
- API Key de Google Gemini
- Cuenta de Stripe configurada
- Git repository (GitHub, GitLab, o Bitbucket)

## Pasos

### 1. Instalar Vercel CLI

```bash
npm install -g vercel
```

### 2. Verificar que el build funciona localmente

// turbo
```bash
npm run build
```

### 3. Login en Vercel

```bash
vercel login
```

### 4. Inicializar el proyecto en Vercel

```bash
vercel
```

Sigue las instrucciones:
- Set up and deploy? **Y**
- Which scope? Selecciona tu cuenta
- Link to existing project? **N**
- What's your project's name? **distant-coronal** (o el nombre que prefieras)
- In which directory is your code located? **./**
- Want to override the settings? **N**

### 5. Configurar Variables de Entorno en Vercel

Opción A - Desde la CLI:
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add GEMINI_API_KEY
vercel env add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
vercel env add STRIPE_SECRET_KEY
vercel env add STRIPE_WEBHOOK_SECRET
```

Opción B - Desde el Dashboard:
1. Ve a https://vercel.com/dashboard
2. Selecciona tu proyecto
3. Ve a Settings > Environment Variables
4. Añade cada variable del archivo `ENV_VARIABLES.md`

### 6. Desplegar a Producción

// turbo
```bash
vercel --prod
```

### 7. Configurar Webhooks de Stripe (Importante)

Una vez desplegado, necesitas configurar el webhook de Stripe:

1. Ve a https://dashboard.stripe.com/webhooks
2. Crea un nuevo endpoint con la URL: `https://tu-dominio.vercel.app/api/webhooks/stripe`
3. Selecciona los eventos que necesites (checkout.session.completed, etc.)
4. Copia el Signing Secret
5. Actualiza la variable `STRIPE_WEBHOOK_SECRET` en Vercel con este valor
6. Redespliega: `vercel --prod`

### 8. Verificar el Despliegue

Visita la URL proporcionada por Vercel y verifica que:
- La aplicación carga correctamente
- La autenticación con Supabase funciona
- Los pagos con Stripe funcionan
- El análisis de videos con IA funciona

## Comandos Útiles

- **Ver logs**: `vercel logs`
- **Ver deployments**: `vercel ls`
- **Eliminar deployment**: `vercel remove [deployment-url]`
- **Ver variables de entorno**: `vercel env ls`

## Troubleshooting

### Error de Build
- Verifica que `npm run build` funcione localmente
- Revisa los logs en Vercel Dashboard

### Error 500
- Verifica que todas las variables de entorno estén configuradas
- Revisa los logs: `vercel logs`

### Problemas con Supabase
- Verifica que las URLs de Supabase sean correctas
- Asegúrate de que las políticas RLS estén configuradas

### Problemas con Stripe
- Verifica que el webhook esté configurado correctamente
- Usa las claves de test primero, luego cambia a producción

## Despliegue Continuo (Opcional)

Para habilitar despliegue automático desde Git:

1. Ve a tu proyecto en Vercel Dashboard
2. Settings > Git
3. Conecta tu repositorio de GitHub/GitLab/Bitbucket
4. Cada push a la rama principal desplegará automáticamente

## Dominios Personalizados (Opcional)

Para añadir un dominio personalizado:

1. Ve a Settings > Domains
2. Añade tu dominio
3. Configura los DNS según las instrucciones de Vercel
