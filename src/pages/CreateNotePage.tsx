import { useNavigate, useSearchParams } from 'react-router-dom';
import { NoteEditorForm } from '../components/NoteEditorForm';
import { useNotes } from '../context/NotesContext';

export function CreateNotePage() {
  const { categories, createNote } = useNotes();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const presetCategory = searchParams.get('category');

  return (
    <NoteEditorForm
      heading="Create New Note"
      submitLabel="Save Note"
      categories={categories}
      initialValues={{
        title: '',
        content: '',
        category: presetCategory && presetCategory !== 'All' ? presetCategory : categories[0] || 'Personal',
        tags: [],
        isPinned: false,
      }}
      onSubmit={(values) => {
        const created = createNote(values);
        navigate(`/notes/${created.id}`);
      }}
      onCancel={() => navigate(-1)}
    />
  );
}
