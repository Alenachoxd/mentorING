import { useEffect } from 'react';
import {
  Award,
  Flame,
  Repeat,
  Send,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import { getLevelInfo } from '../utils/gamification';

export default function MonthReviewModal({
  isOpen,
  onClose,
  tasks,
  weekStreak,
  xp,
  monthHistory,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !monthHistory) return null;

  const levelInfo = getLevelInfo(xp);

  const todayOneShotDone = tasks.filter(
    (t) => t.completed && t.type === 'one-shot'
  ).length;
  const todayRecurrenteDone = tasks.filter(
    (t) => t.completed && t.type === 'recurrente'
  ).length;
  const todayTelegramDone = tasks.filter(
    (t) => t.completed && t.completedVia === 'telegram'
  ).length;

  const totalOneShot = monthHistory.baseCompletedOneShot + todayOneShotDone;
  const totalRecurrente =
    monthHistory.baseCompletedRecurrente + todayRecurrenteDone;
  const totalCompleted = totalOneShot + totalRecurrente;
  const totalPlanned = monthHistory.baseTotalPlanned + tasks.length;
  const completionRate = Math.min(
    100,
    Math.round((totalCompleted / Math.max(1, totalPlanned)) * 100)
  );

  const oneShotPct =
    totalCompleted > 0 ? Math.round((totalOneShot / totalCompleted) * 100) : 50;
  const recurrentePct = 100 - oneShotPct;
  const telegramTotal =
    monthHistory.baseTelegramCompletedCount + todayTelegramDone;
  const telegramShare =
    totalCompleted > 0 ? Math.round((telegramTotal / totalCompleted) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="month-review-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="animate-xp-pop relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Wrapped Gradient Banner */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 p-6 text-white sm:p-7">
          <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 left-10 h-32 w-32 rounded-full bg-cyan-300/25 blur-2xl" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar resumen mensual"
            className="absolute top-4 right-4 cursor-pointer rounded-full bg-white/15 p-2 text-white transition hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span>QuestFlow Wrapped</span>
          </div>

          <h2
            id="month-review-title"
            className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            Tu Resumen de {monthHistory.monthName} ✨
          </h2>
          <p className="mt-1.5 max-w-lg text-sm text-indigo-100">
            Cerraste{' '}
            <span className="font-bold text-white">
              {totalCompleted} misiones
            </span>{' '}
            con foco constante y alcanzaste el{' '}
            <span className="font-bold text-white">
              Nivel {levelInfo.level} ({levelInfo.title})
            </span>
            .
          </p>
        </div>

        {/* Body Metrics */}
        <div className="space-y-5 p-6">
          {/* Top KPI Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <TrendingUp className="h-4 w-4" />
                <span>Cumplimiento mensual</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-emerald-900 tabular-nums">
                  {completionRate}%
                </span>
                <span className="text-xs font-semibold text-emerald-700">
                  {totalCompleted}/{totalPlanned}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-emerald-200/70">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-orange-200/80 bg-orange-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                <Flame className="h-4 w-4 fill-orange-500 text-orange-600" />
                <span>Mejor racha</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-extrabold text-orange-950 tabular-nums">
                  {weekStreak} sem
                </span>
                <span className="text-xs font-semibold text-orange-700">
                  ({monthHistory.bestDailyStreak} días)
                </span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-orange-800/80">
                Tu día más productivo: {monthHistory.topDay}
              </p>
            </div>

            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                <Send className="h-4 w-4" />
                <span>Cero fricción (Bot)</span>
              </div>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-extrabold text-sky-950 tabular-nums">
                  {telegramShare}%
                </span>
                <span className="text-xs font-semibold text-sky-700">
                  ({telegramTotal} tareas)
                </span>
              </div>
              <p className="mt-2 text-[11px] font-medium text-sky-800/80">
                Resueltas directo desde Telegram
              </p>
            </div>
          </div>

          {/* Distribution: Recurrente vs One-Shot */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Distribución: Recurrentes vs One-Shot
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                {totalCompleted} completadas en total
              </span>
            </div>

            <div className="mt-3 flex h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="bg-indigo-500 transition-all duration-500"
                style={{ width: `${recurrentePct}%` }}
                title={`Recurrentes: ${recurrentePct}%`}
              />
              <div
                className="bg-amber-400 transition-all duration-500"
                style={{ width: `${oneShotPct}%` }}
                title={`One-Shot: ${oneShotPct}%`}
              />
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <Repeat className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      Recurrentes (Hábitos)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Constancia semanal
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-sm font-extrabold text-indigo-700 tabular-nums">
                    {recurrentePct}%
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {totalRecurrente} tareas
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Zap className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-bold text-slate-800">
                      One-Shot (Entregables)
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Impacto puntual
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-sm font-extrabold text-amber-700 tabular-nums">
                    {oneShotPct}%
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {totalOneShot} tareas
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Positive Wrapped Highlight */}
          <div className="flex items-start gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Award className="h-5 w-5" />
            </div>
            <div className="flex-1 text-xs leading-relaxed text-slate-700">
              <p className="font-display text-sm font-bold text-indigo-950">
                ¡Ritmo de top 5% en consistencia!
              </p>
              <p className="mt-0.5">
                Combinaste hábitos diarios con entregables de alto impacto como
                postulaciones y tu prototipo en mentorING. Mantener recordatorios
                vía Telegram redujo la postergación y sostuvo tu racha de{' '}
                <strong>{weekStreak} semanas</strong>.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
