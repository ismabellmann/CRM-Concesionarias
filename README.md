# Concesionaria Dashboard

Panel de gestion integral para concesionarias de vehiculos. Permite administrar el inventario de autos, contactos, notas y generar reportes, todo con soporte offline-first y sincronizacion con API.

## Stack tecnologico

- **Framework:** Next.js 16 (App Router), TypeScript estricto
- **Estilos:** Tailwind CSS 3.4, tailwind-merge, class-variance-authority
- **Graficos:** ApexCharts, react-apexcharts
- **PDF:** jsPDF 4
- **Iconos:** Lucide React
- **Notificaciones:** Sonner
- **Datos:** localStorage como capa offline, PostgreSQL como base de datos, utilizando un backend en NodeJs como intermediario

## Funcionalidades principales

- **Inventario de vehiculos:** alta, edicion, baja, venta y devolucion de autos con carga de imagenes
- **Gestion de contactos:** administracion de clientes con estados (pasivo, en proceso, cerrado) e intenciones de compra/venta
- **Notas y apendices:** registro de notas vinculadas a vehiculos y contactos, con notas agregadas
- **Brochures en PDF:** generacion de fichas comerciales en formato A4 con campos seleccionables
- **Importacion/exportacion:** carga masiva desde Excel y exportacion del inventario
- **Historial de movimientos:** seguimiento de cambios y transacciones por vehiculo
- **Graficos y metricas:** dashboard con indicadores de rendimiento sobre ventas e inventario
- **Autenticacion:** registro, inicio de sesion y perfil de usuario
- **Modo oscuro:** soporte completo para tema claro y oscuro
- **PWA:** instalable como aplicacion de escritorio

## Flujo de trabajo

El sistema opera con dos fuentes de datos: la API REST como fuente primaria y localStorage como respaldo offline. Al cargar la aplicacion, se intenta obtener los datos desde la API; si falla, se recurre al almacenamiento local.

Las relaciones principales del modelo de datos son:

- Un **vehiculo** puede tener un **contacto** asociado (comprador/vendedor)
- Una **nota** puede vincularse a un **vehiculo** y/o a un **contacto**
- Un **contacto** puede tener un **vehiculo de interes** referenciado

## Variables de entorno

| Variable | Uso |
|----------|-----|
| `NEXT_PUBLIC_API_URL` | URL base de la API (fallback: `http://localhost:3400/api`) |
| `NEXT_PUBLIC_TESTING_API_URL` | URL alternativa para desarrollo |

## Instalacion

```bash
npm install
npm run dev
```

## Construccion y deploy

```bash
npm run build
```

La salida se genera en el directorio `out/` como exportacion estatica de Next.js, lista para servir con nginx o cualquier servidor estatico.
