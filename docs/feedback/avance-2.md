# Feedback del Avance 2 (PRD, brand board y sistema de diseño)

**Equipo:** Juan Burgos Landazuri y Emilio Puga · **Recibido:** 30 de noviembre de 2026

## Texto del docente

> Es una entrega completa y cuidada. El PRD tiene objetivos que el cliente puede comprobar, 26 reglas en tabla y una trazabilidad que registra cuando una respuesta posterior corrige a otra (A-01 corrige P-02 sobre el usuario master). El proceso de diseño está completo: brief, tres direcciones, elección, crítica, auditoría y un registro de hallazgos aceptados y rechazados. Los dos integrantes aparecen en el historial. Para mejorar, revisen que cada regla sea una sola decisión: algunas mezclan permisos y datos, y será más fácil escribir criterios DADO/CUANDO/ENTONCES si están separadas. El repositorio tiene ruido: las carpetas ejemplos/ y docs/fuentes/ incluyen archivos del curso (guías e instrucciones), y el agente del Avance 3 los va a leer como contexto del proyecto. Muévanlos fuera o indíquenle en AGENTS.md que los ignore. El brand board carga las fuentes desde Google Fonts: inclúyanlas en el repositorio para que sea autocontenido. Por último, el commit del 29 de noviembre llegó después de la fecha de entrega. Es menor, pero cuiden ese límite en el Avance 3.

## Qué hicimos con cada punto

| Id | Punto | Qué se hizo | Dónde |
| --- | --- | --- | --- |
| F-1 | Cada regla debe ser una sola decisión; algunas mezclan permisos y datos. | Las reglas que mezclaban decisiones se partieron en sub-reglas (R2.1, R2.2…). Se conserva el número padre para que las citas R-xx del DESIGN.md, del brand board y de los hallazgos sigan valiendo. La trazabilidad apunta ahora a cada sub-regla. Las specs del Avance 3 escriben sus criterios DADO / CUANDO / ENTONCES contra las sub-reglas. PRD pasa a la versión 1.1. | `docs/prd/PRD.md` §6 y §9; `docs/specs/` |
| F-2 | Ruido: `ejemplos/` y archivos del curso en `docs/fuentes/`. | `ejemplos/` salió del repositorio (sigue en la copia local de un integrante, ignorada por `.gitignore`). `docs/fuentes/` se queda porque tiene fuentes del proyecto; `AGENTS.md` separa cuáles son fuente del proyecto y cuáles son del curso y deben ignorarse. | `.gitignore`, `AGENTS.md` |
| F-3 | El brand board carga las fuentes desde Google Fonts. | Big Shoulders Display 900 y Sora (variable, 400–600), subsets latin y latin-ext, quedan en el repositorio con sus licencias SIL OFL 1.1. El brand board las declara con `@font-face` local y ya no tiene referencias externas. El DESIGN.md fija que las fuentes van autoalojadas también en la app. | `docs/diseno/fonts/`, `docs/diseno/brand-board.html`, `DESIGN.md` §5.3 |
| F-4 | El commit del 29 de noviembre llegó después de la fecha. | El plan del Avance 3 deja margen antes del 2 de diciembre. | `docs/backlog/historial/plan-avance-3.md` |
