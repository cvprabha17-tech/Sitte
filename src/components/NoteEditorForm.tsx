import { ArrowLeft, Pin, Plus, Save, X } from 'lucide-react';
import { useState, type FormEvent, type KeyboardEvent } from 'react';
import type { NoteInput } from '../types/note';
import { countWords, estimateReadMinutes } from '../utils/noteUtils';

interface NoteEditorFormProps {
  initialValues: NoteInput;
  categories: string[];
  submitLabel: string;
  heading: string;
  onSubmit: (values: NoteInput) => void;
  onCancel: () => void;
}

export function NoteEditorForm({
  initialValues,
  categories,
  submitLabel,
  heading,
  onSubmit,
  onCancel,
}: NoteEditorFormProps) {
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [category, setCategory] = useState(initialValues.category);
  const [customCategory, setCustomCategory] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(
    Boolean(initialValues.category && !categories.includes(initialValues.category)),
  );
  const [tags, setTags] = useState<string[]>(initialValues.tags);
  const [tagInput, setTagInput] = useState('');
  const [isPinned, setIsPinned] = useState(initialValues.isPinned);
  const [error, setError] = useState('');

  const words = countWords(content);
  const characters = content.length;
  const readMinutes = estimateReadMinutes(content);

  const addTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#+/, '').toLowerCase();
    if (!cleaned) return;
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setTagInput('');
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const resolvedTitle = title.trim();
    const resolvedContent = content.trim();
    const resolvedCategory = useCustomCategory
      ? customCategory.trim() || 'Personal'
      : category.trim() || 'Personal';

    if (!resolvedTitle && !resolvedContent) {
      setError('Please enter a title or some content before saving your note.');
      return;
    }

    // Include any pending tag text typed in the tag box
    const finalTags = [...tags];
    const pendingTag = tagInput.trim().replace(/^#+/, '').toLowerCase();
    if (pendingTag && !finalTags.includes(pendingTag)) {
      finalTags.push(pendingTag);
    }

    setError('');
    onSubmit({
      title: resolvedTitle || 'Untitled Note',
      content,
      category: resolvedCategory,
      tags: finalTags,
      isPinned,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Go back"
            className="w-10 h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 inline-flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {heading}
          </h1>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsPinned((prev) => !prev)}
            aria-pressed={isPinned}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isPinned
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-500'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Pin className="w-4 h-4 shrink-0" />
            <span>{isPinned ? 'Pinned' : 'Pin Note'}</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Main Editor Surface */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6">
        {/* Title */}
        <div>
          <label
            htmlFor="note-title"
            className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
          >
            Title
          </label>
          <input
            id="note-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Give your note a clear headline..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 font-display text-lg font-semibold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-950"
          />
        </div>

        {/* Category & Tags */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="note-category"
                className="block text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Category
              </label>
              <button
                type="button"
                onClick={() => setUseCustomCategory((prev) => !prev)}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                {useCustomCategory ? 'Choose existing' : 'New category'}
              </button>
            </div>

            {useCustomCategory ? (
              <input
                id="note-category"
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="e.g. Research, Architecture..."
                className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            ) : (
              <select
                id="note-category"
                value={categories.includes(category) ? category : categories[0] || 'Personal'}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label
              htmlFor="note-tags"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
            >
              Tags (press Enter or comma to add)
            </label>
            <div className="flex gap-2">
              <input
                id="note-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="react, summary, ideas..."
                className="flex-1 min-w-0 h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={() => addTag(tagInput)}
                aria-label="Add tag"
                className="h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 text-sm font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>

            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove tag ${tag}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                  >
                    <span>#{tag}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="note-content"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400"
            >
              Note Content
            </label>
            <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
              <span>{words} words</span>
              <span aria-hidden="true">·</span>
              <span>{characters} chars</span>
              <span aria-hidden="true">·</span>
              <span>{readMinutes} min read</span>
            </div>
          </div>

          <textarea
            id="note-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={14}
            placeholder="Write your notes, meeting minutes, code snippets, or study summaries here..."
            className="w-full p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white dark:focus:bg-slate-950 resize-y min-h-[280px]"
          />
        </div>
      </div>
    </form>
  );
}
