import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Layers,
  Repeat,
  RotateCcw,
  Zap,
} from 'lucide-react';

const STAGES = [
  {
    id: 'backlog',
    title: 'Backlog / Ideas',
    dotClass: 'bg-slate-400',
    badgeClass: 'bg-slate-100 text-slate-700',
    containerClass: 'border-slate-200/90 bg-slate-50/70',
  },
  {
    id: 'in_progress',
    title: 'En Curso (Paso a Paso)',
    dotClass: 'bg-indigo-500',
    badgeClass: 'bg-indigo-100 text-indigo-700',
    containerClass: 'border-indigo-200/80 bg-indigo-50/40',
  },
  {
    id: 'done',
    title: 'Completado',
    dotClass: 'bg-emerald-500',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    containerClass: 'border-emerald-200/80 bg-emerald-50/40',
  },
];

export default function WorkflowBoard({ tasks, onMoveStage }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Flujo Paso a Paso
            </h2>
            <p className="text-[11px] text-slate-500">
              Mueve tus misiones sin fricción
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
          Sync en vivo
        </span>
      </div>

      <div className="mt-4 space-y-3">
        {STAGES.map((stage) => {
          const stageTasks = tasks.filter((t) => {
            if (stage.id === 'done') return t.completed || t.stage === 'done';
            if (t.completed) return false;
            return (t.stage || 'backlog') === stage.id;
          });

          return (
            <div
              key={stage.id}
              className={`rounded-xl border p-3 ${stage.containerClass}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${stage.dotClass}`} />
                  <h3 className="text-xs font-bold text-slate-800">
                    {stage.title}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${stage.badgeClass}`}
                >
                  {stageTasks.length}
                </span>
              </div>

              {stageTasks.length === 0 ? (
                <p className="mt-2.5 rounded-lg border border-dashed border-slate-200/80 py-2.5 text-center text-[11px] text-slate-400">
                  Sin misiones en esta etapa
                </p>
              ) : (
                <ul className="mt-2.5 space-y-1.5">
                  {stageTasks.map((task) => {
                    const isRecurrente = task.type === 'recurrente';
                    return (
                      <li
                        key={task.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/90 bg-white px-3 py-2 shadow-2xs transition hover:border-slate-200"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          {isRecurrente ? (
                            <Repeat className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                          ) : (
                            <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                          )}
                          <span
                            className={`truncate text-xs ${
                              stage.id === 'done'
                                ? 'text-slate-400 line-through'
                                : 'font-medium text-slate-700'
                            }`}
                            title={task.title}
                          >
                            {task.title}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {stage.id === 'backlog' && (
                            <button
                              type="button"
                              onClick={() => onMoveStage(task.id, 'in_progress')}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
                            >
                              <span>Iniciar</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          )}

                          {stage.id === 'in_progress' && (
                            <button
                              type="button"
                              onClick={() => onMoveStage(task.id, 'done')}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Listo</span>
                            </button>
                          )}

                          {stage.id === 'done' && (
                            <button
                              type="button"
                              onClick={() => onMoveStage(task.id, 'in_progress')}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:bg-slate-200"
                              title="Reabrir tarea"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Reabrir</span>
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-400">
        <CircleDot className="h-3.5 w-3.5 text-indigo-400" />
        <span>Cada avance actualiza tus Daily Goals y XP automáticamente.</span>
      </div>
    </section>
  );
}
