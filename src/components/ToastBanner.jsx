import { Sparkles, X } from 'lucide-react';

export default function ToastBanner({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex max-w-sm flex-col gap-2 sm:right-6 sm:bottom-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-xp-pop pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg backdrop-blur-md ${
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
          <span className="flex-1">{toast.message}</span>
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
