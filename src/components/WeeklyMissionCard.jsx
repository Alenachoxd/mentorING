import { CheckCircle2, Circle, Sparkles, Trophy } from 'lucide-react';

export default function WeeklyMissionCard({ mission, onToggleStep }) {
  const completedSteps = mission.steps.filter((s) => s.done).length;
  const totalSteps = mission.steps.length;
  const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const isAllDone = completedSteps === totalSteps && totalSteps > 0;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white via-indigo-50/40 to-violet-50/60 p-5 shadow-sm">
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-indigo-200/30 blur-2xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <span className="text-[11px] font-bold tracking-wider text-indigo-600 uppercase">
              Weekly Mission
            </span>
            <p className="text-xs text-slate-500">Misión principal de la semana</p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
            isAllDone
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          {isAllDone && <Sparkles className="h-3.5 w-3.5" />}
          {completedSteps}/{totalSteps} completado
        </span>
      </div>

      <h2 className="relative mt-3 font-display text-base leading-snug font-bold text-slate-900">
        {mission.title}
      </h2>

      {/* Progress Bar */}
      <div className="relative mt-3">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-100/90">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${
              isAllDone
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                : 'bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-500'
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span>{percent}% de avance semanal</span>
          <span className="font-semibold text-indigo-600">
            {mission.rewardClaimed
              ? `Bonus +${mission.rewardXp} XP reclamado ✓`
              : `Bonus al 5/5: +${mission.rewardXp} XP`}
          </span>
        </div>
      </div>

      {/* Interactive Milestones */}
      <ul className="relative mt-4 space-y-1.5">
        {mission.steps.map((step) => (
          <li key={step.id}>
            <button
              type="button"
              onClick={() => onToggleStep(step.id)}
              className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                step.done
                  ? 'bg-emerald-50/70 text-slate-500 hover:bg-emerald-100/60'
                  : 'bg-white/80 text-slate-700 shadow-2xs hover:bg-white'
              }`}
            >
              {step.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 transition-transform group-hover:scale-105" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-500" />
              )}
              <span className={`flex-1 ${step.done ? 'line-through' : 'font-medium'}`}>
                {step.label}
              </span>
              {!step.done && (
                <span className="shrink-0 rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 opacity-0 transition group-hover:opacity-100">
                  +30 XP
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
