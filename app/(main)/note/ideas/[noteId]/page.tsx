'use client';
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNotesContext } from "@/contexts/NotesContext";
import NoteEditorFull from "@/components/NoteEditorFull";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface NoteEditorPageProps {
  params: {
    noteId: string;
  };
}

const NoteEditorPage = ({ params }: NoteEditorPageProps) => {
  const router = useRouter();
  const { noteIndexes, updateNote, deleteNote, getNoteById } = useNotesContext();
  const [focusMode, setFocusMode] = useState(false);

  const activeNote = getNoteById(params.noteId);
  const noteIndex = noteIndexes.find((n) => n.id === params.noteId);

  // Redirect if note doesn't exist
  useEffect(() => {
    if (!noteIndex) {
      router.push("/note/ideas");
    }
  }, [noteIndex, router]);

  const handleDeleteNote = () => {
    deleteNote(params.noteId);
    router.push("/note/ideas");
  };

  // Keyboard shortcut for focus mode (Escape to exit)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusMode) {
        setFocusMode(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusMode]);

  if (!activeNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground">Note not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden relative">
      {/* Header with back button */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 px-6 py-4 border-b border-border bg-card/50 backdrop-blur-sm"
      >
        <motion.button
          onClick={() => router.back()}
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <h1 className="text-lg font-semibold text-foreground">
          {activeNote.title || "Untitled"}
        </h1>
      </motion.div>

      {/* Editor */}
      <NoteEditorFull
        note={activeNote}
        onUpdate={(updates) => updateNote(params.noteId, updates)}
        focusMode={focusMode}
        onToggleFocusMode={() => setFocusMode(!focusMode)}
      />
    </div>
  );
};

export default NoteEditorPage;
