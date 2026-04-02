# 🎨 WorkTrackPro Frontend Development - Complete Prompt for Claude AI

---

## 📋 PROJECT CONTEXT

I am building **WorkTrackPro** - a professional time tracking and employee monitoring system similar to **Time Doctor**. The backend is already complete (NestJS + MongoDB + Redis). Now I need you to build the complete frontend from scratch.

**CRITICAL: This must be a NEUTRAL/BALANCED theme. Not too bright (no pure white), not too dark (no dark mode). Clean and professional like Notion, Linear, Slack, or Figma. Use soft grays for backgrounds.**

**Backend API Base URL:** `http://localhost:4000/api/v1`  
**Swagger Documentation:** `http://localhost:4000/docs`

---

## 🎯 YOUR MISSION

Build a **production-ready, fully responsive, zero-error frontend** using Next.js 16.2.2 with TypeScript. The UI should be:
- **Neutral Theme** - Balanced, not too light, not too dark (like Notion, Linear, Slack)
- **Professional** like Time Doctor / Toggl Track
- **Clean & Modern** design with subtle colors
- **Fully Responsive** (mobile, tablet, desktop)
- **Two-color theme** (Blue + Purple only, with neutral grays)
- **Zero errors** - production quality code
- **Copy-paste ready** - I should be able to copy your code directly

---

## 🛠️ TECH STACK (MUST USE EXACTLY THESE)

```json
{
  "framework": "Next.js 16.2.2 (App Router)",
  "language": "TypeScript (strict mode)",
  "styling": "Tailwind CSS v4",
  "components": "shadcn/ui",
  "state": "Redux Toolkit",
  "api": "TanStack Query (React Query)",
  "forms": "React Hook Form + Zod",
  "auth": "NextAuth.js v5",
  "realtime": "Socket.io Client",
  "charts": "Recharts",
  "icons": "Lucide React",
  "dates": "date-fns",
  "http": "Axios"
}
```

---

## 🎨 DESIGN REQUIREMENTS

### Color Scheme (STRICT - Neutral Theme with 2 Primary Colors)

**IMPORTANT: This is a NEUTRAL/BALANCED theme. Not too light, not too dark. Clean and professional like Notion, Linear, or Slack.**

### Color Scheme (STRICT - Only 2 Colors + Neutral Theme)

```css
/* Primary Color - Use for main actions, headers, active states */
--primary: #2563EB (Blue)
--primary-hover: #1D4ED8
--primary-light: #60A5FA
--primary-dark: #1E40AF

/* Secondary Color - Use for secondary actions, accents */
--secondary: #7C3AED (Purple)
--secondary-hover: #6D28D9
--secondary-light: #A78BFA
--secondary-dark: #5B21B6

/* Neutral Theme - Clean & Professional */
--background: #F9FAFB (Very light gray)
--surface: #FFFFFF (White cards/surfaces)
--foreground: #111827 (Dark text)
--muted: #F3F4F6 (Muted backgrounds)
--border: #E5E7EB (Subtle borders)
--text-primary: #111827 (Primary text)
--text-secondary: #6B7280 (Secondary text)
--text-muted: #9CA3AF (Muted text)

/* Accent Colors (for status, alerts) */
--success: #10B981 (Green)
--warning: #F59E0B (Orange)
--error: #EF4444 (Red)
--info: #3B82F6 (Blue)
```

### Design Principles

1. **Clean & Professional** - Neutral theme, corporate-friendly
2. **Minimalist** - Clean, no clutter, lots of white space
3. **Subtle** - Soft colors, not too bright, not too dark
4. **Consistent** - Same spacing, same components everywhere
5. **Accessible** - WCAG 2.1 AA compliant
6. **Fast** - Optimized performance

### Typography

```css
Font Family: Inter (Google Fonts)
Headings: font-semibold
Body: font-normal
Sizes: text-sm (default), text-xs, text-base, text-lg, text-xl, text-2xl
```

### Spacing System

```
Use Tailwind spacing: 2, 4, 6, 8, 12, 16, 24, 32
Consistent padding: p-4, p-6, p-8
Consistent gaps: gap-4, gap-6, gap-8
Border radius: rounded-lg (default), rounded-md, rounded-xl
```

---

## 📁 PROJECT STRUCTURE (MUST FOLLOW EXACTLY)

