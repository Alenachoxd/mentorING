import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  Eraser,
  GitCommitHorizontal,
  MousePointer2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { createId } from '../utils/gamification';

const NODE_WIDTH = 196;
const NODE_HEIGHT = 86;
const STAGE_WIDTH = 1040;
const STAGE_HEIGHT = 440;

const STATUS_CONFIG = {
  pending: {
    label: 'Pendiente',
    badgeClass: 'bg-amber-100 text-amber-800',
    borderClass: 'border-amber-300/90',
    icon: Circle,
    iconClass: 'text-amber-500',
  },
  in_progress: {
    label: 'En curso',
    badgeClass: 'bg-indigo-100 text-indigo-700',
    borderClass: 'border-indigo-300',
    icon: Clock,
    iconClass: 'text-indigo-500',
  },
  done: {
    label: 'Listo',
    badgeClass: 'bg-emerald-100 text-emerald-700',
    borderClass: 'border-emerald-300',
    icon: CheckCircle2,
    iconClass: 'text-emerald-500',
  },
};

const STROKE_COLORS = [
  { id: 'indigo', value: '#4f46e5', label: 'Índigo' },
  { id: 'orange', value: '#f97316', label: 'Naranja' },
  { id: 'slate', value: '#0f172a', label: 'Grafito' },
];

function buildSmoothEdgePath(fromNode, toNode) {
  const fromCenterX = fromNode.x + NODE_WIDTH / 2;
  const toCenterX = toNode.x + NODE_WIDTH / 2;
  const goRight = toCenterX >= fromCenterX;

  const startX = goRight ? fromNode.x + NODE_WIDTH : fromNode.x;
  const startY = fromNode.y + NODE_HEIGHT / 2;
  const endX = goRight ? toNode.x : toNode.x + NODE_WIDTH;
  const endY = toNode.y + NODE_HEIGHT / 2;

  const dx = Math.max(48, Math.abs(endX - startX) * 0.45);
  const c1x = goRight ? startX + dx : startX - dx;
  const c2x = goRight ? endX - dx : endX + dx;

  return `M ${startX} ${startY} C ${c1x} ${startY}, ${c2x} ${endY}, ${endX} ${endY}`;
}

function pointsToSvgPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.5} ${points[0].y + 0.5}`;
  }
  return points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
}

export default function CanvasMapView({
  canvas,
  onUpdateCanvas,
  onConvertNodeToGoal,
}) {
  const [mode, setMode] = useState('select'); // 'select' | 'draw' | 'connect'
  const [selectedNodeId, setSelectedNodeId] = useState('n-3');
  const [connectFromId, setConnectFromId] = useState(null);
  const [strokeColor, setStrokeColor] = useState('#4f46e5');
  const [activeStroke, setActiveStroke] = useState(null);
  const [dragInfo, setDragInfo] = useState(null);

  const stageRef = useRef(null);

  const nodes = canvas?.nodes || [];
  const edges = canvas?.edges || [];
  const strokes = canvas?.strokes || [];

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  const getStageCoords = (clientX, clientY) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: Math.max(0, Math.min(STAGE_WIDTH, clientX - rect.left)),
      y: Math.max(0, Math.min(STAGE_HEIGHT, clientY - rect.top)),
    };
  };

  useEffect(() => {
    if (!dragInfo) return;

    let frame = null;
    let pending = null;

    const applyPosition = (pos) => {
      onUpdateCanvas((prev) => ({
        ...prev,
        nodes: prev.nodes.map((node) =>
          node.id === dragInfo.nodeId ? { ...node, x: pos.x, y: pos.y } : node
        ),
      }));
    };

    const handlePointerMove = (e) => {
      // Ignore other fingers in multi-touch
      if (e.pointerId !== dragInfo.pointerId) return;
      const dx = e.clientX - dragInfo.startClientX;
      const dy = e.clientY - dragInfo.startClientY;
      const nextX = Math.max(
        16,
        Math.min(STAGE_WIDTH - NODE_WIDTH - 16, dragInfo.origX + dx)
      );
      const nextY = Math.max(
        16,
        Math.min(STAGE_HEIGHT - NODE_HEIGHT - 16, dragInfo.origY + dy)
      );

      pending = { x: Math.round(nextX), y: Math.round(nextY) };
      // Throttle state updates to one per animation frame
      if (frame !== null) return;
      frame = window.requestAnimationFrame(() => {
        frame = null;
        if (pending) applyPosition(pending);
      });
    };

    const handlePointerUp = (e) => {
      if (e.pointerId !== dragInfo.pointerId) return;
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      if (pending) applyPosition(pending);
      pending = null;
      setDragInfo(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [dragInfo, onUpdateCanvas]);

  const handleAddNode = () => {
    const index = nodes.length + 1;
    const offset = (nodes.length % 4) * 34;
    const newNode = {
      id: createId('n'),
      title: `${index}. Nueva Meta`,
      status: 'pending',
      x: Math.min(STAGE_WIDTH - NODE_WIDTH - 24, 60 + offset * 2),
      y: 280 + (nodes.length % 2) * 38,
      syncedToGoal: false,
    };

    onUpdateCanvas((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
    setMode('select');
    setConnectFromId(null);
    setSelectedNodeId(newNode.id);
  };

  const handleUpdateSelectedNode = (patch) => {
    if (!selectedNode) return;
    onUpdateCanvas((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === selectedNode.id ? { ...n, ...patch } : n
      ),
    }));
  };

  const handleDeleteNode = (nodeId) => {
    onUpdateCanvas((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter((e) => e.from !== nodeId && e.to !== nodeId),
    }));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(null);
    }
    if (connectFromId === nodeId) {
      setConnectFromId(null);
    }
  };

  const handleNodePointerDown = (e, node) => {
    e.stopPropagation();

    if (mode === 'connect') {
      if (!connectFromId) {
        setConnectFromId(node.id);
        setSelectedNodeId(node.id);
        return;
      }
      if (connectFromId === node.id) {
        setConnectFromId(null);
        return;
      }
      const exists = edges.some(
        (edge) =>
          (edge.from === connectFromId && edge.to === node.id) ||
          (edge.from === node.id && edge.to === connectFromId)
      );
      if (!exists) {
        onUpdateCanvas((prev) => ({
          ...prev,
          edges: [
            ...prev.edges,
            { id: createId('e'), from: connectFromId, to: node.id },
          ],
        }));
      }
      setConnectFromId(null);
      setSelectedNodeId(node.id);
      return;
    }

    if (mode === 'select') {
      setSelectedNodeId(node.id);
      setDragInfo({
        nodeId: node.id,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: node.x,
        origY: node.y,
      });
    }
  };

  const handleDrawPointerDown = (e) => {
    if (mode !== 'draw') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = getStageCoords(e.clientX, e.clientY);
    setActiveStroke({
      id: createId('st'),
      color: strokeColor,
      points: [point],
    });
  };

  const handleDrawPointerMove = (e) => {
    if (mode !== 'draw' || !activeStroke) return;
    const point = getStageCoords(e.clientX, e.clientY);
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, point] } : null
    );
  };

  const finishActiveStroke = () => {
    if (!activeStroke) return;
    const finished = activeStroke;
    setActiveStroke(null);
    onUpdateCanvas((prev) => ({
      ...prev,
      strokes: [...(prev.strokes || []), finished],
    }));
  };

  const handleClearStrokes = () => {
    onUpdateCanvas((prev) => ({
      ...prev,
      strokes: [],
    }));
  };

  return (
    <div className="space-y-4">
      {/* Header Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-lg font-extrabold text-slate-900">
            Mapa Visual de Metas & Boceto Libre
          </h1>
          <p className="text-xs text-slate-500">
            Arrastra nodos, edita su estado, conecta nuevas etapas o dibuja ideas sobre el lienzo.
          </p>
        </div>

        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
          {nodes.length} nodos · {edges.length} conexiones
        </span>
      </div>

      {/* Interactive Canvas Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        {/* Responsive Toolbar Bar (always fits viewport width on mobile) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/80 px-3 py-2.5 sm:px-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('select');
                setConnectFromId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                mode === 'select'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100'
              }`}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              <span>Seleccionar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('draw');
                setConnectFromId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                mode === 'draw'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100'
              }`}
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Dibujar trazo libre</span>
            </button>

            <button
              type="button"
              onClick={handleAddNode}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100 sm:px-3"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Nuevo Nodo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode((prev) => (prev === 'connect' ? 'select' : 'connect'));
                setConnectFromId(null);
              }}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition sm:px-3 ${
                mode === 'connect'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200/80 hover:bg-slate-100'
              }`}
            >
              <GitCommitHorizontal className="h-3.5 w-3.5" />
              <span>Conectar</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'draw' && (
              <div className="flex items-center gap-1.5 rounded-xl bg-white px-2.5 py-1 ring-1 ring-slate-200/80">
                {STROKE_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    title={c.label}
                    aria-label={`Color ${c.label}`}
                    aria-pressed={strokeColor === c.value}
                    onClick={() => setStrokeColor(c.value)}
                    className={`h-4 w-4 cursor-pointer rounded-full transition ${
                      strokeColor === c.value
                        ? 'ring-2 ring-slate-900 ring-offset-2'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
            )}

            {strokes.length > 0 && (
              <button
                type="button"
                onClick={handleClearStrokes}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-100"
              >
                <Eraser className="h-3.5 w-3.5" />
                <span>Limpiar trazos</span>
              </button>
            )}

            {mode === 'connect' && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-300">
                {connectFromId
                  ? 'Toca el nodo destino →'
                  : 'Toca el nodo origen'}
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Dot-Grid Stage */}
        <div className="nice-scroll overflow-x-auto">
          <div
            ref={stageRef}
            onClick={() => {
              if (mode === 'select') setSelectedNodeId(null);
            }}
            style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT }}
            className={`canvas-dot-grid relative select-none ${
              mode === 'draw' ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            {/* SVG Edges Layer */}
            <svg
              width={STAGE_WIDTH}
              height={STAGE_HEIGHT}
              className="pointer-events-none absolute inset-0 z-0"
            >
              <defs>
                <marker
                  id="questflow-arrow"
                  markerWidth="10"
                  markerHeight="10"
                  refX="8"
                  refY="3.5"
                  orient="auto"
                >
                  <path d="M0,0 L8,3.5 L0,7 z" fill="#6366f1" />
                </marker>
              </defs>

              {edges.map((edge) => {
                const fromNode = nodes.find((n) => n.id === edge.from);
                const toNode = nodes.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                return (
                  <path
                    key={edge.id}
                    d={buildSmoothEdgePath(fromNode, toNode)}
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeOpacity="0.65"
                    markerEnd="url(#questflow-arrow)"
                  />
                );
              })}
            </svg>

            {/* Nodes Layer */}
            <div className="pointer-events-none absolute inset-0 z-10">
              {nodes.map((node) => {
                const cfg = STATUS_CONFIG[node.status] || STATUS_CONFIG.pending;
                const StatusIcon = cfg.icon;
                const isSelected = selectedNodeId === node.id;
                const isConnectSource = connectFromId === node.id;

                return (
                  <div
                    key={node.id}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      left: node.x,
                      top: node.y,
                      width: NODE_WIDTH,
                      height: NODE_HEIGHT,
                    }}
                    className={`absolute flex flex-col justify-between rounded-2xl border-2 bg-white p-3 shadow-sm transition-shadow ${
                      mode === 'draw'
                        ? 'pointer-events-none'
                        : 'pointer-events-auto touch-none'
                    } ${
                      mode === 'connect'
                        ? 'cursor-crosshair'
                        : 'cursor-grab active:cursor-grabbing'
                    } ${
                      isConnectSource
                        ? 'border-amber-500 ring-4 ring-amber-200'
                        : isSelected
                          ? 'border-indigo-500 shadow-md ring-4 ring-indigo-100'
                          : `${cfg.borderClass} hover:shadow-md`
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex min-w-0 items-center gap-1">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.badgeClass}`}
                        >
                          <StatusIcon className={`h-3 w-3 ${cfg.iconClass}`} />
                          {cfg.label}
                        </span>
                        {node.syncedToGoal && (
                          <span
                            title="Sincronizado en Daily Goals"
                            className="inline-flex items-center rounded-full bg-sky-100 px-1.5 py-0.5 text-[9px] font-bold text-sky-700"
                          >
                            ✓ Goal
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] font-medium text-slate-300">
                        ⋮⋮
                      </span>
                    </div>

                    <p className="truncate font-display text-sm font-bold text-slate-900">
                      {node.title.trim() || 'Sin título'}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Freehand SVG Drawing Overlay */}
            <svg
              width={STAGE_WIDTH}
              height={STAGE_HEIGHT}
              onPointerDown={handleDrawPointerDown}
              onPointerMove={handleDrawPointerMove}
              onPointerUp={finishActiveStroke}
              onPointerCancel={finishActiveStroke}
              className={`absolute inset-0 z-15 ${
                mode === 'draw'
                  ? 'pointer-events-auto touch-none'
                  : 'pointer-events-none'
              }`}
            >
              {strokes.map((st) => (
                <path
                  key={st.id}
                  d={pointsToSvgPath(st.points)}
                  fill="none"
                  stroke={st.color}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.9"
                />
              ))}
              {activeStroke && (
                <path
                  d={pointsToSvgPath(activeStroke.points)}
                  fill="none"
                  stroke={activeStroke.color}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity="0.9"
                />
              )}
            </svg>
          </div>
        </div>

        {/* Mobile Pan Hint */}
        <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-1.5 text-center text-[11px] font-medium text-slate-400 lg:hidden">
          ← Desliza el lienzo horizontalmente para ver todo el flujo →
        </div>

        {/* Responsive Node Editor Inspector (always fits viewport width on mobile) */}
        {selectedNode && mode !== 'draw' && (
          <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-200/80 bg-slate-50/90 px-3.5 py-3 sm:px-4">
            <div className="flex min-w-[200px] flex-1 items-center gap-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase">
                Nodo
              </span>
              <input
                type="text"
                aria-label="Título del nodo"
                maxLength={80}
                value={selectedNode.title}
                onChange={(e) =>
                  handleUpdateSelectedNode({ title: e.target.value })
                }
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-indigo-400 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1">
              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleUpdateSelectedNode({ status: key })}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    selectedNode.status === key
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedNode.syncedToGoal ? (
                <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>✓ Enviado a Daily Goals</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onConvertNodeToGoal(selectedNode)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:brightness-105 active:scale-[0.98]"
                >
                  <span>🚀 Convertir en Daily Goal</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleDeleteNode(selectedNode.id)}
                title="Eliminar nodo"
                aria-label="Eliminar nodo"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                title="Cerrar editor"
                aria-label="Cerrar editor"
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
