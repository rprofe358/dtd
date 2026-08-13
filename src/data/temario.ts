export type Corte = {
  id: string;
  tag: string;
  title: string;
  sub: string;
  accent: "c1" | "c2" | "c3";
};

export type Week = {
  n: number;
  corte: string;
  tema: string;
  teoria: string;
  tag: string | null;
};

export const CORTES: Corte[] = [
  {
    id: "corte1",
    tag: "PLANO N° 01",
    title: "Principios del diseño digital 3D",
    sub: "Investigación, conceptualización y las primeras herramientas: dibujo vectorial e introducción a Fusion. Cierra con el 1er Parcial.",
    accent: "c1",
  },
  {
    id: "corte2",
    tag: "PLANO N° 02",
    title: "Modelado y render",
    sub: "De las formas básicas al modelo terminado: booleanas, modelado avanzado, texturizado y render. Cierra con el 2do Parcial.",
    accent: "c2",
  },
  {
    id: "corte3",
    tag: "PLANO N° 03",
    title: "Manual digital / Proyecto final",
    sub: "Construcción del manual de producto completo: concepto, planos, impresión 3D y pieza P.O.P. Cierra con la entrega y sustentación final.",
    accent: "c3",
  },
];

export const WEEKS: Week[] = [
  { n: 1, corte: "corte1", tema: "Principios del diseño digital 3D", teoria: "Historia y fundamentos del diseño industrial/digital; fases del proceso de diseño", tag: null },
  { n: 2, corte: "corte1", tema: "Investigación (público objetivo, referentes, materiales)", teoria: "Metodologías de investigación de producto; análisis de P.O.; estudio de referentes", tag: null },
  { n: 3, corte: "corte1", tema: "Conceptualización", teoria: "Técnicas de generación de conceptos; moodboard; brief de diseño", tag: "Nota 1" },
  { n: 4, corte: "corte1", tema: "Bocetos a mano", teoria: "Fundamentos de dibujo a mano alzada; perspectiva y proporción aplicada a producto", tag: null },
  { n: 5, corte: "corte1", tema: "Propuesta final (medidas, material, color, textura, funcionalidad)", teoria: "Ergonomía y selección de materiales; ficha técnica preliminar", tag: null },
  { n: 6, corte: "corte1", tema: "Digitalización — dibujo vectorial (Illustrator) + introducción a Fusion + dibujo lineal en Fusion", teoria: "Fundamentos de dibujo vectorial; interfaz y herramientas básicas de Fusion; sketch 2D en CAD", tag: "Nota 2 · 1er Parcial" },
  { n: 7, corte: "corte2", tema: "Modelado con formas básicas", teoria: "Primitivas geométricas; extrusión, revolución; modelado paramétrico", tag: null },
  { n: 8, corte: "corte2", tema: "Operaciones booleanas + gamificación (The Boolean Game)", teoria: "Unión, resta, intersección, diferencia; puente práctico hacia Fusion", tag: null },
  { n: 9, corte: "corte2", tema: "Modelado avanzado (parte 1)", teoria: "Fillets, chaflanes, patrones; superficies complejas", tag: null },
  { n: 10, corte: "corte2", tema: "Modelado avanzado (parte 2) + introducción a Photoshop", teoria: "Cierre del modelado de la lámpara; fundamentos de edición de imagen", tag: null },
  { n: 11, corte: "corte2", tema: "Generación de texturas + render y exportación", teoria: "Materiales y texturizado en Fusion; configuración de render; formatos de exportación", tag: "2do Parcial" },
  { n: 12, corte: "corte3", tema: "Concepto de producto + racionales", teoria: "Redacción de concepto de producto; justificación de decisiones de diseño", tag: null },
  { n: 13, corte: "corte3", tema: "Ficha técnica + planos y modelo 3D lineal", teoria: "Normas de dibujo técnico; acotación; vistas y planos", tag: null },
  { n: 14, corte: "corte3", tema: "Instrucciones (si aplica) + visualización del producto", teoria: "Render de presentación; redacción de instrucciones de uso o ensamble", tag: null },
  { n: 15, corte: "corte3", tema: "Impresión 3D + render final", teoria: "Introducción a slicer CURA; parámetros de impresión; render final de alta calidad", tag: null },
  { n: 16, corte: "corte3", tema: "Pieza P.O.P. + entrega final del manual digital", teoria: "Diseño de material P.O.P.; cierre y preparación de sustentación", tag: "Entrega Final" },
];
