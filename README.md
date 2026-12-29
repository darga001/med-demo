# MED demo — Gestión de consulta

Demostración interactiva de un sistema de gestión para una consulta médica.
Aplicación **100% del lado del cliente** (HTML + CSS + JavaScript puro, sin
framework ni backend): los datos se generan y se guardan en el `localStorage`
del navegador.

## Vistas / roles

- **Doctor** — agenda, pacientes e historia clínica, cobros, inventario y
  **Reportes** (salud financiera + analítica de pacientes).
- **Operaciones** — citas, registro de pagos y seguimiento de cobros.
- **Inventario** — existencias por lote, ingresos y movimientos.

### Analítica (pestaña Reportes · Doctor)

- Indicadores: pacientes registrados, edad promedio, pacientes atendidos y
  chequeos vencidos.
- Perfil demográfico: distribución por sexo, grupos de edad y tipo de seguro.
- **Chequeos y seguimientos vencidos** (filtrables por tipo, con acceso directo
  a la ficha del paciente).
- Asistencia a citas (tasa de inasistencia) y atenciones por mes.
- Exportación a CSV.

## Ejecutar en local

No requiere instalación de dependencias.

```bash
node server.cjs
# abre http://127.0.0.1:8040
```

También funciona abriendo `index.html` directamente en el navegador.

## Despliegue en Vercel

Es un sitio estático: al importar el repositorio en Vercel se despliega sin
configuración (sin build). La configuración está en [`vercel.json`](vercel.json).
`server.cjs` se usa únicamente para el desarrollo local.

> Los datos son ficticios y solo para demostración.
