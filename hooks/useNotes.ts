import { useState, useEffect, useCallback } from "react";

export interface FlashcardItem {
  id: string;
  content: string;
  color: string;
}

export interface NoteBlock {
  id: string;
  type: 
    | "text" | "heading1" | "heading2" | "heading3" 
    | "bullet" | "numbered" | "todo" | "quote" | "divider" 
    | "code" | "callout" | "table" | "toggle" 
    | "image" | "bookmark" | "equation" | "progress" | "video" | "columns"
    // New block types
    | "file" | "audio" | "timeline" | "kanban" | "rating" | "countdown" | "embed" | "database" | "mindmap" | "gallery"
    // Flashcard block type
    | "flashcard"
    // Chart block type
    | "chart";
  content: string;
  checked?: boolean;
  tableData?: string[][];
  cellFormattingMap?: Record<string, { bold?: boolean; italic?: boolean; color?: string; bgColor?: string }>;
  isExpanded?: boolean; // for toggle blocks
  toggleContent?: string; // editable content inside toggle
  imageUrl?: string; // for image blocks
  bookmarkUrl?: string; // for bookmark blocks
  bookmarkTitle?: string;
  bookmarkDescription?: string;
  progressValue?: number; // for progress blocks (0-100)
  progressColor?: string;
  videoUrl?: string; // for video embeds
  columns?: NoteBlock[][]; // for column layout
  columnTitles?: string[]; // editable column headings
  // New properties
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
  audioUrl?: string;
  timelineItems?: { id: string; title: string; description: string; date: string; color: string }[];
  kanbanColumns?: { id: string; title: string; cards: { id: string; content: string }[] }[];
  ratingValue?: number;
  ratingMax?: number;
  countdownDate?: string;
  countdownTitle?: string;
  embedUrl?: string;
  embedType?: "spotify" | "twitter" | "figma" | "codepen" | "generic";
  databaseRows?: { id: string; cells: { [key: string]: string } }[];
  databaseColumns?: { id: string; name: string; type: "text" | "number" | "select" | "date" | "checkbox" }[];
  mermaidCode?: string;
  galleryImages?: { id: string; url: string; caption?: string }[];
  // Mind map data
  mindMapNodes?: { 
    id: string; 
    text: string; 
    x: number; 
    y: number; 
    color: string; 
    shape?: 'rectangle' | 'diamond' | 'oval';
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
  }[];
  mindMapConnections?: { id: string; from: string; to: string }[];
  // Flashcard data
  flashcards?: FlashcardItem[];
  // Chart data
  chartType?: "bar" | "line" | "pie" | "area" | "donut" | "scatter" | "radar" | "stackedBar" | "horizontalBar" | "combo";
  chartTitle?: string;
  chartColumns?: { id: string; key: string; type: "text" | "number" }[];
  chartRows?: { id: string; cells: { [key: string]: string | number } }[];
  chartXAxisKey?: string;
  chartSelectedSeries?: string[];
  chartSeriesColors?: { [key: string]: string };
  linkedTableId?: string; // For charts linked to table data
  indentLevel?: number; // For nested lists (0-3)
  // Legacy support
  chartData?: { id: string; label: string; value: number; color: string }[];
}

export interface Note {
  id: string;
  title: string;
  blocks: NoteBlock[];
  tags: { id: string; label: string; color: string }[];
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  isPinned?: boolean;
}

