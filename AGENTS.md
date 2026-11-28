# Agent instructions

The source of truth is `prd/PRD-1-extension.md`. Follow Appendix A in that document for environment, rules, and working method.

When executing a stage:
- Read the stage and its referenced sections before implementation.
- Write `docs/stage-N-plan.md` first.
- Commit small conventional changes.
- Run lint, typecheck, unit tests, and `web-ext lint` before declaring done.
- Finish with `docs/stage-N-report.md` and stop; do not start the next stage.

Product codename: `lookback`.