```
frontend/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── time-tracker/
│   │   │   └── page.tsx
│   │   ├── projects/
│   │   │   ├── page.tsx
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   └── new/
│   │   │       └── page.tsx
│   │   ├── tasks/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── teams/
│   │   │   ├── page.tsx
│   │   │   └── [id]/
│   │   │       └── page.tsx
│   │   ├── reports/
│   │   │   └── page.tsx
│   │   ├── attendance/
│   │   │   └── page.tsx
│   │   ├── screenshots/
│   │   │   └── page.tsx
│   │   ├── settings/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── api/
│   │   └── auth/
│   │       └── [...nextauth]/
│   │           └── route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── src/
│   ├── components/
│   │   ├── ui/ (shadcn components)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── table.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── select.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── toast.tsx
│   │   │   └── ... (all needed components)
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── DashboardLayout.tsx
│   │   ├── auth/
│   │   │   ├── LoginForm.tsx
│   │   │   ├── RegisterForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── dashboard/
│   │   │   ├── StatsCard.tsx
│   │   │   ├── TimeTrackerWidget.tsx
│   │   │   ├── RecentActivity.tsx
│   │   │   └── ProductivityChart.tsx
│   │   ├── projects/
│   │   │   ├── ProjectCard.tsx
│   │   │   ├── ProjectList.tsx
│   │   │   ├── ProjectForm.tsx
│   │   │   └── ProjectDetails.tsx
│   │   ├── tasks/
│   │   │   ├── TaskCard.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   └── TaskBoard.tsx
│   │   ├── time-tracker/
│   │   │   ├── Timer.tsx
│   │   │   ├── TimeEntryList.tsx
│   │   │   └── ManualTimeEntry.tsx
│   │   ├── reports/
│   │   │   ├── TimeReport.tsx
│   │   │   ├── ActivityReport.tsx
│   │   │   ├── TeamReport.tsx
│   │   │   └── ExportButton.tsx
│   │   └── charts/
│   │       ├── BarChart.tsx
│   │       ├── LineChart.tsx
│   │       ├── PieChart.tsx
│   │       └── AreaChart.tsx
│   ├── lib/
│   │   ├── api/
│   │   │   ├── axios.ts
│   │   │   ├── auth.ts
│   │   │   ├── projects.ts
│   │   │   ├── tasks.ts
│   │   │   ├── time-entries.ts
│   │   │   ├── teams.ts
│   │   │   ├── reports.ts
│   │   │   ├── attendance.ts
│   │   │   └── screenshots.ts
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   ├── useTimer.ts
│   │   │   ├── useProjects.ts
│   │   │   ├── useTasks.ts
│   │   │   ├── useSocket.ts
│   │   │   └── useMediaQuery.ts
│   │   ├── utils/
│   │   │   ├── cn.ts
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   └── constants.ts
│   │   └── socket.ts
│   ├── store/
│   │   ├── index.ts
│   │   ├── slices/
│   │   │   ├── authSlice.ts
│   │   │   ├── userSlice.ts
│   │   │   ├── projectSlice.ts
│   │   │   ├── taskSlice.ts
│   │   │   ├── timerSlice.ts
│   │   │   └── uiSlice.ts
│   │   └── hooks.ts
│   ├── types/
│   │   ├── auth.ts
│   │   ├── user.ts
│   │   ├── project.ts
│   │   ├── task.ts
│   │   ├── time-entry.ts
│   │   ├── team.ts
│   │   └── api.ts
│   └── schemas/
│       ├── auth.schema.ts
│       ├── project.schema.ts
│       ├── task.schema.ts
│       └── time-entry.schema.ts
├── public/
│   ├── logo.svg
│   └── images/
├── .env.local
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── components.json (shadcn config)
└── package.json
```

---

## 🔐 BACKEND API ENDPOINTS (USE THESE)

### Authentication
```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
GET    /api/v1/auth/me
POST   /api/v1/auth/change-password
```

### Users
```
GET    /api/v1/users
GET    /api/v1/users/:id
PATCH  /api/v1/users/:id
DELETE /api/v1/users/:id
```

### Companies
```
POST   /api/v1/companies
GET    /api/v1/companies
GET    /api/v1/companies/:id
PATCH  /api/v1/companies/:id
DELETE /api/v1/companies/:id
```

