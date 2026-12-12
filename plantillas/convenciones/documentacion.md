## Documentación del proyecto

Ajusta los números a tu proyecto. Si el CLAUDE.md de un proyecto define otro límite, manda el del proyecto.

- Tres capas, según cómo se carga cada archivo:
  - Se carga en cada sesión: el CLAUDE.md y lo que importa con @. Máximo 25 KB.
  - Se abre cuando hace falta: docs/*.md (arquitectura, base de datos, seguridad, planes activos). Máximo 50 KB por archivo.
  - Histórico: changelog viejo, auditorías cerradas y planes terminados, en la carpeta archive/ de cada carpeta. Máximo 100 KB.
- En el CLAUDE.md va solo lo que hay que saber antes de actuar: prohibiciones, convenciones que se rompen sin darse cuenta, stack, comandos y estado. Lo que se consulta por tema (diseño de una feature, esquema de la base, historial, ejemplos largos) va en docs/, con un enlace desde el CLAUDE.md.
- Si el CLAUDE.md se acerca al límite, no recortes reglas: mueve a docs/ lo que es documentación disfrazada de regla.
- Mantén docs/INDEX.md con una línea por archivo: qué contiene y si se abre bajo demanda. Actualízalo en el mismo cambio que crea o borra un archivo.
- Si el proyecto tiene ESTADO.md (importado con @ desde el CLAUDE.md), es la única fuente del estado: hecho, siguiente paso y pendientes. Los demás archivos apuntan a él y no lo repiten.
- Planes de trabajo:
  - Todo plan nace en docs/planes-local/, salvo que te diga que es del equipo. Esa carpeta va siempre en el .gitignore: antes de escribir el primer plan, confírmalo con git check-ignore.
  - Los planes del equipo van en docs/planes-team/ y se versionan. Pasar un plan de local a team lo decido yo.
  - Nada versionado menciona un plan local: ni el índice, ni el CLAUDE.md, ni los mensajes de commit.
  - Un plan terminado o descartado va al archive/ de su misma carpeta. Además, actualiza la documentación principal con lo que quedó hecho: el plan cuenta la intención; la documentación, el resultado.
- Todo .md de más de 20 KB lleva tabla de contenidos, solo con encabezados y nunca con números de línea.
- Changelog: el archivo principal guarda las últimas 5 versiones; las anteriores van a docs/changelog/.
- La documentación la redacta quien hizo el trabajo, con el modelo de la sesión. Mover secciones, archivar o actualizar enlaces se puede delegar a un modelo menor.
- Al escribir o editar un .md, aplica estas reglas. Si encuentras un archivo existente fuera de norma, avísame; no lo reorganices por tu cuenta.
