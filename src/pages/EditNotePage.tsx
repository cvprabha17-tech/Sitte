import { useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { NoteEditorForm } from '../components/NoteEditorForm';
import { useNotes } from '../context/NotesContext';

export function EditNotePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getNoteById, categories, updateNote } = useNotes();

  const note = id ? getNoteById(id) : undefined;

  if (!note) {
    return (
      <EmptyState
        title="Note not found"
        description="The note you are trying to edit may have been deleted or moved."
        actionLabel="Back to All Notes"
        actionTo="/"
      />
    );
  }

  return (
    <NoteEditorForm
      heading="Edit Note"
      submitLabel="Save Changes"
      categories={categories}
      initialValues={{
        title: note.title,
        content: note.content,
        category: note.category,
        tags: note.tags,
        isPinned: note.isPinned,
      }}
      onSubmit={(values) => {
        updateNote(note.id, values);
        navigate(`/notes/${note.id}`);
      }}
      onCancel={() => navigate(`/notes/${note.id}`)}
    />
  );
}