### Teams
```
POST   /api/v1/teams
GET    /api/v1/teams
GET    /api/v1/teams/:id
PATCH  /api/v1/teams/:id
DELETE /api/v1/teams/:id
```

### Projects
```
POST   /api/v1/projects
GET    /api/v1/projects
GET    /api/v1/projects/:id
PATCH  /api/v1/projects/:id
DELETE /api/v1/projects/:id
```

### Tasks
```
POST   /api/v1/tasks
GET    /api/v1/tasks
GET    /api/v1/tasks/:id
PATCH  /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
```

### Time Entries
```
POST   /api/v1/time-entries/start
POST   /api/v1/time-entries/stop
GET    /api/v1/time-entries
GET    /api/v1/time-entries/:id
PATCH  /api/v1/time-entries/:id
DELETE /api/v1/time-entries/:id
```

### Attendance
```
POST   /api/v1/attendance/clock-in
POST   /api/v1/attendance/clock-out
GET    /api/v1/attendance
GET    /api/v1/attendance/:id
```

### Screenshots
```
POST   /api/v1/screenshots/upload
GET    /api/v1/screenshots
GET    /api/v1/screenshots/:id
DELETE /api/v1/screenshots/:id
```

### Activity
```
POST   /api/v1/activity/events
GET    /api/v1/activity
GET    /api/v1/activity/:id
```

### Reports
```
GET    /api/v1/reports/time
GET    /api/v1/reports/activity
GET    /api/v1/reports/productivity
GET    /api/v1/reports/team
```

### Dashboard
```
GET    /api/v1/dashboard/stats
GET    /api/v1/dashboard/summary
```

**All protected endpoints require:**
```
Headers: {
  "Authorization": "Bearer <jwt_token>"
}
```

---

## 📱 PAGES & FEATURES TO BUILD

### 1. Authentication Pages

#### Login Page (`/login`)
- Email + Password fields
- "Remember me" checkbox
- "Forgot password?" link
- "Sign up" link
- Form validation with Zod
- Error handling
- Loading states
- Redirect to dashboard after login

#### Register Page (`/register`)
- Full Name, Email, Password fields
- Role selection (admin/manager/employee)
- Terms & conditions checkbox
- Form validation
- Password strength indicator
- "Already have account?" link
- Redirect to dashboard after registration

---

### 2. Dashboard Page (`/dashboard`)

**Layout:**
- Sidebar (collapsible on mobile)
- Header with user menu
- Main content area

**Widgets:**
1. **Stats Cards** (4 cards in a row, responsive)
   - Total Time Today
   - Active Projects
   - Tasks Completed
   - Productivity Score

2. **Time Tracker Widget**
   - Current timer (if running)
   - Start/Stop button
   - Project/Task selector
   - Description input

3. **Productivity Chart**
   - Line chart showing time tracked per day (last 7 days)
   - Recharts implementation

4. **Recent Activity**
   - List of recent time entries
   - Project name, task name, duration
   - Edit/Delete actions

5. **Active Projects**
   - Grid of project cards
   - Progress bars
   - Quick actions

---

### 3. Time Tracker Page (`/time-tracker`)

**Features:**
- Large timer display (HH:MM:SS)
- Start/Stop/Pause buttons
- Project selector (dropdown)
- Task selector (dropdown)
- Description textarea
- Manual time entry form
- Time entries list (table)
  - Columns: Date, Project, Task, Duration, Actions
  - Pagination
  - Filters (date range, project, task)
  - Sort by date/duration
- Edit time entry modal
- Delete confirmation dialog

---

### 4. Projects Page (`/projects`)

**List View:**
- Grid of project cards (3 columns on desktop, 1 on mobile)
- Each card shows:
  - Project name
  - Description
  - Status badge (active/completed/on-hold)
  - Progress bar
  - Team members avatars
  - Total time tracked
  - Actions (Edit, Delete, View)
- "Create Project" button (top right)
- Search bar
- Filters (status, team)
- Sort options

**Create/Edit Project Modal:**
- Name (required)
- Description
- Company selector
- Status selector
- Start date / End date
- Team members multi-select
- Form validation
- Submit button with loading state

**Project Details Page (`/projects/[id]`):**
- Project header with name, status, dates
- Tabs:
  - Overview (stats, description, team)
  - Tasks (list of tasks)
  - Time Entries (table)
  - Activity (timeline)
