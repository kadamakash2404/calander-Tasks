Build a responsive task management web app with a Google Calendar-style 
calendar view and a Trello-style Kanban board, sharing the same underlying 
task data.

## Tech Stack
- React (Vite) + TypeScript
- Tailwind CSS for styling
- react-beautiful-dnd or @dnd-kit/core for drag-and-drop (Kanban + calendar event dragging)
- date-fns or dayjs for date handling
- Local state via React Context + useReducer (or Zustand), persisted to localStorage 
  (no backend needed unless I ask for one)
- React Router for navigation between Calendar and Board views

## Core Data Model
- Task: { id, title, description, startDate, endDate, allDay, groupId, 
  status (todo/in-progress/done or custom columns), color, createdAt, updatedAt }
- Group: { id, name, color } — used for both calendar color-coding and Kanban swimlanes/tags

## Feature 1: Calendar View (Google Calendar style)
- Month, Week, and Day view toggle
- Navigation: prev/next, "Today" button, mini month picker
- Responsive: month grid on desktop, agenda/list view on mobile
- Click empty slot to create a task with that date/time pre-filled
- Click existing task to open edit modal
- Drag to reschedule (move task to another day/time)
- Drag edges to resize duration (week/day view)
- Color-code events by assigned group
- Show a "+X more" overflow indicator when a day has too many tasks

## Feature 2: Full CRUD for Tasks
- Create/edit via modal or side panel: title, description, start/end date-time, 
  all-day toggle, group assignment, status
- Delete with confirmation
- Form validation (end date after start date, required title)

## Feature 3: Groups
- Manage groups in a settings panel: create, rename, recolor, delete group
- Deleting a group should prompt: reassign its tasks or leave ungrouped
- Group filter/toggle in both Calendar and Board views (show/hide by group)

## Feature 4: Kanban Board (Trello style)
- Columns represent status (default: To Do / In Progress / Done — allow adding/renaming/reordering columns)
- Cards show title, group color tag, due date, and a truncated description
- Drag-and-drop cards between columns (updates task status)
- Drag to reorder cards within a column
- Click card to open the same edit modal used in Calendar view
- "Add card" button per column

## UI/UX requirements
- Fully responsive: usable on mobile (bottom nav or hamburger menu), tablet, and desktop
- Clean, minimal aesthetic similar to Google Calendar / Trello — soft shadows, 
  rounded corners, subtle hover states
- Smooth transitions for drag-and-drop and modal open/close
- Empty states (e.g., "No tasks yet — create one" with a CTA)

## Build order (please follow this sequence and check in after each phase)
1. Scaffold project, set up routing, data model, and Context/store with localStorage persistence
2. Build Task CRUD (modal + list view) end-to-end before touching calendar/board UI
3. Build Calendar view (start with Month view, then Week/Day)
4. Build Groups management + filtering
5. Build Kanban Board view
6. Wire drag-and-drop in both views
7. Polish responsiveness and empty/error states

Please ask me clarifying questions before starting if anything about scope, 
styling preferences, or data persistence is ambiguous.
