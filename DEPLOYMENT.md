# 🚀 Deployment Guide - CreatorShield

## ✅ Deployment Status

**Production URL**: https://creatorshield-4fiors0p4-alvware-technologys-projects.vercel.app

**Vercel Project**: https://vercel.com/alvware-technologys-projects/creator_shield

---

## 🔧 Post-Deployment Configuration

### 1. Supabase URL Configuration

⚠️ **IMPORTANTE**: Debes actualizar las URLs en Supabase para que el login funcione en producción.

#### Pasos:

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. Ve a **Authentication** → **URL Configuration**
4. Configura:

**Site URL:**
```
https://creatorshield-4fiors0p4-alvware-technologys-projects.vercel.app
```

**Redirect URLs** (añade ambas para desarrollo y producción):
```
http://localhost:3000/auth/callback
https://creatorshield-4fiors0p4-alvware-technologys-projects.vercel.app/auth/callback
```

5. Click **Save**

---

### 2. Stripe Webhook Configuration

Una vez que el login funcione, configura el webhook de Stripe:

#### Pasos:

1. Ve a [Stripe Dashboard](https://dashboard.stripe.com/webhooks)
2. Click **Add endpoint**
3. Endpoint URL:
```
https://creatorshield-4fiors0p4-alvware-technologys-projects.vercel.app/api/webhooks/stripe
```
4. Selecciona los eventos:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Click **Add endpoint**
6. Copia el **Signing secret** (empieza con `whsec_...`)
7. Ve a [Vercel Dashboard](https://vercel.com/alvware-technologys-projects/creator_shield/settings/environment-variables)
8. Actualiza la variable `STRIPE_WEBHOOK_SECRET` con el nuevo valor
9. Redeploy desde Vercel Dashboard

---

### 3. Dominio Personalizado (Opcional)

Para usar un dominio como `creatorshield.com`:

1. Ve a [Vercel Dashboard](https://vercel.com/alvware-technologys-projects/creator_shield/settings/domains)
2. Click **Add Domain**
3. Ingresa tu dominio
4. Configura los DNS según las instrucciones de Vercel
5. Una vez configurado, actualiza las URLs en Supabase con tu nuevo dominio

---

## 🧪 Testing Checklist

Después de configurar Supabase:

- [ ] Login con email funciona
- [ ] Login con Google funciona
- [ ] Signup funciona
- [ ] Redirección después del login va a producción (no localhost)
- [ ] Dashboard es accesible después del login
- [ ] Upload de videos funciona
- [ ] Análisis con IA funciona
- [ ] Pagos con Stripe funcionan

---

## 📝 Environment Variables

Todas las variables de entorno están configuradas en Vercel. Para verlas o editarlas:

https://vercel.com/alvware-technologys-projects/creator_shield/settings/environment-variables

---

## 🔄 Actualizar el Deployment

### Opción 1: Manual
```bash
vercel --prod
```

### Opción 2: Automática (Recomendado)
1. Conecta tu repositorio Git en Vercel Dashboard
2. Cada `git push` desplegará automáticamente

---

## 🆘 Troubleshooting

### Login redirige a localhost
✅ **Solución**: Actualiza las Redirect URLs en Supabase (ver arriba)

### Error 500 en producción
- Verifica que todas las variables de entorno estén configuradas
- Revisa los logs: `vercel logs` o en Vercel Dashboard

### Stripe webhook no funciona
- Verifica que el endpoint esté configurado correctamente
- Asegúrate de que `STRIPE_WEBHOOK_SECRET` esté actualizado
- Revisa los logs de Stripe Dashboard

---

## 📊 Monitoring

- **Vercel Analytics**: https://vercel.com/alvware-technologys-projects/creator_shield/analytics
- **Vercel Logs**: https://vercel.com/alvware-technologys-projects/creator_shield/logs
- **Supabase Logs**: https://supabase.com/dashboard/project/_/logs/explorer