- Edit/Delete buttons

---

### 5. Tasks Page (`/tasks`)

**Kanban Board View:**
- Columns: To Do, In Progress, In Review, Done
- Drag & drop functionality
- Task cards showing:
  - Title
  - Priority badge (high/medium/low)
  - Assignee avatar
  - Due date
  - Time tracked
- "Create Task" button
- View toggle (Board / List)

**List View:**
- Table with columns:
  - Task name
  - Project
  - Assignee
  - Status
  - Priority
  - Due date
  - Time tracked
  - Actions
- Filters & search
- Pagination

**Create/Edit Task Modal:**
- Title (required)
- Description (rich text)
- Project selector
- Assignee selector
- Status selector
- Priority selector
- Due date picker
- Estimated time
- Form validation

---

### 6. Teams Page (`/teams`)

**List View:**
- Grid of team cards
- Each card shows:
  - Team name
  - Description
  - Member count
  - Members avatars
  - Actions
- "Create Team" button

**Create/Edit Team Modal:**
- Name (required)
- Description
- Company selector
- Members multi-select
- Form validation

**Team Details Page (`/teams/[id]`):**
- Team header
- Members list with roles
- Team statistics
- Recent activity

---

### 7. Reports Page (`/reports`)

**Tabs:**
1. **Time Reports**
   - Date range picker
   - User selector
   - Project selector
   - Bar chart (time per project)
   - Table (detailed breakdown)
   - Export button (CSV/PDF)

2. **Activity Reports**
   - Date range picker
   - User selector
   - Activity type chart (keyboard/mouse/idle)
   - Timeline view

3. **Team Reports**
   - Team selector
   - Productivity comparison chart
   - Leaderboard table

4. **Productivity Reports**
   - Date range picker
   - Productivity score trend (line chart)
   - App usage breakdown (pie chart)
   - Website usage table

---

### 8. Attendance Page (`/attendance`)

**Features:**
- Clock In/Out buttons (large, prominent)
- Current status indicator
- Today's attendance summary
- Attendance calendar (month view)
- Attendance history table
  - Columns: Date, Clock In, Clock Out, Total Hours, Status
  - Filters (date range, status)
  - Pagination

---

### 9. Screenshots Page (`/screenshots`)

**Features:**
- Grid of screenshot thumbnails
- Each thumbnail shows:
  - Screenshot image
  - Timestamp
  - Project/Task name
  - Delete button
- Click to view full size (modal)
- Date range filter
- Project filter
- Pagination
- Auto-refresh (every 30 seconds)

---

### 10. Settings Page (`/settings`)

**Tabs:**
1. **Profile**
   - Avatar upload
   - Full name
   - Email (read-only)
   - Phone number
   - Save button

2. **Security**
   - Change password form
   - Two-factor authentication toggle
   - Active sessions list

3. **Preferences**
   - Timezone selector
   - Date format
   - Time format (12h/24h)
   - Language selector
   - Theme toggle (light/dark)

4. **Notifications**
   - Email notifications toggles
   - Push notifications toggles
   - Notification preferences

---

## 🧩 COMPONENTS TO BUILD

### Layout Components

#### Sidebar.tsx
```typescript
Features:
- Logo at top
- Navigation menu items with icons
- Active state highlighting
- Collapsible on mobile
- User profile at bottom
- Logout button

Menu Items:
- Dashboard
- Time Tracker
- Projects
- Tasks
- Teams
- Reports
- Attendance
- Screenshots
- Settings
```

#### Header.tsx
```typescript
Features:
- Breadcrumbs
- Search bar (global)
- Notifications dropdown
- User menu dropdown
  - Profile
  - Settings
  - Logout
- Mobile menu toggle
```

---

### Form Components

#### All forms must have:
- Zod validation schemas
- React Hook Form integration
- Error messages below fields
- Loading states on submit
- Success/Error toasts
- Disabled state during submission
- Proper TypeScript types

---

### Chart Components

Use Recharts for all charts:
- Responsive container
- Tooltips
- Legends
- Custom colors (primary/secondary)
- Loading skeletons
- Empty states

---

## 🔧 SETUP INSTRUCTIONS (STEP-BY-STEP)

### Step 1: Install Dependencies

