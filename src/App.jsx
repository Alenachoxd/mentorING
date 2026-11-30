import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, RotateCcw } from 'lucide-react';
import CanvasMapView from './components/CanvasMapView';
import DailyGoalsCard from './components/DailyGoalsCard';
import Header from './components/Header';
import MonthReviewModal from './components/MonthReviewModal';
import SocialWorkshopsView from './components/SocialWorkshopsView';
import TelegramSimulator from './components/TelegramSimulator';
import ToastBanner from './components/ToastBanner';
import WeeklyMissionCard from './components/WeeklyMissionCard';
import WeeklyTracker from './components/WeeklyTracker';
import WorkflowBoard from './components/WorkflowBoard';
import { STORAGE_KEY, createInitialState } from './data/initialData';
import { sanitizeState } from './data/sanitizeState';
import { createId, formatTimeNow, getLevelInfo } from './utils/gamification';

const TABS = [
  { id: 'missions', label: '🎯 Misiones & Bot', mobileLabel: '🎯 Misiones' },
  { id: 'canvas', label: '🗺️ Mapa & Dibujo', mobileLabel: '🗺️ Mapa' },
  { id: 'social', label: '🤝 Salidas & Talleres', mobileLabel: '🤝 Talleres' },
];

function loadInitialState() {
  const defaults = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    return sanitizeState(JSON.parse(raw), defaults);
  } catch {
    return defaults;
  }
}

