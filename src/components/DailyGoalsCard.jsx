import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ListChecks,
  Plus,
  Repeat,
  Send,
  Trash2,
  Zap,
} from 'lucide-react';

export default function DailyGoalsCard({
  tasks,
  onToggleTask,
  onToggleSubstep,
  onDeleteTask,
  onAddTask,
}) {
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('one-shot');
  const [filter, setFilter] = useState('all');
  const [expandedTaskIds, setExpandedTaskIds] = useState(() => {
    const firstWithSubsteps = tasks.find(
      (t) => Array.isArray(t.substeps) && t.substeps.length > 0 && !t.completed
    );
    return firstWithSubsteps ? { [firstWithSubsteps.id]: true } : {};
  });

  const toggleExpand = (taskId) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const completedCount = tasks.filter((t) => t.completed).length;
  const recurrenteCount = tasks.filter((t) => t.type === 'recurrente').length;
  const oneShotCount = tasks.filter((t) => t.type === 'one-shot').length;

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    return task.type === filter;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onAddTask(trimmed, newType);
    setNewTitle('');
    // Make sure the freshly added task is visible under the current filter
    if (filter !== 'all' && filter !== newType) setFilter('all');
  };

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Daily Goals
          </h2>
          <p className="text-xs text-slate-500">
            Tareas de hoy ·{' '}
            <span className="font-semibold text-emerald-600">
              {completedCount}/{tasks.length} listas
            </span>
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Todas ({tasks.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('recurrente')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              filter === 'recurrente'
                ? 'bg-white text-indigo-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Recurrente ({recurrenteCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('one-shot')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 transition ${
              filter === 'one-shot'
                ? 'bg-white text-amber-700 shadow-2xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            One-Shot ({oneShotCount})
          </button>
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-4 rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            aria-label="Título de la nueva misión"
            maxLength={120}
            enterKeyHint="done"
            placeholder="Agregar nueva misión rápida..."
            className="min-w-0 flex-1 bg-transparent px-1.5 py-1 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Agregar</span>
          </button>
        </div>

        {/* Task Type Selector */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
          <span className="text-[11px] font-medium text-slate-500">Tipo:</span>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNewType('one-shot')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                newType === 'one-shot'
                  ? 'bg-amber-100 text-amber-800 ring-1 ring-amber-300'
                  : 'bg-white text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Zap className="h-3 w-3" />
              One-Shot (+40 XP)
            </button>
            <button
              type="button"
              onClick={() => setNewType('recurrente')}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                newType === 'recurrente'
                  ? 'bg-indigo-100 text-indigo-800 ring-1 ring-indigo-300'
                  : 'bg-white text-slate-500 hover:bg-slate-100'
              }`}
            >
              <Repeat className="h-3 w-3" />
              Recurrente (+25 XP)
            </button>
          </div>
        </div>
      </form>

      {/* Task List */}
      <ul className="mt-4 space-y-2">
        {filteredTasks.length === 0 ? (
          <li className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-400">
            No hay tareas en esta categoría. ¡Agrega una arriba!
          </li>
        ) : (
          filteredTasks.map((task) => {
            const isRecurrente = task.type === 'recurrente';
            return (
              <li
                key={task.id}
                className={`group flex items-start gap-3 rounded-xl border p-3 transition-all duration-200 ${
                  task.completed
                    ? 'border-emerald-200/70 bg-emerald-50/40'
                    : 'border-slate-200/80 bg-white hover:border-indigo-200 hover:shadow-xs'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleTask(task.id)}
                  aria-label={
                    task.completed
                      ? `Desmarcar ${task.title}`
                      : `Completar ${task.title}`
                  }
                  className={`mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-all ${
                    task.completed
                      ? 'border-emerald-500 bg-emerald-500 text-white shadow-2xs'
                      : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm leading-snug break-words transition ${
                      task.completed
                        ? 'text-slate-400 line-through'
                        : 'font-medium text-slate-800'
                    }`}
                  >
                    {task.title}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {isRecurrente ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                        <Repeat className="h-3 w-3" />
                        Recurrente
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200/70">
                        <Zap className="h-3 w-3" />
                        One-Shot
                      </span>
                    )}

                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                        task.completed
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      +{task.xp} XP
                    </span>

                    {task.snoozed && !task.completed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                        <Clock className="h-3 w-3" />
                        Pospuesta 1h
                      </span>
                    )}

                    {task.completed && task.completedVia === 'telegram' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                        <Send className="h-2.5 w-2.5" />
                        vía Telegram
                      </span>
                    )}

                    {Array.isArray(task.substeps) && task.substeps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(task.id)}
                        aria-expanded={Boolean(expandedTaskIds[task.id])}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <ListChecks className="h-3 w-3" />
                        <span>
                          Paso a paso{' '}
                          {task.substeps.filter((s) => s.done).length}/
                          {task.substeps.length}
                        </span>
                        {expandedTaskIds[task.id] ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    )}
                  </div>

                  {/* Expandable Micro-steps Checklist */}
                  {Array.isArray(task.substeps) &&
                    task.substeps.length > 0 &&
                    expandedTaskIds[task.id] && (
                      <ul className="mt-2.5 space-y-1 border-l-2 border-indigo-100 pl-2.5">
                        {task.substeps.map((sub) => (
                          <li key={sub.id}>
                            <button
                              type="button"
                              onClick={() => onToggleSubstep(task.id, sub.id)}
                              className="group/sub flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left text-xs transition hover:bg-slate-50"
                            >
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                                  sub.done
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-300 bg-white text-transparent group-hover/sub:border-indigo-400'
                                }`}
                              >
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                              <span
                                className={`flex-1 ${
                                  sub.done
                                    ? 'text-slate-400 line-through'
                                    : 'font-medium text-slate-700'
                                }`}
                              >
                                {sub.label}
                              </span>
                              {!sub.done && (
                                <span className="text-[10px] font-semibold text-indigo-500 opacity-0 transition group-hover/sub:opacity-100">
                                  +5 XP
                                </span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteTask(task.id)}
                  aria-label={`Eliminar ${task.title}`}
                  className="shrink-0 cursor-pointer rounded-lg p-1.5 text-slate-300 opacity-100 transition hover:bg-rose-50 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
