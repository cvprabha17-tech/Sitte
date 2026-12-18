import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { SEED_NOTES } from '../data/seedNotes';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  DEFAULT_CATEGORIES,
  type Note,
  type NoteInput,
  type ProjectLinks,
} from '../types/note';
import { countWords, generateId } from '../utils/noteUtils';

const NOTES_STORAGE_KEY = 'folionote_notes_v1';
const INITIALIZED_STORAGE_KEY = 'folionote_initialized_v1';
const LINKS_STORAGE_KEY = 'folionote_project_links_v1';

interface NotesContextValue {
  notes: Note[];
  activeNotes: Note[];
  pinnedNotes: Note[];
  archivedNotes: Note[];
  categories: string[];
  totalWords: number;
  projectLinks: ProjectLinks;
  getNoteById: (id: string) => Note | undefined;
  createNote: (input: NoteInput) => Note;
  updateNote: (id: string, input: Partial<NoteInput>) => Note | undefined;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  toggleArchive: (id: string) => void;
  restoreNote: (id: string) => void;
  clearArchived: () => void;
  duplicateNote: (id: string) => Note | undefined;
  saveProjectLinks: (links: ProjectLinks) => void;
  resetDemoNotes: () => void;
}

const NotesContext = createContext<NotesContextValue | undefined>(undefined);

function getInitialNotes(): Note[] {
  if (typeof window === 'undefined') return SEED_NOTES;
  try {
    const initialized = window.localStorage.getItem(INITIALIZED_STORAGE_KEY);
    const existing = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!initialized && existing === null) {
      window.localStorage.setItem(INITIALIZED_STORAGE_KEY, 'true');
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(SEED_NOTES));
      return SEED_NOTES;
    }
    if (existing !== null) {
      return JSON.parse(existing) as Note[];
    }
  } catch {
    return SEED_NOTES;
  }
  return [];
}

export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useLocalStorage<Note[]>(NOTES_STORAGE_KEY, getInitialNotes);
  const [projectLinks, setProjectLinks] = useLocalStorage<ProjectLinks>(LINKS_STORAGE_KEY, {
    githubUrl: '',
    linkedinUrl: '',
  });

  const activeNotes = useMemo(
    () => notes.filter((note) => !note.isArchived),
    [notes],
  );

  const pinnedNotes = useMemo(
    () => notes.filter((note) => !note.isArchived && note.isPinned),
    [notes],
  );

  const archivedNotes = useMemo(
    () => notes.filter((note) => note.isArchived),
    [notes],
  );

  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const note of activeNotes) {
      if (note.category.trim()) {
        set.add(note.category.trim());
      }
    }
    return Array.from(set);
  }, [activeNotes]);

  const totalWords = useMemo(
    () => activeNotes.reduce((sum, note) => sum + countWords(note.content), 0),
    [activeNotes],
  );

  const getNoteById = useCallback(
    (id: string) => notes.find((note) => note.id === id),
    [notes],
  );

  const createNote = useCallback(
    (input: NoteInput): Note => {
      const now = new Date().toISOString();
      const newNote: Note = {
        id: generateId(),
        title: input.title.trim() || 'Untitled Note',
        content: input.content,
        category: input.category.trim() || 'Personal',
        tags: input.tags.map((t) => t.trim()).filter(Boolean),
        isPinned: Boolean(input.isPinned),
        isArchived: false,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [newNote, ...prev]);
      return newNote;
    },
    [setNotes],
  );

  const updateNote = useCallback(
    (id: string, input: Partial<NoteInput>): Note | undefined => {
      let updatedRecord: Note | undefined;
      const now = new Date().toISOString();

      setNotes((prev) =>
        prev.map((note) => {
          if (note.id !== id) return note;
          updatedRecord = {
            ...note,
            title: input.title !== undefined ? input.title.trim() || 'Untitled Note' : note.title,
            content: input.content !== undefined ? input.content : note.content,
            category:
              input.category !== undefined
                ? input.category.trim() || 'Personal'
                : note.category,
            tags:
              input.tags !== undefined
                ? input.tags.map((t) => t.trim()).filter(Boolean)
                : note.tags,
            isPinned: input.isPinned !== undefined ? input.isPinned : note.isPinned,
            updatedAt: now,
          };
          return updatedRecord;
        }),
      );

      return updatedRecord;
    },
    [setNotes],
  );

  const deleteNote = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((note) => note.id !== id));
    },
    [setNotes],
  );

  const togglePin = useCallback(
    (id: string) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? { ...note, isPinned: !note.isPinned, updatedAt: new Date().toISOString() }
            : note,
        ),
      );
    },
    [setNotes],
  );

  const toggleArchive = useCallback(
    (id: string) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? {
                ...note,
                isArchived: !note.isArchived,
                isPinned: !note.isArchived ? false : note.isPinned,
                updatedAt: new Date().toISOString(),
              }
            : note,
        ),
      );
    },
    [setNotes],
  );

  const restoreNote = useCallback(
    (id: string) => {
      setNotes((prev) =>
        prev.map((note) =>
          note.id === id
            ? { ...note, isArchived: false, updatedAt: new Date().toISOString() }
            : note,
        ),
      );
    },
    [setNotes],
  );

  const clearArchived = useCallback(() => {
    setNotes((prev) => prev.filter((note) => !note.isArchived));
  }, [setNotes]);

  const duplicateNote = useCallback(
    (id: string): Note | undefined => {
      const source = notes.find((note) => note.id === id);
      if (!source) return undefined;
      const now = new Date().toISOString();
      const copy: Note = {
        ...source,
        id: generateId(),
        title: `${source.title} (Copy)`,
        isPinned: false,
        isArchived: false,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [copy, ...prev]);
      return copy;
    },
    [notes, setNotes],
  );

  const saveProjectLinks = useCallback(
    (links: ProjectLinks) => {
      setProjectLinks({
        githubUrl: links.githubUrl.trim(),
        linkedinUrl: links.linkedinUrl.trim(),
        updatedAt: new Date().toISOString(),
      });
    },
    [setProjectLinks],
  );

  const resetDemoNotes = useCallback(() => {
    setNotes(SEED_NOTES);
  }, [setNotes]);

  const value = useMemo<NotesContextValue>(
    () => ({
      notes,
      activeNotes,
      pinnedNotes,
      archivedNotes,
      categories,
      totalWords,
      projectLinks,
      getNoteById,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      toggleArchive,
      restoreNote,
      clearArchived,
      duplicateNote,
      saveProjectLinks,
      resetDemoNotes,
    }),
    [
      notes,
      activeNotes,
      pinnedNotes,
      archivedNotes,
      categories,
      totalWords,
      projectLinks,
      getNoteById,
      createNote,
      updateNote,
      deleteNote,
      togglePin,
      toggleArchive,
      restoreNote,
      clearArchived,
      duplicateNote,
      saveProjectLinks,
      resetDemoNotes,
    ],
  );

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes(): NotesContextValue {
  const ctx = useContext(NotesContext);
  if (!ctx) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return ctx;
}
