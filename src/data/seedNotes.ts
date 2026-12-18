import type { Note } from '../types/note';

export const SEED_NOTES: Note[] = [
  {
    id: 'seed-react-architecture',
    title: 'React Architecture & Reusable Hooks Checklist',
    content: `Key structural practices for building maintainable React applications with Vite:

1. Keep state ownership clear: lift shared collection state into a dedicated Context + custom hook (useNotes) rather than duplicating Local Storage calls across pages.
2. Abstract side effects: encapsulate JSON serialization and storage event listeners inside a generic useLocalStorage<T> hook.
3. Route by intent: separate listing (/), creation (/notes/new), detail inspection (/notes/:id), and editing (/notes/:id/edit) so deep links and browser back/forward navigation always work cleanly.
4. Design responsive viewports first: keep actions accessible on both mobile drawers and full-width desktop sidebars.`,
    category: 'Engineering',
    tags: ['react', 'vite', 'architecture'],
    isPinned: true,
    isArchived: false,
    createdAt: '2026-12-12T09:15:00.000Z',
    updatedAt: '2026-12-16T14:30:00.000Z',
  },
  {
    id: 'seed-weekly-sprint',
    title: 'Product Sprint Priorities & Review Notes',
    content: `Focus objectives for the upcoming release cycle:

- Finalize keyboard navigation and accessible focus states across all primary forms.
- Verify Local Storage persistence across browser reloads and tab refreshes.
- Conduct responsive layout checks at 375px mobile, 768px tablet, and 1440px desktop breakpoints.
- Prepare repository README with setup instructions, screenshots, and live deployment link.`,
    category: 'Work',
    tags: ['sprint', 'planning', 'qa'],
    isPinned: true,
    isArchived: false,
    createdAt: '2026-12-14T11:00:00.000Z',
    updatedAt: '2026-12-17T08:45:00.000Z',
  },
  {
    id: 'seed-study-notes',
    title: 'Browser Storage Trade-offs: LocalStorage vs IndexedDB',
    content: `When choosing client-side persistence for web apps:

LocalStorage
- Synchronous key-value string API (~5 MB limit per origin).
- Ideal for structured JSON documents like personal notes, user preferences, and draft state.
- Requires try/catch wrappers around JSON.parse and quota errors.

IndexedDB
- Asynchronous transactional database suitable for large binary blobs, offline media caches, or tens of thousands of records.`,
    category: 'Study',
    tags: ['web-apis', 'storage', 'frontend'],
    isPinned: false,
    isArchived: false,
    createdAt: '2026-12-10T16:20:00.000Z',
    updatedAt: '2026-12-15T10:10:00.000Z',
  },
  {
    id: 'seed-writing-prompts',
    title: 'Feature Backlog & Future Enhancements',
    content: `Ideas to explore after the core notes workflow is complete:

- Markdown live preview toggle inside the reading pane.
- One-click export of individual notes as plain text or Markdown files.
- Quick-duplicate template support for recurring meeting notes.
- Keyboard shortcuts for fast note creation and search focus.`,
    category: 'Ideas',
    tags: ['roadmap', 'ux'],
    isPinned: false,
    isArchived: false,
    createdAt: '2026-12-08T13:40:00.000Z',
    updatedAt: '2026-12-11T17:05:00.000Z',
  },
];
