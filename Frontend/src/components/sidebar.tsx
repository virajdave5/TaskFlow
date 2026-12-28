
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
}

const navigationItems: {
  label: string;
  section: Section;
  icon: typeof LayoutDashboard;
}[] = [
  { label: "Tasks", section: "All", icon: LayoutDashboard },
  { label: "Today", section: "Today", icon: CalendarDays },
  { label: "Deadline", section: "Deadline", icon: CalendarClock },
  { label: "Lists", section: "Lists", icon: List },
  { label: "Projects", section: "Projects", icon: FolderKanban },
];

function Sidebar({
  activeSection,
  onSectionChange,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-stone-200 bg-[#faf9f6] p-6 transition-colors duration-200 dark:border-stone-800 dark:bg-stone-950">
      <h1 className="mb-12 text-3xl font-semibold tracking-tight text-stone-900 dark:text-stone-100">
        TaskFlow<span className="text-stone-400">.</span>
      </h1>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.section;

          return (
            <button
              key={item.section}
              type="button"
              onClick={() => onSectionChange(item.section)}
              className={`flex items-center gap-4 rounded-xl px-4 py-3.5 text-left text-base font-medium transition-all duration-200 ${
                isActive
                  ? "bg-stone-200/80 text-stone-900 dark:bg-stone-800 dark:text-white"
                  : "text-stone-500 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-900 dark:hover:text-stone-100"
              }`}
            >
              <Icon size={21} strokeWidth={1.8} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
