
export interface Project {
  id: string;
  name: string;
  description: string;
  targetDate?: string | null;
  notes?: string;
  status?: string;
  isPinned?: boolean;
  createdAt: string;
  updatedAt: string;
}
