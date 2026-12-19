# AI Usage Log

> Registro curado de cómo se usó IA en esta solución. Una entrada por bloque de trabajo:
> objetivo, prompts representativos, qué se aceptó/ajustó/rechazó y cómo se verificó.
> Resumen final en `CHALLENGE_SUBMISSION.md`.

## Paso 0 — Baseline y setup (inicio de sesión)

- Objetivo/plan: verificar el repo tal como está (baseline), preparar gitignore/dockerignore y esqueletos de documentación.
- Prompt(s) representativo(s): "Revisa el repo y confirma los fallos del baseline: generador de 9 códigos, Map global, sin persistencia, Dockerfile sin Prisma."
- Salida IA aceptada/ajustada/rechazada: se aceptó la confirmación del baseline tras verificarla manualmente (typecheck + dev server + lectura directa de ficheros).
- Verificación: `pnpm typecheck` OK; dev server responde 200 en `/` y 404 en `/s/aa`.
- Decisión propia/tradeoff: fork + rama `jhon-barrios/url-shortener`; SQLite elegido sobre Postgres por reproducibilidad para el revisor (ver commits).
- Commit: (este bloque)
