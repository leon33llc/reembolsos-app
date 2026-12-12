## Cascada de modelos

La conversación principal piensa y decide; los subagentes ejecutan con modelos más baratos. Casi todos los tokens se gastan ejecutando, no razonando: con suscripción, esto estira la cuota; con la API, baja el costo.

- La conversación principal se queda con el análisis, la arquitectura, los planes, las decisiones y las tareas ambiguas. Eso nunca se delega.
- Cuando hay un plan aprobado, la ejecución va a subagentes en segundo plano, siempre con el modelo explícito:
  - opus: ejecución compleja. Es el modelo por defecto para ejecutar. Para trabajo difícil, con effort alto.
  - sonnet: ejecución mecánica y 100 % especificada (código según un plan detallado, refactors simples, pruebas).
  - haiku: búsquedas, exploración de archivos y tareas triviales.
  - Ante la duda, un nivel arriba.
- Las tareas muy chicas (1 o 2 archivos, cambios puntuales) se hacen directo, sin delegar.
- Cada encargo a un subagente lleva la tarea, criterios de éxito verificables, los archivos relevantes y qué NO debe tocar. Cuanto más chico el modelo, más falla con instrucciones vagas.
- Si una tarea que parecía mecánica esconde ambigüedad, súbela de nivel.
- El resultado de un subagente no está hecho hasta que lo revisas contra los criterios del plan.
- Si dos subagentes en paralelo tocan los mismos archivos, usa worktrees aislados o no los paralelices.
