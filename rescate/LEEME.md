# Versiones de rescate

Para quien se atrasa en el taller. No hacen parte de la app. La persona escribe:
«Me atrasé. Usa la versión de rescate hasta el paso 9».

| Carpeta | La app queda con |
| --- | --- |
| `paso-06` | Gastos escritos a mano |
| `paso-08` | La foto del recibo, leída por Claude y guardada |
| `paso-09` | Aviso de recibo repetido |
| `paso-10` | Resumen por mes y por categoría |
| `paso-11` | Archivo para Excel |

## Instrucciones para Claude

1. Cada carpeta trae **solo los archivos que cambian** frente a la anterior. Aplica las que falten en orden, hasta la que
   pidió la persona.
2. **Conserva lo que ya hizo:** `lib/config.ts`, los dos colores de `app/globals.css` y cualquier sección propia. Une los
   cambios; no copies a ciegas encima de `app/page.tsx` ni de `components/encabezado.tsx`.
3. Si ya hay un archivo SQL para esa tabla, puede que ya lo haya ejecutado: no lo reemplaces. Adapta las pantallas a las
   columnas de ese archivo y numera los nuevos desde el siguiente número.
4. Al responder, entrega el SQL que falta en orden, **un bloque por archivo**, y pide ejecutarlos uno por uno.
5. El paso 7 no tiene carpeta: es la clave de Claude, y la persona la pega en Vercel.
6. Ejecuta `npm run build` antes de terminar.
