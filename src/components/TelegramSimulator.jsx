import { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  Bot,
  Check,
  CheckCheck,
  Clock,
  Sparkles,
  X,
} from 'lucide-react';

const DESKTOP_QUERY = '(min-width: 1024px)';

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);
  return isDesktop;
}

export default function TelegramSimulator({
  messages,
  tasks,
  onCompleteFromTelegram,
  onSnoozeFromTelegram,
  onSimulatePing,
  highlighted,
  isDrawerOpen,
  onCloseDrawer,
}) {
  const feedRef = useRef(null);
  const isDesktop = useIsDesktop();
  const showDrawer = !isDesktop && isDrawerOpen;

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages.length, isDrawerOpen, isDesktop]);

  // Close a stale drawer if the viewport grows to desktop
  useEffect(() => {
    if (isDesktop && isDrawerOpen && onCloseDrawer) onCloseDrawer();
  }, [isDesktop, isDrawerOpen, onCloseDrawer]);

  // Mobile drawer: Escape to close + lock background scroll
  useEffect(() => {
    if (!showDrawer) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseDrawer) onCloseDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showDrawer, onCloseDrawer]);

  const pendingTasksCount = tasks.filter((t) => !t.completed).length;

  const content = (
    <section
      className={`flex h-[min(580px,84dvh)] flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)] lg:max-h-[760px] ${
        highlighted
          ? 'animate-bot-glow border-sky-400 ring-2 ring-sky-300/70'
          : 'border-slate-200/90'
      }`}
    >
      {/* Telegram Chat Header */}
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/30">
            <Bot className="h-5 w-5 text-white" />
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-sky-600" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-display text-sm font-bold">@QuestFlowBot</h2>
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-semibold">
                BOT
              </span>
            </div>
            <p className="text-[11px] text-sky-100">
              Recordatorios en 1 clic · Sync bidireccional
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-50 ring-1 ring-emerald-200/40 sm:inline-flex">
            En vivo
          </span>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Cerrar simulador de Telegram"
              className="cursor-pointer rounded-lg p-1 text-white/80 hover:bg-white/15 hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Viewport */}
      <div
        ref={feedRef}
        className="telegram-bg nice-scroll flex-1 space-y-3 overflow-y-auto p-3.5"
      >
        <div className="mx-auto w-fit rounded-full bg-slate-900/25 px-3 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
          Hoy · Canal directo con tu Dashboard
        </div>

        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const linkedTask = msg.taskId
            ? tasks.find((t) => t.id === msg.taskId)
            : null;

          return (
            <div
              key={msg.id}
              className={`animate-msg-in flex flex-col ${
                isUser ? 'items-end' : 'items-start'
              }`}
            >
              {/* Bubble */}
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                  isUser
                    ? 'rounded-br-sm bg-emerald-100 text-slate-800'
                    : 'rounded-bl-sm bg-white text-slate-800'
                }`}
              >
                <p className="whitespace-pre-line break-words">{msg.text}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>{msg.time}</span>
                  {isUser && <CheckCheck className="h-3 w-3 text-sky-500" />}
                </div>
              </div>

              {/* Telegram Inline Keyboard Buttons */}
              {!isUser && msg.taskId && (
                <div className="mt-1.5 flex w-[90%] flex-col gap-1">
                  {linkedTask ? (
                    linkedTask.completed ? (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/85 px-3 py-1.5 text-[11px] font-semibold text-white shadow-2xs backdrop-blur-xs">
                        <Check className="h-3.5 w-3.5" />
                        <span>
                          Completada en QuestFlow (+{linkedTask.xp} XP)
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => onCompleteFromTelegram(linkedTask.id)}
                          className="flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-slate-900/75 px-2.5 py-2 text-[11px] font-semibold text-white shadow-2xs backdrop-blur-xs transition hover:bg-emerald-600 active:scale-[0.98]"
                        >
                          <span>✅ Completar</span>
                          <span className="text-emerald-300">
                            +{linkedTask.xp} XP
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={linkedTask.snoozed}
                          onClick={() => onSnoozeFromTelegram(linkedTask.id)}
                          className={`flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold shadow-2xs backdrop-blur-xs transition ${
                            linkedTask.snoozed
                              ? 'cursor-default bg-slate-700/50 text-slate-200'
                              : 'cursor-pointer bg-slate-900/65 text-white hover:bg-sky-600 active:scale-[0.98]'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          <span>
                            {linkedTask.snoozed ? 'Pospuesta 1h ✓' : 'Posponer 1h'}
                          </span>
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="rounded-xl bg-slate-900/35 px-3 py-1.5 text-center text-[11px] font-medium text-white/90">
                      Tarea eliminada del tablero
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Simulator Action Footer */}
      <div className="border-t border-slate-200/80 bg-white p-3.5">
        <button
          type="button"
          onClick={onSimulatePing}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-sky-500/20 transition hover:brightness-105 active:scale-[0.99]"
        >
          <BellRing className="h-4 w-4" />
          <span>Simular ping del bot</span>
          <Sparkles className="h-3.5 w-3.5 text-amber-200" />
        </button>
        <p className="mt-2 text-center text-[11px] text-slate-500">
          {pendingTasksCount > 0
            ? 'Toca "✅ Completar" arriba para ver el dashboard actualizarse al instante.'
            : '¡Todas las misiones de hoy completadas! Prueba simular un ping.'}
        </p>
      </div>
    </section>
  );

  // Render the chat ONCE (a duplicated tree shared `feedRef` and broke
  // auto-scroll, plus doubled DOM / headings).
  if (isDesktop) return content;

  if (!showDrawer) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Simulador de Telegram"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-3 backdrop-blur-xs sm:items-center"
      onClick={onCloseDrawer}
    >
      <div
        className="w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </div>
    </div>
  );
}
