
import {
  LayoutDashboard,
  CalendarDays,
  CalendarClock,
  List,
  FolderKanban,
} from "lucide-react";

import type { Section } from "../types/navigation";

interface SidebarProps {
  activeSection: Section;
  onSectionChange: (section: Section) => void;
  onHomeClick: () => void;
}

const navigationItems: {
  label: string;
  section: Section;
  icon: typeof LayoutDashboard;
}[] = [
  { label: "Tasks", section: "All", icon: LayoutDashboard },
  { label: "Today", section: "Today", icon: CalendarDays },
  { label: "Calendar", section: "Calendar", icon: CalendarDays },
  { label: "Deadline", section: "Deadline", icon: CalendarClock },
  { label: "Lists", section: "Lists", icon: List },
  { label: "Projects", section: "Projects", icon: FolderKanban },
];

function Sidebar({
  activeSection,
  onSectionChange,
  onHomeClick,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-white p-6 transition-colors duration-200 dark:border-stone-800 dark:bg-stone-950">
      {/* Brand */}
      <button
        type="button"
        onClick={onHomeClick}
        aria-label="TaskFlow home, show Tasks"
        className="mb-10 rounded-xl px-2 py-2 text-left transition-colors hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:hover:bg-indigo-950/30"
      >
        <h1 className="text-3xl font-bold tracking-tight text-stone-950 dark:text-white">
          TaskFlow<span className="text-indigo-600 dark:text-indigo-400">.</span>
        </h1>

        <p className="mt-1.5 text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
          Make room for what matters.
        </p>
      </button>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.section;

          return (
            <button
              key={item.section}
              type="button"
              onClick={() => onSectionChange(item.section)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-indigo-100 text-indigo-800 shadow-sm dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "text-stone-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-stone-400 dark:hover:bg-stone-900 dark:hover:text-indigo-300"
              }`}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.2 : 1.8}
                className={
                  isActive
                    ? "text-indigo-700 dark:text-indigo-400"
                    : "text-stone-500 dark:text-stone-400"
                }
              />

              <span>{item.label}</span>

              {isActive && (
                <span className="ml-auto h-2 w-2 rounded-full bg-green-500" />
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