export interface NoteIndex {
  id: string;
  title: string;
  tags: { id: string; label: string; color: string }[];
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  isPinned?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

const NOTE_INDEXES_KEY = "elephant-note-indexes";
const NOTE_BLOCKS_KEY = "elephant-note-blocks";
const FOLDERS_KEY = "elephant-folders";

const getStoredNoteIndexes = (): NoteIndex[] => {
  try {
    const stored = localStorage.getItem(NOTE_INDEXES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const getStoredNoteBlocks = (): Record<string, NoteBlock[]> => {
  try {
    const stored = localStorage.getItem(NOTE_BLOCKS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const getStoredFolders = (): Folder[] => {
  try {
    const stored = localStorage.getItem(FOLDERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const useNotes = () => {
  const [noteIndexes, setNoteIndexes] = useState<NoteIndex[]>(getStoredNoteIndexes);
  const [noteBlocks, setNoteBlocks] = useState<Record<string, NoteBlock[]>>(getStoredNoteBlocks);
  const [folders, setFolders] = useState<Folder[]>(getStoredFolders);

  // Persist noteIndexes to localStorage
  useEffect(() => {
    localStorage.setItem(NOTE_INDEXES_KEY, JSON.stringify(noteIndexes));
  }, [noteIndexes]);

  // Persist noteBlocks to localStorage
  useEffect(() => {
    localStorage.setItem(NOTE_BLOCKS_KEY, JSON.stringify(noteBlocks));
  }, [noteBlocks]);

  // Persist folders to localStorage
  useEffect(() => {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  }, [folders]);

  const createNote = useCallback((folderId: string | null = null): Note => {
    const noteId = crypto.randomUUID();
    const now = new Date().toISOString();

    // Create note index (metadata only)
    const newNoteIndex: NoteIndex = {
      id: noteId,
      title: "Untitled",
      tags: [],
      folderId,
      createdAt: now,
      updatedAt: now,
    };

    // Create initial blocks
    const initialBlocks: NoteBlock[] = [
      { id: crypto.randomUUID(), type: "text", content: "" }
    ];

    // Update state
    setNoteIndexes((prev) => [newNoteIndex, ...prev]);
    setNoteBlocks((prev) => ({ ...prev, [noteId]: initialBlocks }));

    // Return full Note object for type compatibility
    return {
      id: noteId,
      title: "Untitled",
      blocks: initialBlocks,
      tags: [],
      folderId,
      createdAt: now,
      updatedAt: now,
    };
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    const now = new Date().toISOString();

    // Update noteIndex (metadata)
    setNoteIndexes((prev) =>
      prev.map((index) =>
        index.id === id
          ? {
              ...index,
              ...(updates.title && { title: updates.title }),
              ...(updates.tags && { tags: updates.tags }),
              ...(updates.folderId !== undefined && { folderId: updates.folderId }),
              ...(updates.isPinned !== undefined && { isPinned: updates.isPinned }),
              updatedAt: now,
            }
          : index
      )
    );

    // Update blocks if provided
    if (updates.blocks) {
      setNoteBlocks((prev) => ({ ...prev, [id]: updates.blocks! }));
    }
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNoteIndexes((prev) => prev.filter((index) => index.id !== id));
    setNoteBlocks((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  }, []);

  const createFolder = useCallback((name: string): Folder => {
    const colors = ["green", "blue", "purple", "orange", "pink"];
    const newFolder: Folder = {
      id: crypto.randomUUID(),
      name,
      color: colors[Math.floor(Math.random() * colors.length)],
      createdAt: new Date().toISOString(),
    };
    setFolders((prev) => [...prev, newFolder]);
    return newFolder;
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setFolders((prev) => prev.filter((folder) => folder.id !== id));
    setNoteIndexes((prev) =>
      prev.map((index) =>
        index.folderId === id ? { ...index, folderId: null } : index
      )
    );
  }, []);

  const getRecentNoteIndexes = useCallback(
    (limit = 5) => {
      return [...noteIndexes]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, limit);
    },
    [noteIndexes]
  );

  const getNoteIndexesForFolder = useCallback(
    (folderId: string | null) => {
      return noteIndexes.filter((index) => index.folderId === folderId);
    },
    [noteIndexes]
  );

  // Get full Note by combining index + blocks
  const getNoteById = useCallback(
    (id: string): Note | undefined => {
      const index = noteIndexes.find((index) => index.id === id);
      if (!index) return undefined;

      const blocks = noteBlocks[id] || [];

      return {
        id: index.id,
        title: index.title,
        blocks,
        tags: index.tags,
        folderId: index.folderId,
        createdAt: index.createdAt,
        updatedAt: index.updatedAt,
        isPinned: index.isPinned,
      };
    },
    [noteIndexes, noteBlocks]
  );

  // Search across both indexes and blocks
  const searchNotes = useCallback(
    (query: string) => {
      const lower = query.toLowerCase();
      return noteIndexes.filter((index) => {
        const matchesTitle = index.title.toLowerCase().includes(lower);
        const blocks = noteBlocks[index.id] || [];
        const matchesContent = blocks.some((block) =>
          block.content.toLowerCase().includes(lower)
        );
        return matchesTitle || matchesContent;
      });
    },
    [noteIndexes, noteBlocks]
  );

  // Get blocks for a specific note
  const getBlocksForNote = useCallback(
    (noteId: string): NoteBlock[] => {
      return noteBlocks[noteId] || [];
    },
    [noteBlocks]
  );

  return {
    noteIndexes,
    noteBlocks,
    folders,
    createNote,
    updateNote,
    deleteNote,
    createFolder,
    deleteFolder,
    getRecentNoteIndexes,
    getNoteIndexesForFolder,
    searchNotes,
    getNoteById,
    getBlocksForNote,
  };
};
