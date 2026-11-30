import { BarChart3, Flame, MessageCircle, Sparkles, Zap } from 'lucide-react';
import { getLevelInfo } from '../utils/gamification';

export default function Header({
  xp,
  weekStreak,
  pendingBotCount,
  onOpenMonthReview,
  onFocusTelegram,
}) {
  const levelInfo = getLevelInfo(xp);

  return (
    <header className="z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-3.5 py-3 sm:gap-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white shadow-sm shadow-indigo-500/30">
            <Zap className="h-5 w-5 fill-white/90" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-extrabold tracking-tight text-slate-900">
                QuestFlow
              </span>
              <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 sm:inline-flex">
                Beta Demo
              </span>
            </div>
            <p className="hidden text-xs text-slate-500 sm:block">
              Misiones diarias · Sync cero fricción
            </p>
          </div>
        </div>

        {/* Center Gamification Indicators */}
        <div className="order-3 flex w-full flex-wrap items-center gap-2 pt-1 sm:gap-2.5 lg:order-2 lg:w-auto lg:pt-0">
          {/* Week-Streak Pill */}
          <div
            className="flex w-full items-center gap-2 rounded-2xl border border-orange-200/90 bg-gradient-to-r from-orange-50 to-amber-50 px-3 py-2 shadow-xs sm:w-auto sm:px-3.5"
            title="Racha semanal activa"
          >
            <Flame className="animate-flame h-5 w-5 shrink-0 fill-orange-500 text-orange-600" />
            <div className="leading-tight">
              <div className="font-display text-sm font-bold text-orange-950">
                {weekStreak} semanas en racha
              </div>
              <div className="text-[11px] font-medium text-orange-700/85">
                Meta semanal activa
              </div>
            </div>
          </div>

          {/* XP & Level Bar */}
          <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/90 px-3 py-2 sm:min-w-[235px] sm:flex-initial sm:px-3.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-600 font-display text-xs font-extrabold text-white shadow-xs">
              N{levelInfo.level}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-slate-800">
                  Nivel {levelInfo.level} · {levelInfo.title}
                </span>
                <span className="shrink-0 font-bold tabular-nums text-indigo-600">
                  {levelInfo.xp} XP
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 transition-all duration-500 ease-out"
                  style={{ width: `${levelInfo.progressPercent}%` }}
                />
              </div>
              <div className="mt-0.5 flex justify-between text-[10px] font-medium text-slate-400">
                <span>
                  {levelInfo.isMaxLevel
                    ? 'Nivel máximo alcanzado'
                    : `Faltan ${levelInfo.xpToNext} XP para Nivel ${levelInfo.level + 1}`}
                </span>
                <span className="tabular-nums">{levelInfo.progressPercent}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="order-2 flex items-center gap-1.5 sm:gap-2 lg:order-3">
          <button
            type="button"
            onClick={onOpenMonthReview}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700 sm:px-3 sm:text-sm"
          >
            <BarChart3 className="h-4 w-4 text-indigo-500" />
            <span className="hidden sm:inline">Month Review</span>
            <span className="sm:hidden">Review</span>
            <Sparkles className="hidden h-3.5 w-3.5 text-amber-500 sm:inline" />
          </button>

          <button
            type="button"
            onClick={onFocusTelegram}
            className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-500/25 transition hover:bg-sky-600 active:scale-[0.98] sm:text-sm"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Bot de Telegram</span>
            <span className="sm:hidden">Bot</span>
            {pendingBotCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-sky-600">
                {pendingBotCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
