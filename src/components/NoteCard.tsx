import { Archive, ArchiveRestore, Pencil, Pin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Note, ViewMode } from '../types/note';
import { countWords, formatShortDate } from '../utils/noteUtils';

interface NoteCardProps {
  note: Note;
  viewMode: ViewMode;
  onTogglePin: (id: string) => void;
  onToggleArchive: (id: string) => void;
  onDeleteRequest: (note: Note) => void;
}

export function NoteCard({
  note,
  viewMode,
  onTogglePin,
  onToggleArchive,
  onDeleteRequest,
}: NoteCardProps) {
  const words = countWords(note.content);
  const formattedDate = formatShortDate(note.updatedAt);

  if (viewMode === 'list') {
    return (
      <article className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4 transition-colors hover:border-slate-300 dark:hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span>{note.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{words} words</span>
            {note.isPinned && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-blue-600 dark:text-blue-400 font-medium">Pinned</span>
              </>
            )}
          </div>

          <Link
            to={`/notes/${note.id}`}
            className="block font-display text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            {note.title}
          </Link>

          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 truncate">
            {note.content.trim() || 'No content added yet.'}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
          {!note.isArchived && (
            <button
              type="button"
              onClick={() => onTogglePin(note.id)}
              aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
              title={note.isPinned ? 'Unpin note' : 'Pin note'}
              className={`w-10 h-10 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                note.isPinned
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Pin className="w-4 h-4" />
            </button>
          )}

          <Link
            to={`/notes/${note.id}/edit`}
            aria-label={`Edit ${note.title}`}
            title="Edit note"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Pencil className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            aria-label={note.isArchived ? 'Restore note' : 'Archive note'}
            title={note.isArchived ? 'Restore from archive' : 'Move to archive'}
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {note.isArchived ? (
              <ArchiveRestore className="w-4 h-4" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDeleteRequest(note)}
            aria-label={`Delete ${note.title}`}
            title="Delete note"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-slate-300 dark:hover:border-slate-700 flex flex-col justify-between gap-4">
      <div className="min-w-0">
        {/* Clean unboxed metadata kicker */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <div className="flex items-center gap-1.5 truncate">
            <span>{note.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formattedDate}</span>
          </div>
          {note.isPinned && (
            <span className="text-blue-600 dark:text-blue-400 font-medium shrink-0">
              Pinned
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={`/notes/${note.id}`}
          className="block font-display text-lg font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          {note.title}
        </Link>

        {/* Excerpt */}
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3 whitespace-pre-line">
          {note.content.trim() || 'No content added yet.'}
        </p>

        {/* Unboxed Tags */}
        {note.tags.length > 0 && (
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 truncate">
            {note.tags.map((tag, idx) => (
              <span key={tag}>
                {idx > 0 && <span className="mx-1.5" aria-hidden="true">·</span>}
                <span>#{tag}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Actions & Word Count */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
        <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
          {words} {words === 1 ? 'word' : 'words'}
        </span>

        <div className="flex items-center gap-0.5 -mr-1.5">
          {!note.isArchived && (
            <button
              type="button"
              onClick={() => onTogglePin(note.id)}
              aria-label={note.isPinned ? 'Unpin note' : 'Pin note'}
              title={note.isPinned ? 'Unpin note' : 'Pin note'}
              className={`w-10 h-10 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                note.isPinned
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60'
                  : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              <Pin className="w-4 h-4" />
            </button>
          )}

          <Link
            to={`/notes/${note.id}/edit`}
            aria-label={`Edit ${note.title}`}
            title="Edit note"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Pencil className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => onToggleArchive(note.id)}
            aria-label={note.isArchived ? 'Restore note' : 'Archive note'}
            title={note.isArchived ? 'Restore from archive' : 'Move to archive'}
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-200 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {note.isArchived ? (
              <ArchiveRestore className="w-4 h-4" />
            ) : (
              <Archive className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onDeleteRequest(note)}
            aria-label={`Delete ${note.title}`}
            title="Delete note"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-950/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
