# Variables de Entorno Requeridas

Este documento lista todas las variables de entorno necesarias para desplegar la aplicación en Vercel.

## URL de la Aplicación (Importante para Emails y Stripe)
```
NEXT_PUBLIC_APP_URL=http://localhost:3000 (en local) o https://tu-proyecto.vercel.app (en producción)
```

## Supabase Configuration
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Google Generative AI (Gemini)
```
GEMINI_API_KEY=your_gemini_api_key
```

## Email (Resend)
```
RESEND_API_KEY=re_123...
```

## Stripe Configuration
```
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

## Cómo configurar en Vercel

1. Ve a tu proyecto en Vercel Dashboard
2. Navega a Settings > Environment Variables
3. Añade cada variable con su valor correspondiente
4. Asegúrate de seleccionar los entornos apropiados (Production, Preview, Development)
