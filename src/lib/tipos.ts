export type Categoria =
  | "transporte"
  | "alimentacion"
  | "hospedaje"
  | "materiales"
  | "otros";

export type EstadoGasto =
  | "borrador"
  | "enviado"
  | "aprobado"
  | "rechazado"
  | "pagado";

export interface Gasto {
  id: string;
  /** Id del perfil del empleado dueño del gasto (perfiles.id). */
  empleadoId: string;
  /** Nombre del empleado, para mostrarlo. */
  empleado: string;
  /** Fecha del gasto en formato ISO (AAAA-MM-DD). */
  fecha: string;
  categoria: Categoria;
  descripcion: string;
  /** Monto en centavos de dólar. 1250 = USD 12.50 */
  montoCentavos: number;
  estado: EstadoGasto;
  /** Comentarios del aprobador (por ejemplo, el motivo de un rechazo), del más antiguo al más nuevo. */
  comentarios: string[];
}

export type Rol = "empleado" | "aprobador";

export const ETIQUETAS_CATEGORIA: Record<Categoria, string> = {
  transporte: "Transporte",
  alimentacion: "Alimentación",
  hospedaje: "Hospedaje",
  materiales: "Materiales",
  otros: "Otros",
};

export const ETIQUETAS_ESTADO: Record<EstadoGasto, string> = {
  borrador: "Borrador",
  enviado: "Enviado",
  aprobado: "Aprobado",
  rechazado: "Rechazado",
  pagado: "Pagado",
};
