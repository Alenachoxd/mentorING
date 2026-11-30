import {
  Calendar,
  CheckCircle2,
  GraduationCap,
  MapPin,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

const VOTE_OPTIONS = [
  {
    key: 'going',
    label: 'Voy ✅',
    activeClass:
      'border-emerald-400 bg-emerald-50 text-emerald-800 ring-1 ring-emerald-300',
  },
  {
    key: 'maybe',
    label: 'Quizás 🤔',
    activeClass:
      'border-amber-400 bg-amber-50 text-amber-800 ring-1 ring-amber-300',
  },
  {
    key: 'cant',
    label: 'No puedo ❌',
    activeClass:
      'border-rose-300 bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  },
];

export default function SocialWorkshopsView({
  outings,
  workshops,
  onVoteOuting,
  onCompleteWorkshopSession,
}) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left Column: Organizar Salidas */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-xs">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Organizar Salidas
              </h2>
              <p className="text-xs text-slate-500">
                Encuentros presenciales de la comunidad sin fricción
              </p>
            </div>
          </div>

          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
            {outings.length} activas
          </span>
        </div>

        <div className="space-y-4">
          {outings.map((outing) => {
            const totalConfirmed = outing.votes.going;
            return (
              <article
                key={outing.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-emerald-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <Calendar className="h-3 w-3" />
                      {outing.date}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                      {outing.title}
                    </h3>
                  </div>

                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold tabular-nums text-slate-700">
                    {totalConfirmed} van · {outing.votes.maybe} quizás
                  </span>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {outing.description}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50/90 px-3 py-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-rose-500" />
                    {outing.location}
                  </span>

                  {/* Attendee Avatars */}
                  <div className="flex items-center">
                    <div className="flex -space-x-2">
                      {outing.attendees.map((person) => (
                        <div
                          key={person.initials + person.name}
                          title={person.name}
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold text-white ring-2 ring-white ${person.color}`}
                        >
                          {person.initials}
                        </div>
                      ))}
                      {outing.userVote === 'going' && (
                        <div
                          title="Tú"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white ring-2 ring-white"
                        >
                          Tú
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Interactive Vote Buttons */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {VOTE_OPTIONS.map((opt) => {
                    const isActive = outing.userVote === opt.key;
                    const count = outing.votes[opt.key];
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onVoteOuting(outing.id, opt.key)}
                        className={`flex min-w-[96px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                          isActive
                            ? opt.activeClass
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Right Column: Talleres & Aprendizaje */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Talleres & Aprendizaje
              </h2>
              <p className="text-xs text-slate-500">
                Sesiones prácticas que suman XP directo a tu perfil
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
            <Zap className="h-3.5 w-3.5" />
            +25 XP / sesión
          </span>
        </div>

        <div className="space-y-4">
          {workshops.map((ws) => {
            const pct = Math.min(
              100,
              Math.round((ws.completedSessions / ws.totalSessions) * 100)
            );
            const isFinished = ws.completedSessions >= ws.totalSessions;

            return (
              <article
                key={ws.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition hover:border-indigo-200"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
                      <Sparkles className="h-3 w-3" />
                      {ws.host}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-slate-900">
                      {ws.title}
                    </h3>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                      isFinished
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {ws.completedSessions}/{ws.totalSessions} sesiones
                  </span>
                </div>

                <p className="mt-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">
                    Próximo tema:
                  </span>{' '}
                  {ws.nextTopic}
                </p>

                {/* Progress Bar */}
                <div className="mt-3.5">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ease-out ${
                        isFinished
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                          : 'bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-slate-500">
                    <span>{pct}% completado</span>
                    <span className="font-semibold text-indigo-600">
                      +{ws.xpPerSession} XP por sesión
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  {isFinished ? (
                    <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>✓ Taller completado</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onCompleteWorkshopSession(ws.id)}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-500/20 transition hover:brightness-105 active:scale-[0.99]"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>
                        Unirme / Completar sesión (+{ws.xpPerSession} XP)
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
