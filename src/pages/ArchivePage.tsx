import { Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { NoteCard } from '../components/NoteCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { useNotes } from '../context/NotesContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Note, SortOption, ViewMode } from '../types/note';

export function ArchivePage() {
  const {
    archivedNotes,
    categories,
    togglePin,
    restoreNote,
    deleteNote,
    clearArchived,
  } = useNotes();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useLocalStorage<SortOption>('folionote_sort', 'updated-desc');
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('folionote_view_mode', 'grid');
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = archivedNotes.filter((note) => {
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
  }, [archivedNotes, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Archived Notes
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Restore archived notes back to your main workspace or delete them permanently.
          </p>
        </div>

        {archivedNotes.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-red-200 dark:border-red-900/70 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <Trash2 className="w-4 h-4" />
            <span>Empty Archive</span>
          </button>
        )}
      </div>

      {archivedNotes.length > 0 && (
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
          showCategoryFilter={false}
        />
      )}

      {filteredNotes.length === 0 ? (
        archivedNotes.length === 0 ? (
          <EmptyState
            title="Archive is empty"
            description="Notes you archive from the dashboard or detail view will be stored here."
            actionLabel="Back to All Notes"
            actionTo="/"
          />
        ) : (
          <EmptyState
            title="No matching archived notes"
            description="Try clearing your search query to view all archived notes."
            actionLabel="Clear search"
            onAction={() => setSearchQuery('')}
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
              onToggleArchive={restoreNote}
              onDeleteRequest={setNoteToDelete}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(noteToDelete)}
        title="Delete archived note permanently?"
        description={
          noteToDelete
            ? `Are you sure you want to permanently delete "${noteToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Permanently"
        onConfirm={() => {
          if (noteToDelete) {
            deleteNote(noteToDelete.id);
            setNoteToDelete(null);
          }
        }}
        onCancel={() => setNoteToDelete(null)}
      />

      <ConfirmDialog
        open={confirmClearAll}
        title="Empty entire archive?"
        description={`This will permanently delete all ${archivedNotes.length} archived notes from Local Storage.`}
        confirmLabel="Empty Archive"
        onConfirm={() => {
          clearArchived();
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
}
