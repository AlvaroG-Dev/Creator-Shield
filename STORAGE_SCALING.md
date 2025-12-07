# Opciones para Escalar Almacenamiento en Creator Shield

## Situación Actual

**Plan Free de Supabase:**
- 1 GB de almacenamiento total
- Compartido entre base de datos y archivos

**Límites Configurados Actualmente:**
- Plan Free: 50 MB (conservador)
- Plan Pro: 500 MB (permite ~10 videos de 50MB cada uno)

---

## Opciones para Escalar Cuando sea Necesario

### Opción 1: Upgrade a Supabase Pro 🌟 **RECOMENDADO**

**Costo**: $25/mes

**Beneficios:**
- **100 GB de almacenamiento** (100x más)
- 8 GB de base de datos
- 250 GB de egress
- Sin límite de API requests
- Backups automáticos diarios

**Nuevos límites que podrías configurar:**
```typescript
const FREE_STORAGE_LIMIT = 500 * 1024 * 1024 // 500 MB
const PRO_STORAGE_LIMIT = 50 * 1024 * 1024 * 1024 // 50 GB
```

**Cuándo considerar:**
- Cuando tengas >10 usuarios activos Pro
- Cuando el almacenamiento actual >500 MB
- Revenue mensual >$100

---

### Opción 2: Almacenamiento Externo (S3/R2) 💰

**Proveedores:**

#### Cloudflare R2 (Recomendado para videos)
- **$0.015 per GB/mes** de almacenamiento
- **$0 egress** (sin cargo por descarga)
- Compatible con S3 API

#### AWS S3
- ~$0.023 per GB/mes
- Egress: primeros 100 GB gratis, luego $0.09/GB

#### Backblaze B2
- $0.005 per GB/mes
- Primeros 10 GB gratis

**Ventajas:**
- Casi ilimitado
- Muy económico
- Mejor rendimiento para archivos grandes

**Desventajas:**
- Más complejo de implementar
- Necesitas gestionar dos servicios

**Implementación:**
```typescript
// Usar bucket de R2/S3 para videos
// Supabase solo para metadata yDB
```

---

### Opción 3: Storage Híbrido 🔀

**Combinar:**
- Supabase: Para videos recientes (últimos 30 días)
- S3/R2: Para archivo histórico (>30 días)

**Lógica:**
```typescript
// Auto-mover videos viejos a S3
if (video.age > 30 days && video.accessed < 3 times) {
  moveToS3(video)
}
```

---

### Opción 4: Optimización de Videos 🎬

**Antes de escalar, considera:**

1. **Compresión automática:**
   - Usar ffmpeg para comprimir videos al subirlos
   - Reducción típica: 50-70%

2. **Límites de tamaño por video:**
   ```typescript
   const MAX_VIDEO_SIZE = 100 * 1024 * 1024 // 100 MB max por video
   ```

3. **Límites de duración:**
   ```typescript
   const MAX_VIDEO_DURATION = 10 * 60 // 10 minutos max
   ```

4. **Limpieza automática:**
   ```typescript
   // Borrar scans >90 días automáticamente
   // Borrar scans con score >95 (no hay problemas) después de 30 días
   ```

---

## Plan de Migración Recomendado

### Fase 1: Optimización (0-50 usuarios)
- ✅ **Actual**: Límites conservadores (50MB/500MB)
- Implementar compresión de videos
- Agregar cleanup automático

### Fase 2: Supabase Pro (50-200 usuarios)
- Upgrade a Supabase Pro ($25/mes)
- Nuevos límites: 500MB Free / 50GB Pro
- Mejor para simplificar infraestructura

### Fase 3: Hybrid Storage (200+ usuarios)
- Supabase Pro para DB y cache reciente
- Cloudflare R2 para almacenamiento largo plazo
- ~$50-100/mes para 500GB

### Fase 4: Enterprise (1000+ usuarios)
- Infraestructura dedicada
- CDN global
- Multi-region storage

---

## Costos Estimados por Escenario

### Escenario 1: Startup (0-100 usuarios)
- Supabase Free: $0
- Storage actual: Suficiente
- **Total: $0/mes**

### Escenario 2: Crecimiento (100-500 usuarios)
- Supabase Pro: $25/mes
- Storage suficiente para ~1000 videos
- **Total: $25/mes**

### Escenario 3: Escalado (500-2000 usuarios)
- Supabase Pro: $25/mes
- Cloudflare R2: ~$50/mes (3.3TB)
- **Total: $75/mes**

### Escenario 4: Enterprise (2000+ usuarios)
- Supabase Pro: $25/mes
- R2 Storage: $150/mes (10TB)
- CDN: $50/mes
- **Total: $225/mes**

---

## Implementación de Compresión (Quick Win)

Para maximizar el almacenamiento actual:

```typescript
// En dashboard-client.tsx, después de subir:

import ffmpeg from 'fluent-ffmpeg'

async function compressVideo(file: File) {
  // Comprimir a H.265, reducir bitrate
  // Típicamente reduce 50-70% del tamaño
  const compressed = await ffmpeg(file)
    .videoCodec('libx265')
    .videoBitrate('1000k')
    .audioBitrate('128k')
    .toBuffer()
  
  return compressed
}
```

**Beneficios:**
- Videos de 100MB → ~30-40MB
- 10x más videos en mismo espacio
- Usuarios no notan diferencia en calidad de análisis

---

## Recomendación Final

**Para los próximos 6 meses:**
1. Mantén límites actuales (50MB/500MB)
2. Implementa compresión de videos
3. Cuando llegues a $25/mes en revenue → upgrade a Supabase Pro
4. Con Supabase Pro puedes servir 200-500 usuarios fácilmente

**Cuando revenue >$100/mes:**
- Considera Cloudflare R2 para archivos
- Mantén Supabase Pro para database
- Esto te llevará a 1000+ usuarios

---

**Fecha**: 2025-12-06  
**Autor**: Sistema de Documentación Creator Shield
