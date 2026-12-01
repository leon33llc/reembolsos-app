import type { Gasto } from "./tipos";

// Datos ficticios. Hasta que exista la base de datos, la aplicación trabaja con esta lista.
export const GASTOS_EJEMPLO: Gasto[] = [
  {
    id: "g-001",
    empleado: "Ana Torres",
    fecha: "2026-11-03",
    categoria: "transporte",
    descripcion: "Taxi del aeropuerto a la oficina del cliente",
    montoCentavos: 3450,
    estado: "pagado",
  },
  {
    id: "g-002",
    empleado: "Ana Torres",
    fecha: "2026-11-04",
    categoria: "hospedaje",
    descripcion: "Hotel, dos noches por visita al cliente",
    montoCentavos: 28900,
    estado: "aprobado",
  },
  {
    id: "g-003",
    empleado: "Carlos Méndez",
    fecha: "2026-11-10",
    categoria: "alimentacion",
    descripcion: "Almuerzo de trabajo con el equipo de soporte",
    montoCentavos: 6275,
    estado: "enviado",
  },
  {
    id: "g-004",
    empleado: "Carlos Méndez",
    fecha: "2026-11-12",
    categoria: "materiales",
    descripcion: "Cables HDMI y adaptadores para la sala de reuniones",
    montoCentavos: 4199,
    estado: "rechazado",
  },
  {
    id: "g-005",
    empleado: "Lucía Ramírez",
    fecha: "2026-11-18",
    categoria: "transporte",
    descripcion: "Estacionamiento durante la capacitación externa",
    montoCentavos: 1500,
    estado: "enviado",
  },
  {
    id: "g-006",
    empleado: "Lucía Ramírez",
    fecha: "2026-11-25",
    categoria: "otros",
    descripcion: "Envío por mensajería de documentos firmados",
    montoCentavos: 2380,
    estado: "borrador",
  },
];
