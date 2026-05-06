import NoteListPanel from '@/components/notes/NoteListPanel'
import EditorPanel from '@/components/notes/EditorPanel'

export default function NotesPage() {
  return (
    <div className="flex h-full">
      <NoteListPanel />
      <div className="flex-1 flex items-center justify-center bg-background border-l">
        <EditorPanel />
      </div>
    </div>
  )
}