function persistState(nextState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota / private-mode errors in demo mode
  }
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('missions');
  const [isMonthReviewOpen, setIsMonthReviewOpen] = useState(false);
  const [isTelegramDrawerOpen, setIsTelegramDrawerOpen] = useState(false);
  const [isTelegramHighlighted, setIsTelegramHighlighted] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [resetKey, setResetKey] = useState(0);
  const highlightTimeoutRef = useRef(null);
  const toastTimersRef = useRef(new Set());
  const latestStateRef = useRef(state);

  // Debounced persistence: dragging nodes / drawing fires many updates per
  // second, serializing the whole state on each one causes jank.
  useEffect(() => {
    latestStateRef.current = state;
    const timer = window.setTimeout(() => persistState(state), 250);
    return () => window.clearTimeout(timer);
  }, [state]);

  useEffect(() => {
    const flush = () => persistState(latestStateRef.current);
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    const toastTimers = toastTimersRef.current;
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      toastTimers.forEach((t) => window.clearTimeout(t));
      toastTimers.clear();
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  const pushToast = (message, tone = 'success') => {
    const id = createId('toast');
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    const timer = window.setTimeout(() => {
      toastTimersRef.current.delete(timer);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
    toastTimersRef.current.add(timer);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const checkAndNotifyLevelUp = (prevXp, nextXp) => {
    const before = getLevelInfo(prevXp);
    const after = getLevelInfo(nextXp);
    if (after.level > before.level) {
      pushToast(
        `🎉 ¡Subiste a Nivel ${after.level}: ${after.title}!`,
        'level'
      );
    }
  };

  const handleCloseTelegramDrawer = useCallback(() => {
    setIsTelegramDrawerOpen(false);
  }, []);

  const handleCloseMonthReview = useCallback(() => {
    setIsMonthReviewOpen(false);
  }, []);

  const handleFocusTelegram = () => {
    setActiveTab('missions');
    if (window.innerWidth < 1024) {
      setIsTelegramDrawerOpen(true);
      return;
    }
    setIsTelegramHighlighted(true);
    if (highlightTimeoutRef.current) {
      clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = window.setTimeout(() => {
      setIsTelegramHighlighted(false);
    }, 2000);
  };

  const handleAddTask = (title, type) => {
    const cleanTitle = String(title || '').trim();
    if (!cleanTitle) return;
    const xpReward = type === 'one-shot' ? 40 : 25;
    const newTask = {
      id: createId('t'),
      title: cleanTitle,
      type: type === 'recurrente' ? 'recurrente' : 'one-shot',
      xp: xpReward,
      completed: false,
      stage: 'in_progress',
      snoozed: false,
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
    pushToast(`Nueva misión agregada (+${xpReward} XP al completar)`);
  };

  const handleDeleteTask = (taskId) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        // Free the source node so it can be converted again
        canvas: target.sourceNodeId
          ? {
              ...prev.canvas,
              nodes: prev.canvas.nodes.map((n) =>
                n.id === target.sourceNodeId ? { ...n, syncedToGoal: false } : n
              ),
            }
          : prev.canvas,
      };
    });
  };

  const completeTask = (taskId, source = 'web') => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target || target.completed) return;

    const now = formatTimeNow();
    const userMsgId = createId('tg-u');
    const botMsgId = createId('tg-b');

    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === taskId);
      // Idempotency guard: never award XP twice for the same task
      if (!current || current.completed) return prev;

      const updatedTasks = prev.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              completed: true,
              stage: 'done',
              snoozed: false,
              completedVia: source,
            }
          : t
      );

      const extraMessages =
        source === 'telegram'
          ? [
              {
                id: userMsgId,
                sender: 'user',
                time: now,
                text: `✅ Completar "${current.title}"`,
              },
              {
                id: botMsgId,
                sender: 'bot',
                time: now,
                text: `🔥 ¡Brutal! "${current.title}" marcada como completada en tu Dashboard (+${current.xp} XP). Tu progreso ya está al día.`,
              },
            ]
          : [];

      return {
        ...prev,
        xp: prev.xp + current.xp,
        tasks: updatedTasks,
        telegramMessages: [...prev.telegramMessages, ...extraMessages],
      };
    });

    if (source === 'telegram') {
      pushToast(
        `📲 Sincronizado desde Telegram · +${target.xp} XP`,
        'telegram'
      );
    } else {
      pushToast(`+${target.xp} XP · "${target.title}" completada`);
    }

    checkAndNotifyLevelUp(state.xp, state.xp + target.xp);
  };

  const reopenTask = (taskId, nextStage = 'in_progress') => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target || !target.completed) return;

    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === taskId);
      if (!current || !current.completed) return prev;
      return {
        ...prev,
        xp: Math.max(0, prev.xp - current.xp),
        tasks: prev.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const { completedVia: _omit, ...rest } = t;
          return { ...rest, completed: false, stage: nextStage };
        }),
      };
    });
  };

  const handleToggleTask = (taskId) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;
    if (target.completed) {
      reopenTask(taskId, 'in_progress');
    } else {
      completeTask(taskId, 'web');
    }
  };

  const handleMoveStage = (taskId, nextStage) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;

    if (nextStage === 'done') {
      completeTask(taskId, 'web');
      return;
    }

    if (target.completed) {
      reopenTask(taskId, nextStage);
      return;
    }

    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId && !t.completed ? { ...t, stage: nextStage } : t
      ),
    }));
  };

  const handleSnoozeFromTelegram = (taskId) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target || target.completed || target.snoozed) return;

    const now = formatTimeNow();
    const userMsgId = createId('tg-u');
    const botMsgId = createId('tg-b');

    setState((prev) => {
      const current = prev.tasks.find((t) => t.id === taskId);
      if (!current || current.completed || current.snoozed) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, snoozed: true } : t
        ),
        telegramMessages: [
          ...prev.telegramMessages,
          {
            id: userMsgId,
            sender: 'user',
            time: now,
            text: '⏰ Posponer 1h',
          },
          {
            id: botMsgId,
            sender: 'bot',
            time: now,
            text: `👍 Entendido. Pospuse "${current.title}" por 1 hora y lo anoté en tus Daily Goals.`,
          },
        ],
      };
    });

    pushToast(`⏰ "${target.title}" pospuesta 1h`, 'telegram');
  };

  const handleSimulatePing = () => {
    const pendingTasks = state.tasks.filter((t) => !t.completed);
    const now = formatTimeNow();
    const pingId = createId('tg-ping');

    if (pendingTasks.length === 0) {
      setState((prev) => ({
        ...prev,
        telegramMessages: [
          ...prev.telegramMessages,
          {
            id: pingId,
            sender: 'bot',
            time: now,
            text: '🏆 ¡Increíble! Completaste el 100% de tus misiones de hoy. Agrega una nueva tarea en Daily Goals o descansa con tu racha asegurada 🔥.',
          },
        ],
      }));
      pushToast('📲 Nuevo mensaje de @QuestFlowBot', 'telegram');
      return;
    }

    const recentTaskIds = new Set(
      state.telegramMessages
        .slice(-4)
        .map((m) => m.taskId)
        .filter(Boolean)
    );

    const chosen =
      pendingTasks.find((t) => !recentTaskIds.has(t.id)) || pendingTasks[0];

    const typeTag =
      chosen.type === 'recurrente'
        ? '🔁 Hábito Recurrente'
        : '⚡ Misión One-Shot';

    setState((prev) => ({
      ...prev,
      telegramMessages: [
        ...prev.telegramMessages,
        {
          id: pingId,
          sender: 'bot',
          time: now,
          text: `${typeTag} (+${chosen.xp} XP):\n"${chosen.title}"\n¿La marcamos lista ahora mismo con un clic?`,
          taskId: chosen.id,
          taskTitle: chosen.title,
          xp: chosen.xp,
        },
      ],
    }));

    pushToast(`📲 Ping de @QuestFlowBot: "${chosen.title}"`, 'telegram');
  };

  const handleToggleMissionStep = (stepId) => {
    const mission = state.weeklyMission;
    const step = mission.steps.find((s) => s.id === stepId);
    if (!step) return;

    const markingDone = !step.done;
    const allDoneNow = mission.steps.every((s) =>
      s.id === stepId ? markingDone : s.done
    );
    const shouldAwardBonus = allDoneNow && !mission.rewardClaimed;
    const xpDelta =
      (markingDone ? 30 : -30) + (shouldAwardBonus ? mission.rewardXp : 0);
    const nextXp = Math.max(0, state.xp + xpDelta);

    setState((prev) => {
      const prevMission = prev.weeklyMission;
      const prevStep = prevMission.steps.find((s) => s.id === stepId);
      // Already toggled by a concurrent event → no double XP
      if (!prevStep || prevStep.done === markingDone) return prev;

      const steps = prevMission.steps.map((s) =>
        s.id === stepId ? { ...s, done: markingDone } : s
      );
      const award = steps.every((s) => s.done) && !prevMission.rewardClaimed;
      const delta =
        (markingDone ? 30 : -30) + (award ? prevMission.rewardXp : 0);

      return {
        ...prev,
        xp: Math.max(0, prev.xp + delta),
        weeklyMission: {
          ...prevMission,
          rewardClaimed: prevMission.rewardClaimed || award,
          steps,
        },
      };
    });

    if (shouldAwardBonus) {
      pushToast(
        `🏆 ¡Weekly Mission ${mission.steps.length}/${mission.steps.length}! +${30 + mission.rewardXp} XP bonus`,
        'level'
      );
    } else if (markingDone) {
      pushToast('+30 XP · Avance en Weekly Mission');
    }

    if (nextXp > state.xp) {
      checkAndNotifyLevelUp(state.xp, nextXp);
    }
  };

  const handleUpdateCanvas = useCallback((updater) => {
    setState((prev) => {
      const nextCanvas =
        typeof updater === 'function' ? updater(prev.canvas) : updater;
      return {
        ...prev,
        canvas: nextCanvas,
      };
    });
  }, []);

  const handleVoteOuting = (outingId, voteKey) => {
    setState((prev) => ({
      ...prev,
      social: {
        ...prev.social,
        outings: prev.social.outings.map((outing) => {
          if (outing.id !== outingId) return outing;
          const prevVote = outing.userVote;
          const nextVotes = { ...outing.votes };

          if (prevVote) {
            nextVotes[prevVote] = Math.max(0, (nextVotes[prevVote] || 0) - 1);
          }

          const nextUserVote = prevVote === voteKey ? null : voteKey;
          if (nextUserVote) {
            nextVotes[nextUserVote] = (nextVotes[nextUserVote] || 0) + 1;
          }

          return {
            ...outing,
            votes: nextVotes,
            userVote: nextUserVote,
          };
        }),
      },
    }));
  };

  const handleCompleteWorkshopSession = (workshopId) => {
    const workshop = state.social.workshops.find((w) => w.id === workshopId);
    if (!workshop || workshop.completedSessions >= workshop.totalSessions) {
      return;
    }

    const earnedXp = workshop.xpPerSession || 25;

    setState((prev) => {
      const current = prev.social.workshops.find((w) => w.id === workshopId);
      if (!current || current.completedSessions >= current.totalSessions) {
        return prev;
      }
      return {
        ...prev,
        xp: prev.xp + earnedXp,
        social: {
          ...prev.social,
          workshops: prev.social.workshops.map((w) =>
            w.id === workshopId
              ? {
                  ...w,
                  completedSessions: Math.min(
                    w.totalSessions,
                    w.completedSessions + 1
                  ),
                }
              : w
          ),
        },
      };
    });

    pushToast(`+${earnedXp} XP · Sesión completada en "${workshop.title}"`);
    checkAndNotifyLevelUp(state.xp, state.xp + earnedXp);
  };

  const handleConvertNodeToGoal = (node) => {
    if (!node) return;
    // Use the live node from state (the prop may be stale)
    const liveNode = state.canvas.nodes.find((n) => n.id === node.id);
    if (!liveNode || liveNode.syncedToGoal) return;

    const cleanTitle = String(liveNode.title || '').trim() || 'Meta desde Mapa';
    const newTask = {
      id: createId('t'),
      title: cleanTitle,
      type: 'one-shot',
      xp: 40,
      completed: false,
      stage: 'in_progress',
      snoozed: false,
      sourceNodeId: liveNode.id,
    };

    setState((prev) => {
      const current = prev.canvas.nodes.find((n) => n.id === liveNode.id);
      if (!current || current.syncedToGoal) return prev;
      return {
        ...prev,
        xp: prev.xp + 10,
        tasks: [newTask, ...prev.tasks],
        canvas: {
          ...prev.canvas,
          nodes: prev.canvas.nodes.map((n) =>
            n.id === liveNode.id ? { ...n, syncedToGoal: true } : n
          ),
        },
      };
    });

    pushToast('Nodo enviado a Daily Goals (+10 XP)');
    checkAndNotifyLevelUp(state.xp, state.xp + 10);
  };

  const handleToggleTaskSubstep = (taskId, substepId) => {
    const task = state.tasks.find((t) => t.id === taskId);
    const substep = task?.substeps?.find((s) => s.id === substepId);
    if (!task || !substep) return;

    const markingDone = !substep.done;
    const nextXp = Math.max(0, state.xp + (markingDone ? 5 : -5));

    setState((prev) => {
      const prevTask = prev.tasks.find((t) => t.id === taskId);
      const prevSub = prevTask?.substeps?.find((s) => s.id === substepId);
      if (!prevSub || prevSub.done === markingDone) return prev;
      return {
        ...prev,
        xp: Math.max(0, prev.xp + (markingDone ? 5 : -5)),
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                substeps: t.substeps.map((s) =>
                  s.id === substepId ? { ...s, done: markingDone } : s
                ),
              }
            : t
        ),
      };
    });

    if (markingDone) {
      pushToast('+5 XP · Micro-paso completado');
      checkAndNotifyLevelUp(state.xp, nextXp);
    }
  };

  const handleResetDemo = () => {
    const fresh = createInitialState();
    setState(fresh);
    persistState(fresh);
    // Remount views so local UI state (selected node, filters, expanded
    // substeps, drawing mode) is also cleared.
    setResetKey((k) => k + 1);
    setIsTelegramDrawerOpen(false);
    setIsMonthReviewOpen(false);
    toastTimersRef.current.forEach((t) => window.clearTimeout(t));
    toastTimersRef.current.clear();
    setToasts([]);
    pushToast('Datos de demo restaurados al estado inicial');
  };

  const pendingBotCount = state.tasks.filter((t) => !t.completed).length;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        xp={state.xp}
        weekStreak={state.weekStreak}
        pendingBotCount={pendingBotCount}
        onOpenMonthReview={() => setIsMonthReviewOpen(true)}
        onFocusTelegram={handleFocusTelegram}
      />

      {/* Navigation Tabs */}
      <nav
        aria-label="Vistas principales"
        className="border-b border-slate-200/80 bg-white/75 backdrop-blur-xs"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-3 gap-1.5 px-3.5 py-2.5 sm:flex sm:items-center sm:px-6 lg:px-8">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={isActive}
                className={`cursor-pointer truncate rounded-xl px-2 py-2 text-center text-xs font-bold transition sm:px-4 sm:text-sm ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs shadow-indigo-500/20'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="sm:hidden">{tab.mobileLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <main key={resetKey} className="mx-auto w-full max-w-[1440px] flex-1 px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8">
        {activeTab === 'missions' && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Column 1: Weekly Mission & Daily Goals */}
            <div className="space-y-5 lg:col-span-4">
              <WeeklyMissionCard
                mission={state.weeklyMission}
                onToggleStep={handleToggleMissionStep}
              />
              <DailyGoalsCard
                tasks={state.tasks}
                onToggleTask={handleToggleTask}
                onToggleSubstep={handleToggleTaskSubstep}
                onDeleteTask={handleDeleteTask}
                onAddTask={handleAddTask}
              />
            </div>

            {/* Column 2: Weekly Map & Step-by-Step Workflow */}
            <div className="space-y-5 lg:col-span-4">
              <WeeklyTracker weekDays={state.weekDays} tasks={state.tasks} />
              <WorkflowBoard
                tasks={state.tasks}
                onMoveStage={handleMoveStage}
              />
            </div>

            {/* Column 3: Interactive Telegram Bot Simulator */}
            <div className="lg:col-span-4 lg:self-stretch">
              {/* Mobile Quick-Launch Card for Telegram Simulator */}
              <div className="rounded-2xl border border-sky-200/90 bg-gradient-to-r from-sky-500 to-blue-600 p-4 text-white shadow-sm lg:hidden">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-bold">
                      @QuestFlowBot en vivo
                    </p>
                    <p className="text-xs text-sky-100">
                      Completa misiones con 1 clic desde Telegram ({pendingBotCount} pendientes)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsTelegramDrawerOpen(true)}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-sky-600 shadow-xs transition active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Abrir chat</span>
                  </button>
                </div>
              </div>

              <TelegramSimulator
                messages={state.telegramMessages}
                tasks={state.tasks}
                onCompleteFromTelegram={(taskId) =>
                  completeTask(taskId, 'telegram')
                }
                onSnoozeFromTelegram={handleSnoozeFromTelegram}
                onSimulatePing={handleSimulatePing}
                highlighted={isTelegramHighlighted}
                isDrawerOpen={isTelegramDrawerOpen}
                onCloseDrawer={handleCloseTelegramDrawer}
              />
            </div>
          </div>
        )}

        {activeTab === 'canvas' && (
          <CanvasMapView
            canvas={state.canvas}
            onUpdateCanvas={handleUpdateCanvas}
            onConvertNodeToGoal={handleConvertNodeToGoal}
          />
        )}

        {activeTab === 'social' && (
          <SocialWorkshopsView
            outings={state.social.outings}
            workshops={state.social.workshops}
            onVoteOuting={handleVoteOuting}
            onCompleteWorkshopSession={handleCompleteWorkshopSession}
          />
        )}
      </main>

      {/* Discreet Footer with Reset Demo Data */}
      <footer className="border-t border-slate-200/70 bg-white/70">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-xs text-slate-400 sm:px-6 lg:px-8">
          <span>
            QuestFlow · Prototipo interactivo (estado guardado en{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">
              localStorage
            </code>
            )
          </span>
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Resetear datos de demo</span>
          </button>
        </div>
      </footer>

      <MonthReviewModal
        isOpen={isMonthReviewOpen}
        onClose={handleCloseMonthReview}
        tasks={state.tasks}
        weekStreak={state.weekStreak}
        xp={state.xp}
        monthHistory={state.monthHistory}
      />

      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
