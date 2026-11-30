import { CalendarCheck2, Check } from 'lucide-react';

export default function WeeklyTracker({ weekDays, tasks }) {
  const totalToday = tasks.length;
  const completedToday = tasks.filter((t) => t.completed).length;
  const todayPercent =
    totalToday > 0 ? Math.round((completedToday / totalToday) * 100) : 0;
  const todayMetGoal = totalToday > 0 && completedToday >= Math.ceil(totalToday / 2);

  const completedDaysCount =
    weekDays.filter((d) => d.status === 'done').length + (todayMetGoal ? 1 : 0);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CalendarCheck2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-sm font-bold text-slate-900">
              Mapa Semanal
            </h2>
            <p className="text-[11px] text-slate-500">
              Metas diarias cumplidas (Lun–Dom)
            </p>
          </div>
        </div>

        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
          {completedDaysCount}/7 días
        </span>
      </div>

      {/* 7-Day Grid */}
      <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5">
        {weekDays.map((day) => {
          const isToday = Boolean(day.isToday);
          const isDone = day.status === 'done' || (isToday && todayMetGoal);
          const isUpcoming = day.status === 'upcoming';

          return (
            <div
              key={day.key}
              title={
                isToday
                  ? `Hoy (${day.name}): ${completedToday}/${totalToday} tareas`
                  : day.name
              }
              className={`flex flex-col items-center rounded-xl border py-2 transition sm:py-2.5 ${
                isToday
                  ? isDone
                    ? 'border-emerald-300 bg-emerald-50 ring-2 ring-emerald-200/70'
                    : 'border-indigo-300 bg-indigo-50/70 ring-2 ring-indigo-100'
                  : isDone
                    ? 'border-emerald-200/80 bg-emerald-50/60'
                    : 'border-slate-200/70 bg-slate-50/70'
              }`}
            >
              <span
                className={`text-[11px] font-bold ${
                  isToday
                    ? 'text-indigo-700'
                    : isDone
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                }`}
              >
                {day.key}
              </span>

              <div
                className={`mt-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition sm:h-7 sm:w-7 sm:text-[11px] ${
                  isDone
                    ? 'bg-emerald-500 text-white shadow-2xs'
                    : isToday
                      ? 'bg-white text-indigo-700 ring-1 ring-indigo-300'
                      : isUpcoming
                        ? 'bg-slate-200/70 text-slate-400'
                        : 'bg-slate-200 text-slate-500'
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                ) : isToday ? (
                  `${todayPercent}%`
                ) : (
                  '·'
                )}
              </div>

              <span className="mt-1 text-[9px] font-semibold text-slate-500">
                {isToday ? 'Hoy' : isDone ? 'Meta ✓' : 'Próx.'}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        {todayMetGoal
          ? '✅ ¡Meta diaria de hoy asegurada! Sigues sumando a tu racha semanal.'
          : `Completa ${Math.max(0, Math.ceil(totalToday / 2) - completedToday)} tarea(s) más hoy para sellar el día en verde.`}
      </p>
    </section>
  );
}
