import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { NoteCard } from '../components/NoteCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useNotes } from '../context/NotesContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Note, SortOption, ViewMode } from '../types/note';

export function PinnedNotesPage() {
  const { pinnedNotes, categories, togglePin, toggleArchive, deleteNote } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useLocalStorage<SortOption>('folionote_sort', 'updated-desc');
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('folionote_view_mode', 'grid');
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = pinnedNotes.filter((note) => {
      const matchesCat = selectedCategory === 'All' || note.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'updated-asc':
          return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
        case 'created-desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'title-asc':
          return a.title.localeCompare(b.title);
        default:
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
    });
  }, [pinnedNotes, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Pinned Notes
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Quick access to high-priority notes pinned from your workspace.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {filteredNotes.length} pinned
        </span>
      </div>

      {pinnedNotes.length > 0 && (
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />
      )}

      {filteredNotes.length === 0 ? (
        pinnedNotes.length === 0 ? (
          <EmptyState
            title="No pinned notes"
            description="Pin important notes from the dashboard or editor to keep them anchored here."
            actionLabel="Create a note"
            actionTo="/notes/new"
          />
        ) : (
          <EmptyState
            title="No matching pinned notes"
            description="No pinned notes match your current search or category filter."
            actionLabel="Clear filters"
            onAction={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
          />
        )
      ) : (
        <div
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
              : 'flex flex-col gap-3'
          }
        >
          {filteredNotes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              viewMode={viewMode}
              onTogglePin={togglePin}
              onToggleArchive={toggleArchive}
              onDeleteRequest={setNoteToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(noteToDelete)}
        title="Delete note permanently?"
        description={
          noteToDelete
            ? `Are you sure you want to delete "${noteToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Note"
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setNoteToDelete(null);
          }
        }}
        onCancel={() => setNoteToDelete(null)}
      />
    </div>
  );
}
