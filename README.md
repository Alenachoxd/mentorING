# ⚡ QuestFlow

**Productividad gamificada de cero fricción.** Convierte tus metas semanales, postulaciones y bloques de estudio en misiones accionables, conectadas con recordatorios interactivos en Telegram.

> Prototipo funcional construido para demostración en **mentorING**, enfocado en estudiantes de ingeniería y profesionales tech que buscan mantener constancia real sin luchar con herramientas pesadas.

---

## 🎯 El problema que resuelve

Las apps tradicionales de organización (Notion, Jira, listas infinitas) suelen fallar por dos razones:

1. **Alta fricción de entrada:** Abrir un tablero complejo solo para marcar o actualizar una tarea termina generando procrastinación y abandono después de la primera semana.
2. **Falta de refuerzo inmediato:** Marcar un checkbox gris no genera impulso emocional ni conecta tus tareas diarias con una meta semanal clara.

**QuestFlow** reemplaza el tablero abrumador por **micro-compromisos gamificados**: divides objetivos grandes en pasos pequeños, ganas **XP**, sostienes una **Week-Streak**, y ejecutas tus pendientes en 1 clic directamente desde un bot de Telegram.

---

## ✨ Características principales del prototipo

### 1. 🎯 Misiones & Bot (Dashboard de 3 columnas)
- **Header Gamificado:** Indicador animado de **Week-Streak** (ej. `4 semanas en racha`), barra de progreso de **XP y Nivel** (`Nivel 3 · Estratega` → `Nivel 4 · Ejecutor Pro`), acceso directo a **Month Review** y botón rápido al **Bot de Telegram**.
- **Weekly Mission:** Tarjeta principal con barra de avance e hitos interactivos (`+30 XP` por hito y bonus `+150 XP` al completar 5/5).
- **Daily Goals con micro-pasos:** Tareas diferenciadas por badges entre **`Recurrente`** (hábitos diarios/estudio) y **`One-Shot`** (entregables puntuales como *"Postular a Fintual / Neat"*). Incluye creación rápida, filtros y desglose desplegable **"Paso a paso"** con sub-checklists (`+5 XP` por micro-paso).
- **Mapa Semanal & Flujo Paso a Paso:** Seguimiento visual de cumplimiento diario (Lunes a Domingo) y tablero sincronizado por etapas (`Backlog / Ideas` → `En Curso (Paso a Paso)` → `Completado`).
- **Simulador Interactivo de Bot de Telegram (`@QuestFlowBot`):** Chat integrado con botones inline (`✅ Completar` y `⏰ Posponer 1h`). Al interactuar desde el chat de Telegram, la tarea se actualiza en tiempo real en el dashboard, mueve su etapa y suma XP al instante. Incluye botón **"Simular ping del bot"**.

### 2. 🗺️ Mapa & Dibujo (`CanvasMapView`)
- Lienzo visual con cuadrícula de puntos estilo Excalidraw/Figma para trazar el roadmap de tus metas.
- Barra de herramientas interactiva: **Seleccionar / Arrastrar nodos**, **Dibujar trazo libre** (con mouse o eventos táctiles en celular y selector de color), **Nuevo Nodo** y **Conectar** nodos con flechas SVG dinámicas.
- **Conexión directa con Daily Goals:** Desde el inspector de cualquier nodo, pulsa **🚀 Convertir en Daily Goal** para enviarlo automáticamente como tarea `One-Shot` al tablero (`+10 XP` de impulso).

### 3. 🤝 Salidas & Talleres (`SocialWorkshopsView`)
- **Organizar Salidas:** Tarjetas comunitarias con fecha, ubicación, avatares de asistentes y votación en vivo (`Voy ✅`, `Quizás 🤔`, `No puedo ❌`).
- **Talleres & Aprendizaje:** Talleres prácticos con barra de progreso de sesiones y botón para completar sesión sumando **`+25 XP`** al perfil global.

### 4. ✨ Month Review (Resumen Mensual)
- Modal estilo *Wrapped* con métricas dinámicas calculadas en vivo: porcentaje de cumplimiento mensual, mejor racha, proporción entre tareas **Recurrentes vs One-Shot** y porcentaje resuelto sin fricción vía Telegram Bot.

---

## 🛠️ Stack técnico

- **Frontend:** [React 19](https://react.dev/) + [Vite 6](https://vite.dev/)
- **Estilos:** [Tailwind CSS v4](https://tailwindcss.com/) (`@tailwindcss/vite`)
- **Iconografía:** [Lucide Icons (`lucide-react`)](https://lucide.dev/)
- **Persistencia:** Estado centralizado en React sincronizado automáticamente con `localStorage` (`questflow_state_v2`), con datos realistas precargados y botón en el footer para **Resetear datos de demo**.

### Estructura del proyecto

```text
src/
├── components/
│   ├── CanvasMapView.jsx       # Lienzo visual con nodos, flechas SVG y trazo libre
│   ├── DailyGoalsCard.jsx      # Tareas Recurrentes / One-Shot con micro-pasos
│   ├── Header.jsx              # Barra superior gamificada (Streak, XP, Nivel y accesos)
│   ├── MonthReviewModal.jsx    # Modal de resumen mensual estilo Wrapped
│   ├── SocialWorkshopsView.jsx # Salidas comunitarias y talleres con XP
│   ├── TelegramSimulator.jsx   # Chat interactivo bidireccional @QuestFlowBot
│   ├── ToastBanner.jsx         # Notificaciones flotantes de XP y Level-Up
│   ├── WeeklyMissionCard.jsx   # Misión principal de la semana
│   ├── WeeklyTracker.jsx       # Mapa semanal Lun–Dom
│   └── WorkflowBoard.jsx       # Flujo por etapas sincronizado
├── data/
│   └── initialData.js          # Datos iniciales de demo y clave de localStorage
├── utils/
│   └── gamification.js         # Cálculo de niveles, progreso XP y hora local
├── App.jsx                     # Estado global, pestañas y handlers compartidos
├── index.css                   # Tailwind CSS v4, patrones de fondo y animaciones
└── main.jsx                    # Punto de entrada React
```

---

## 🚀 Cómo ejecutarlo localmente

1. Instala las dependencias:

```bash
npm install
```

2. Inicia el servidor de desarrollo:

```bash
npm run dev
```

3. Compila para producción (Vercel / despliegue estático):

```bash
npm run build
```

---

## 🗺️ Roadmap técnico hacia la V1 real

El prototipo actual corre 100% en cliente para demostración inmediata. Los siguientes hitos llevan el producto a producción:

1. **Backend & API REST / Webhooks (`Node.js` o `FastAPI`):**
   - Endpoints para gestionar usuarios, misiones, XP, rachas semanales y eventos de sincronización en tiempo real (WebSockets / Server-Sent Events).
2. **Bot de Telegram real con [`grammY`](https://grammy.dev/):**
   - Reemplazar el simulador por un webhook real en Telegram con `InlineKeyboard`, comandos rápidos (`/hoy`, `/nueva`, `/racha`) y recordatorios programados vía cron/colas.
3. **Base de datos y Autenticación (`PostgreSQL` / `Supabase`):**
   - Persistencia multi-dispositivo, vinculación de cuenta web ↔ `telegram_chat_id`, historial mensual real para el *Month Review* y salas colaborativas para *Salidas & Talleres*.