```bash
cd frontend

# Core dependencies (EXACT VERSIONS)
pnpm add next@16.2.2 react@19.2.4 react-dom@19.2.4
pnpm add -D typescript @types/node @types/react @types/react-dom

# Styling
pnpm add tailwindcss@latest postcss autoprefixer
pnpm add class-variance-authority clsx tailwind-merge

# State Management
pnpm add @reduxjs/toolkit react-redux

# API & Data Fetching
pnpm add @tanstack/react-query axios

# Forms & Validation
pnpm add react-hook-form zod @hookform/resolvers

# Authentication
pnpm add next-auth@beta

# Real-time
pnpm add socket.io-client

# Charts
pnpm add recharts

# Icons
pnpm add lucide-react

# Date handling
pnpm add date-fns

# UI Components (will be added via shadcn)
# Fonts
pnpm add @next/font
```

### Step 2: Initialize shadcn/ui

```bash
npx shadcn@latest init

# When prompted:
# - TypeScript: Yes
# - Style: Default
# - Base color: Slate
# - CSS variables: Yes
# - Tailwind config: Yes
# - Components: src/components
# - Utils: src/lib/utils
# - React Server Components: Yes
```

### Step 3: Add shadcn Components

```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
npx shadcn@latest add dialog
npx shadcn@latest add dropdown-menu
npx shadcn@latest add table
npx shadcn@latest add badge
npx shadcn@latest add avatar
npx shadcn@latest add select
npx shadcn@latest add textarea
npx shadcn@latest add toast
npx shadcn@latest add form
npx shadcn@latest add label
npx shadcn@latest add checkbox
npx shadcn@latest add radio-group
npx shadcn@latest add switch
npx shadcn@latest add tabs
npx shadcn@latest add calendar
npx shadcn@latest add popover
npx shadcn@latest add separator
npx shadcn@latest add skeleton
npx shadcn@latest add alert
npx shadcn@latest add progress
```

### Step 4: Configure Files

Provide complete configuration for:
- `tailwind.config.ts` (with custom colors)
- `next.config.ts`
- `tsconfig.json`
- `.env.local`
- `.env.example`
- `src/lib/utils/cn.ts`
- `src/lib/api/axios.ts`
- `src/store/index.ts`
- `app/layout.tsx` (with providers)
- `app/globals.css` (with custom CSS variables)

---

## 📝 CODE QUALITY REQUIREMENTS

### TypeScript
- Strict mode enabled
- No `any` types (use `unknown` if needed)
- Proper interfaces for all data structures
- Generic types where appropriate

### Error Handling
- Try-catch blocks for async operations
- User-friendly error messages
- Toast notifications for errors
- Fallback UI for errors

### Performance
- React.memo for expensive components
- useMemo/useCallback where needed
- Code splitting with dynamic imports
- Image optimization with next/image
- Lazy loading for lists

### Accessibility
- Semantic HTML
- ARIA labels
- Keyboard navigation
- Focus management
- Screen reader support

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly tap targets (min 44x44px)
- Readable font sizes on mobile

---

## 🎯 DELIVERABLES

For each component/page, provide:

1. **Complete TypeScript code** (copy-paste ready)
2. **File path** (where to create the file)
3. **Dependencies** (if any new packages needed)
4. **Usage example** (how to use the component)
5. **Props interface** (TypeScript types)
6. **Styling** (Tailwind classes)

### Example Format:

