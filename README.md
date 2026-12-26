# Mis gastos

Toma una foto del recibo y la app anota el gasto. Creada por ti con ayuda de Claude.

App de práctica del taller de Certidemy. No reemplaza la contabilidad de un negocio. Usa los recibos de práctica.

## Cómo empezar

Para no perder esta página, abre cada enlace en otra pestaña: **Ctrl + clic** (en Mac, **Cmd + clic**).

1. **Crea tu copia:** [pulsa aquí para crear tu repositorio](https://github.com/new?template_owner=calicoj-dev&template_name=gastos-starter) y llámalo `gastos-` y el nombre de tu negocio.
2. **Publícala:** en [Vercel](https://vercel.com/new), importa tu copia y pulsa **Deploy**.
3. **Abre tu enlace.** La app te dice qué paso sigue.
4. **Más adelante:** conecta la base de datos de [Supabase](https://supabase.com/dashboard) y la clave de Claude. La app te muestra dónde.

La clave de Claude es secreta. Va solo en Vercel: nunca en GitHub, en un chat ni en el código.

## Dónde está cada cosa

| Quiero cambiar | Está en |
| --- | --- |
| El nombre del negocio y las categorías | `lib/config.ts` |
| Los colores | `app/globals.css` |
| La página de inicio | `app/page.tsx` |
| Las tablas de la base de datos | `supabase/sql/` |

No tienes que editar estos archivos: pídele el cambio a Claude. Las reglas que él sigue están en [`AGENTS.md`](AGENTS.md).

¿Cómo va tu app? Abre `/api/estado` al final de tu enlace.
