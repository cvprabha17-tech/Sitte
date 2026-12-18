export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteInput {
  title: string;
  content: string;
  category: string;
  tags: string[];
  isPinned: boolean;
}

export type SortOption = 'updated-desc' | 'updated-asc' | 'created-desc' | 'title-asc';

export type ViewMode = 'grid' | 'list';

export interface ProjectLinks {
  githubUrl: string;
  linkedinUrl: string;
  updatedAt?: string;
}

export const DEFAULT_CATEGORIES = [
  'Work',
  'Study',
  'Personal',
  'Ideas',
  'Engineering',
] as const;
