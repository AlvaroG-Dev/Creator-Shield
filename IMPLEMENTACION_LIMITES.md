# 📊 Sistema de Límites y Cuotas de API - Implementación Completa

## 🎯 Resumen de Cambios

He implementado un sistema completo de gestión de límites por plan de suscripción y monitorización de cuotas de la API de Google Gemini.

## ✅ Características Implementadas

### 1. **Límites por Plan de Suscripción**

#### Plan Gratuito (Free):
- **Escaneos diarios**: 1 por día
- **Escaneos mensuales**: 10 por mes
- **Modelo de IA**: `gemini-2.5-flash-lite` (menor costo)
- **Almacenamiento**: 100 MB
- **Tamaño máximo de archivo**: 50 MB

#### Plan Premium (Pro):
- **Escaneos diarios**: 10 por día
- **Escaneos mensuales**: 50 por mes
- **Modelo de IA**: `gemini-2.5-flash` (mayor calidad)
- **Almacenamiento**: 500 MB
- **Tamaño máximo de archivo**: 200 MB

### 2. **Monitoreo de Cuotas de Google Gemini API**

El sistema ahora rastrea automáticamente:
- ✅ Número de requests por día
- ✅ Tokens consumidos
- ✅ Errores de API
- ✅ Límites por modelo

**Límites configurados**:
- `gemini-2.5-flash`: 10 RPM, 1500 RPD, 1M TPM
- `gemini-2.5-flash-lite`: 15 RPM, 2000 RPD, 1.5M TPM

### 3. **UI Actualizada**

#### Dashboard Principal (`/dashboard`):
- Muestra uso diario y mensual en el header
- Formato: "📊 Today: 1/10 scans • This month: 5/50 scans"

#### Página de Settings (`/dashboard/settings`):
- Nueva sección "📊 Usage Limits"
- Barras de progreso visuales para:
  - Escaneos diarios
  - Escaneos mensuales
- Alertas cuando se alcanza el límite
- Sugerencia de upgrade para usuarios gratuitos

### 4. **Sistema de Avisos al Usuario**

Cuando se agota la cuota de Google:
```
⚠️ Service temporarily unavailable: Daily quota exceeded for gemini-2.5-flash. 
The API has processed 1500/1500 requests today. Please try again tomorrow.

Our AI service has reached its daily processing limit. This is a temporary 
limitation that will reset in a few hours. We apologize for the inconvenience!
```

## 📁 Archivos Creados/Modificados

### Nuevos Archivos:

1. **`supabase/migrations/20251207_add_usage_tracking.sql`**
   - Tablas: `daily_usage`, `monthly_usage`, `api_quota_usage`
   - Políticas RLS
   - Índices para performance

2. **`supabase/migrations/20251207_add_rpc_functions.sql`**
   - Funciones: `increment_daily_usage()`, `increment_monthly_usage()`, `increment_api_quota()`
   - Operaciones atómicas para evitar race conditions

3. **`src/app/actions/api-quota.ts`**
   - Sistema de monitoreo de cuotas de Google
   - Funciones: `checkApiQuota()`, `incrementApiQuota()`, `logApiError()`, `getModelForUser()`

4. **`DATABASE_MIGRATIONS.md`**
   - Instrucciones para ejecutar las migraciones
   - Documentación completa del sistema

### Archivos Modificados:

1. **`src/app/actions/limits.ts`**
   - Implementados límites diarios y mensuales
   - Funciones: `checkScanLimit()`, `incrementScanUsage()`, `getUsageStats()`

2. **`src/app/actions/analyze.ts`**
   - Integrado chequeo de cuota de API antes de análisis
   - Selección automática de modelo según plan del usuario
   - Tracking de uso de API (requests y tokens)
   - Logging de errores de API

3. **`src/app/dashboard/page.tsx`**
   - Carga de estadísticas de uso
   - Pasa datos a componente cliente

4. **`src/app/dashboard/dashboard-client.tsx`**
   - Muestra estadísticas de uso en header

5. **`src/app/dashboard/settings/page.tsx`**
   - Carga datos de uso y almacenamiento

6. **`src/app/dashboard/settings/settings-client.tsx`**
   - Nueva sección visual de límites de uso
   - Barras de progreso
   - Alertas de límite alcanzado

## 🗄️ Esquema de Base de Datos

### Nuevas Tablas:

```sql
-- Uso diario por usuario
CREATE TABLE daily_usage (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    usage_date DATE NOT NULL,
    scan_count INTEGER DEFAULT 0,
    UNIQUE(user_id, usage_date)
);

-- Uso mensual por usuario
CREATE TABLE monthly_usage (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    usage_month DATE NOT NULL,
    scan_count INTEGER DEFAULT 0,
    UNIQUE(user_id, usage_month)
);

-- Uso de cuota de API (global)
CREATE TABLE api_quota_usage (
    id UUID PRIMARY KEY,
    model_name TEXT NOT NULL,
    quota_date DATE NOT NULL,
    requests_count INTEGER DEFAULT 0,
    tokens_count BIGINT DEFAULT 0,
    last_error TEXT,
    last_error_at TIMESTAMP,
    UNIQUE(model_name, quota_date)
);
```

