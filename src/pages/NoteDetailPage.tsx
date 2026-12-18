import {
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Copy,
  Download,
  Pencil,
  Pin,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { useNotes } from '../context/NotesContext';
import {
  countWords,
  downloadTextFile,
  estimateReadMinutes,
  formatFullDateTime,
} from '../utils/noteUtils';

export function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    getNoteById,
    togglePin,
    toggleArchive,
    duplicateNote,
    deleteNote,
  } = useNotes();

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const note = id ? getNoteById(id) : undefined;

  if (!note) {
    return (
      <EmptyState
        title="Note not found"
        description="This note does not exist or has been permanently deleted from Local Storage."
        actionLabel="Back to All Notes"
        actionTo="/"
      />
    );
  }

  const words = countWords(note.content);
  const readMinutes = estimateReadMinutes(note.content);

  const handleExport = () => {
    const safeSlug = note.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'note';
    const markdown = `# ${note.title}\n\nCategory: ${note.category}\nUpdated: ${formatFullDateTime(note.updatedAt)}\n${
      note.tags.length > 0 ? `Tags: ${note.tags.map((t) => `#${t}`).join(', ')}\n` : ''
    }\n${note.content}\n`;
    downloadTextFile(`${safeSlug}.md`, markdown);
  };

  const handleDuplicate = () => {
    const copy = duplicateNote(note.id);
    if (copy) {
      navigate(`/notes/${copy.id}/edit`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={note.isArchived ? '/archive' : '/'}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>{note.isArchived ? 'Back to Archive' : 'All Notes'}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {!note.isArchived && (
            <button
              type="button"
              onClick={() => togglePin(note.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                note.isPinned
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Pin className="w-4 h-4 shrink-0" />
              <span>{note.isPinned ? 'Pinned' : 'Pin'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleDuplicate}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Copy className="w-4 h-4 shrink-0" />
            <span>Duplicate</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => toggleArchive(note.id)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {note.isArchived ? (
              <>
                <ArchiveRestore className="w-4 h-4 shrink-0" />
                <span>Restore</span>
              </>
            ) : (
              <>
                <Archive className="w-4 h-4 shrink-0" />
                <span>Archive</span>
              </>
            )}
          </button>

          <Link
            to={`/notes/${note.id}/edit`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span>Edit</span>
          </Link>

          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            aria-label="Delete note"
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/40 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Note Document Surface */}
      <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-7 sm:px-10 sm:py-9">
        {/* Clean Unboxed Metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-3">
          <span className="font-medium text-slate-700 dark:text-slate-300">{note.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Updated {formatFullDateTime(note.updatedAt)}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{words} words</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{readMinutes} min read</span>
          {note.isArchived && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-600 dark:text-amber-400 font-medium">Archived</span>
            </>
          )}
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          {note.title}
        </h1>

        {note.tags.length > 0 && (
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {note.tags.map((tag, idx) => (
              <span key={tag}>
                {idx > 0 && <span className="mx-1.5" aria-hidden="true">·</span>}
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
          {note.content.trim() ? (
            <div className="max-w-[72ch] text-[15px] sm:text-base leading-[1.7] text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-words">
              {note.content}
            </div>
          ) : (
            <p className="text-sm italic text-slate-400 dark:text-slate-500">
              This note has no body content yet. Click Edit to add text.
            </p>
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
          Created {formatFullDateTime(note.createdAt)}
        </div>
      </article>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete note permanently?"
        description={`Are you sure you want to delete "${note.title}"? This action cannot be undone.`}
        confirmLabel="Delete Note"
        onConfirm={() => {
          deleteNote(note.id);
          navigate(note.isArchived ? '/archive' : '/');
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
