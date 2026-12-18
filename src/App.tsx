import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { EmptyState } from './components/EmptyState';
import { Layout } from './components/Layout';
import { NotesProvider } from './context/NotesContext';
import { ArchivePage } from './pages/ArchivePage';
import { CreateNotePage } from './pages/CreateNotePage';
import { DashboardPage } from './pages/DashboardPage';
import { EditNotePage } from './pages/EditNotePage';
import { NoteDetailPage } from './pages/NoteDetailPage';
import { PinnedNotesPage } from './pages/PinnedNotesPage';

export default function App() {
  return (
    <NotesProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/pinned" element={<PinnedNotesPage />} />
            <Route path="/archive" element={<ArchivePage />} />
            <Route path="/notes/new" element={<CreateNotePage />} />
            <Route path="/notes/:id" element={<NoteDetailPage />} />
            <Route path="/notes/:id/edit" element={<EditNotePage />} />
            <Route
              path="*"
              element={
                <EmptyState
                  title="Page not found"
                  description="The route you requested does not exist in this workspace."
                  actionLabel="Return to Dashboard"
                  actionTo="/"
                />
              }
            />
          </Routes>
        </Layout>
      </BrowserRouter>
    </NotesProvider>
  );
}
