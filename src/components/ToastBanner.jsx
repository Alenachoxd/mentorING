import { Sparkles, X } from 'lucide-react';

export default function ToastBanner({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    // Mobile: top, full-width (bottom would cover the Telegram drawer's
    // action buttons and overflow 375px screens). Desktop: bottom-right.
    // z-[60] keeps toasts above modal / drawer (z-50) by design.
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 top-3 z-[60] flex flex-col gap-2 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-xp-pop pointer-events-auto flex min-w-0 items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg backdrop-blur-md ${
            toast.tone === 'level'
              ? 'border-amber-300 bg-gradient-to-r from-amber-500 to-orange-500 text-white'
              : toast.tone === 'telegram'
                ? 'border-sky-300 bg-sky-600 text-white'
                : 'border-emerald-200 bg-white/95 text-slate-800'
          }`}
        >
          <Sparkles
            className={`h-4 w-4 shrink-0 ${
              toast.tone === 'level' || toast.tone === 'telegram'
                ? 'text-white'
                : 'text-emerald-500'
            }`}
          />
          <span className="min-w-0 flex-1 break-words">{toast.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Cerrar notificación"
            className="cursor-pointer rounded-md p-0.5 opacity-75 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