### Columna añadida:

```sql
ALTER TABLE scans ADD COLUMN model_used TEXT DEFAULT 'gemini-2.5-flash';
```

## 🚀 Cómo Ejecutar las Migraciones

### Opción 1: Supabase Dashboard
1. Ve a tu proyecto de Supabase
2. Abre **SQL Editor**
3. Ejecuta  en orden:
   - `supabase/migrations/20251207_add_usage_tracking.sql`
   - `supabase/migrations/20251207_add_rpc_functions.sql`

### Opción 2: CLI
```bash
npx supabase db push
```

## 🔄 Flujo de Funcionamiento

### Cuando un usuario intenta escanear:

1. **Verificación de límites de usuario** (`checkScanLimit`)
   - Comprueba límite diario (1 free / 10 pro)
   - Comprueba límite mensual (10 free / 50 pro)
   - Si excede → Muestra modal de upgrade

2. **Verificación de cuota de API** (`checkApiQuota`)
   - Determina modelo según plan (`getModelForUser`)
   - Verifica requests del día contra límite
   - Si excede → Error amigable al usuario

3. **Análisis del video** (`analyzeContent`)
   - Usa modelo apropiado (lite para free, full para pro)
   - Registra uso de API (`incrementApiQuota`)
   - Guarda modelo usado en DB

4. **Actualización de contadores** (`incrementScanUsage`)
   - Incrementa contador diario
   - Incrementa contador mensual
   - Usa funciones RPC para atomicidad

## 📊 Monitoreo y Estadísticas

### Función `getUsageStats()`:
Retorna para cada usuario:
```typescript
{
    isPro: boolean,
    daily: { current: 1, limit: 10 },
    monthly: { current: 5, limit: 50 }
}
```

### Función `getApiQuotaStats()`:
Retorna estadísticas globales de la API:
```typescript
[
    {
        modelName: 'gemini-2.5-flash',
        requestsUsed: 150,
        requestsLimit: 1500,
        percentage: 10,
        tokensUsed: 50000,
        tokensLimit: 1000000,
        lastError: null,
        lastErrorAt: null
    }
]
```

## ⚠️ Manejo de Errores

### Errores de Cuota de API:
Detectados automáticamente por código de error (429) o mensaje que contenga "quota" o "rate limit".

Se registran en la tabla `api_quota_usage` con:
- Mensaje de error
- Timestamp
- Modelo afectado

### Mensajes Amigables:
Los errores técnicos se traducen a mensajes comprensibles:
- "Daily limit reached" → "Límite diario alcanzado"
- "API quota exceeded" → "Servicio temporalmente no disponible"

## 🎨 UI/UX Highlights

### Barras de Progreso:
- Verde: Uso normal (< 100%)
- Rojo: Límite alcanzado (≥ 100%)
- Animadas con transiciones suaves

### Alertas Contextuales:
- Aparecen solo cuando es relevante
- Incluyen emoji para mejor UX
- Sugieren acción (upgrade)

## 🔐 Seguridad

- ✅ RLS habilitado en todas las tablas nuevas
- ✅ Usuarios solo ven sus propios datos
- ✅ `api_quota_usage` es de solo lectura para usuarios
- ✅ Funciones RPC con `SECURITY DEFINER`
- ✅ Validación de rol para operaciones sensibles

## 📈 Optimizaciones Implementadas

1. **Funciones RPC** para operaciones atómicas
2. **Índices** en columnas frecuentemente consultadas
3. **Lazy loading** de estadísticas (solo cuando se necesitan)
4. **Caché** implícito durante la sesión del servidor

## 🧪 Testing Recomendado

Después de aplicar las migraciones, prueba:

1. ✅ Crear usuario free → Intentar 2 escaneos en un día
2. ✅ Upgrade a Pro → Ver límites actualizados
3. ✅ Ver estadísticas en Dashboard
4. ✅ Ver estadísticas en Settings  
5. ✅ Verificar que barras de progreso se actualizan
6. ✅ Simular cuota agotada (cambiar límites a 0 temporalmente)

## 🆘 Soporte

Si encuentras algún error:
1. Verifica que las migraciones SQL se ejecutaron correctamente
2. Confirma que las funciones RPC existen en Supabase
3. Revisa los logs del servidor para errores
4. Verifica que la API key de Gemini sea válida

## 📝 Notas Importantes

- Los límites se reinician automáticamente:
  - **Diarios**: A las 00:00 UTC
  - **Mensuales**: El día 1 de cada mes
  
- Los límites de Google API son por proyecto, no por usuario

- El modelo `gemini-2.5-flash-lite` es más rápido y económico, ideal para usuarios gratuitos

- El modelo `gemini-2.5-flash` ofrece mejor calidad de análisis para usuarios Pro

---

**¡Listo!** El sistema está completamente implementado y documentado. Solo falta ejecutar las migraciones SQL en Supabase.
