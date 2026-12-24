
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

const navigationItems = [
  { label: "All", icon: LayoutDashboard },
  { label: "Today", icon: CalendarDays },
  { label: "Deadline", icon: CalendarClock },
  { label: "Lists", icon: List },
  { label: "Projects", icon: FolderKanban },
] as const;

function Sidebar({
  activeSection,
  onSectionChange,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-r border-gray-200 bg-white p-5 transition-colors duration-200 dark:border-gray-800 dark:bg-gray-950">
      <h1 className="mb-10 text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
        TaskFlow<span className="text-gray-400 dark:text-gray-600">.</span>
      </h1>

      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.label;

          return (
            <button
              key={item.label}
              onClick={() => onSectionChange(item.label)}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-white"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-900 dark:hover:text-gray-100"
              }`}
            >
              <Icon size={19} strokeWidth={1.8} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