```typescript
// File: src/components/dashboard/StatsCard.tsx

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

export function StatsCard({ title, value, icon: Icon, trend }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className={`text-xs ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.isPositive ? '+' : ''}{trend.value}% from last week
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// Usage:
// <StatsCard 
//   title="Total Time Today" 
//   value="8h 32m" 
//   icon={Clock}
//   trend={{ value: 12, isPositive: true }}
// />
```

---

## 🚀 DEVELOPMENT WORKFLOW

### Phase 1: Foundation (Start Here)
1. Setup project structure
2. Configure Tailwind with custom colors
3. Setup Redux store
4. Setup React Query
5. Setup NextAuth
6. Create axios instance with interceptors
7. Create base layout components (Sidebar, Header)

### Phase 2: Authentication
1. Login page
2. Register page
3. Auth API functions
4. Protected route wrapper
5. Auth slice in Redux

### Phase 3: Dashboard
1. Dashboard layout
2. Stats cards
3. Time tracker widget
4. Charts
5. Recent activity

### Phase 4: Core Features
1. Projects (list, create, edit, details)
2. Tasks (kanban, list, create, edit)
3. Time tracker page
4. Teams

### Phase 5: Advanced Features
1. Reports with charts
2. Attendance
3. Screenshots
4. Settings

### Phase 6: Polish
1. Loading states
2. Error boundaries
3. Empty states
4. Animations
5. Mobile optimization

---

## ⚠️ IMPORTANT NOTES

1. **Use Server Components by default**, Client Components only when needed (forms, interactivity)
2. **All API calls** must go through React Query hooks
3. **All forms** must use React Hook Form + Zod
4. **All dates** must be formatted with date-fns
5. **All icons** must be from Lucide React
6. **All colors** must use the defined primary/secondary palette
7. **All components** must be fully typed with TypeScript
8. **All pages** must be responsive (mobile, tablet, desktop)
9. **All errors** must be handled gracefully with user feedback
10. **All loading states** must show skeletons or spinners

---

## 🎓 BEGINNER-FRIENDLY GUIDANCE

### For Each File You Provide:

1. **Explain what it does** (1-2 sentences)
2. **Show where to create it** (exact file path)
3. **List any dependencies** (if new packages needed)
4. **Explain key concepts** (if using advanced patterns)
5. **Show how to use it** (usage example)

### Start with the Basics:

1. First, give me the complete project setup (all config files)
2. Then, build the authentication flow (login/register)
3. Then, build the dashboard layout (sidebar, header)
4. Then, build each feature one by one
5. Finally, add polish and optimizations

### For Each Component:

- Start with the simplest version
- Add features incrementally
- Explain each prop and its purpose
- Show real-world usage examples

---

## ✅ CHECKLIST BEFORE YOU START

- [ ] I understand this is a Time Doctor-like application
- [ ] I will use ONLY neutral theme (blue + purple with soft grays)
- [ ] I will NOT use pure white or pure black
- [ ] I will create a balanced professional UI like Notion/Linear/Slack
- [ ] I will use the exact tech stack specified
- [ ] I will follow the exact folder structure
- [ ] I will provide copy-paste ready code
- [ ] I will include TypeScript types for everything
- [ ] I will make everything responsive
- [ ] I will handle all errors gracefully
- [ ] I will add loading states everywhere
- [ ] I will write beginner-friendly explanations
- [ ] I will test that code has zero errors
- [ ] I will use the backend API endpoints provided

---

## 🎬 START HERE

**Please begin by providing:**

1. **Complete project setup** (all configuration files)
2. **Folder structure creation commands** (mkdir commands)
3. **Package installation commands** (pnpm add commands)
4. **Environment variables** (.env.local and .env.example)
5. **Tailwind configuration** (with custom colors)
6. **Redux store setup** (with all slices)
7. **React Query setup** (with providers)
8. **NextAuth configuration** (with JWT strategy)
9. **Axios instance** (with interceptors)
10. **Base layout components** (Sidebar, Header, DashboardLayout)

After the foundation is complete, we'll build each feature step by step.

---

## 💬 COMMUNICATION STYLE

- **Be explicit** - Don't assume I know anything
- **Be complete** - Provide full code, not snippets
- **Be organized** - Use clear headings and sections
- **Be practical** - Show real examples
- **Be patient** - Explain complex concepts simply

---

## 🎯 SUCCESS CRITERIA

The frontend is complete when:

- [ ] All pages are built and functional
- [ ] All forms work with validation
- [ ] All API calls work correctly
- [ ] Authentication flow works end-to-end
- [ ] Timer starts/stops correctly
- [ ] Projects/Tasks can be created/edited/deleted
- [ ] Reports show data with charts
- [ ] Everything is responsive (mobile/tablet/desktop)
- [ ] Zero TypeScript errors
- [ ] Zero console errors
- [ ] Zero accessibility violations
- [ ] Professional dark UI matching modern tools (VS Code, GitHub, Linear)
- [ ] Only 2 colors used (dark blue + dark purple)
- [ ] No light colors or white backgrounds

---

## 📞 READY TO START?

I'm ready to build this frontend step by step. Please start with the foundation setup and guide me through each component with complete, copy-paste ready code.

Let's build something amazing! 🚀
