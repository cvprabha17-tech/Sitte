import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { NoteCard } from '../components/NoteCard';
import { SearchFilterBar } from '../components/SearchFilterBar';
import { SubmissionLinksPanel } from '../components/SubmissionLinksPanel';
import { useNotes } from '../context/NotesContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { Note, SortOption, ViewMode } from '../types/note';

function sortNotesList(list: Note[], sortBy: SortOption): Note[] {
  const copy = [...list];
  copy.sort((a, b) => {
    // Always keep pinned notes first unless sorting purely alphabetically
    if (sortBy !== 'title-asc' && a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }

    switch (sortBy) {
      case 'updated-asc':
        return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      case 'created-desc':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'updated-desc':
      default:
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
  });
  return copy;
}

export function DashboardPage() {
  const {
    activeNotes,
    pinnedNotes,
    categories,
    totalWords,
    togglePin,
    toggleArchive,
    deleteNote,
  } = useNotes();

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get('category') || 'All';

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useLocalStorage<SortOption>('folionote_sort', 'updated-desc');
  const [viewMode, setViewMode] = useLocalStorage<ViewMode>('folionote_view_mode', 'grid');
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  const handleCategoryChange = (category: string) => {
    if (category === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category });
    }
  };

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeNotes.filter((note) => {
      const matchesCategory =
        selectedCategory === 'All' || note.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      return (
        note.title.toLowerCase().includes(q) ||
        note.content.toLowerCase().includes(q) ||
        note.category.toLowerCase().includes(q) ||
        note.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });

    return sortNotesList(filtered, sortBy);
  }, [activeNotes, selectedCategory, searchQuery, sortBy]);

  const usedCategoriesCount = useMemo(() => {
    return new Set(activeNotes.map((n) => n.category)).size;
  }, [activeNotes]);

  const hasActiveFilters = Boolean(searchQuery.trim()) || selectedCategory !== 'All';

  const clearFilters = () => {
    setSearchQuery('');
    handleCategoryChange('All');
  };

  return (
    <div className="space-y-8">
      {/* Page Title & Overview Metrics */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              {selectedCategory === 'All' ? 'All Notes' : `${selectedCategory} Notes`}
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Capture, organize, search, and manage your notes locally in your browser.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Showing {filteredNotes.length} of {activeNotes.length} notes
          </span>
        </div>

        {/* 4-column summary strip with hairline borders */}
        <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Active Notes
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {activeNotes.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Pinned
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {pinnedNotes.length}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Categories Used
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {usedCategoriesCount}
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total Words
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {totalWords.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={handleCategoryChange}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* Notes Grid / List */}
      {filteredNotes.length === 0 ? (
        hasActiveFilters ? (
          <EmptyState
            title="No matching notes found"
            description="Try adjusting your search query or switching back to all categories."
            actionLabel="Clear filters"
            onAction={clearFilters}
          />
        ) : (
          <EmptyState
            title="Your workspace has no notes yet"
            description="Create your first note to start organizing ideas, tasks, and reference material in Local Storage."
            actionLabel="Create your first note"
            actionTo="/notes/new"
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

      {/* Project Submission Links on Dashboard */}
      <SubmissionLinksPanel />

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
