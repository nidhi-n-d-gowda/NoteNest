import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  fetchNotes,
  createNoteApi,
  updateNoteApi,
  deleteNoteApi,
} from '../services/api';
import { useSocket } from './useSocket';

const sortNotes = (notesList) => {
  return [...notesList].sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return a.pinned ? -1 : 1;
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
};

export const useNotes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchNotes();
      setNotes(sortNotes(data));
    } catch (err) {
      setError(err.message || 'Failed to load notes');
      toast.error(err.message || 'Failed to load notes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // Socket.IO event handlers (deduplicated)
  const handleNoteCreated = useCallback((newNote) => {
    if (!newNote || !newNote._id) return;
    setNotes((prev) => {
      if (prev.some((n) => n._id === newNote._id)) {
        return prev;
      }
      return sortNotes([newNote, ...prev]);
    });
  }, []);

  const handleNoteUpdated = useCallback((updatedNote) => {
    if (!updatedNote || !updatedNote._id) return;
    setNotes((prev) => {
      const exists = prev.some((n) => n._id === updatedNote._id);
      if (!exists) {
        return sortNotes([updatedNote, ...prev]);
      }
      return sortNotes(prev.map((n) => (n._id === updatedNote._id ? updatedNote : n)));
    });
  }, []);

  const handleNoteDeleted = useCallback((payload) => {
    const deletedId = typeof payload === 'string' ? payload : payload?._id;
    if (!deletedId) return;
    setNotes((prev) => prev.filter((n) => n._id !== deletedId));
  }, []);

  const { isConnected } = useSocket({
    onNoteCreated: handleNoteCreated,
    onNoteUpdated: handleNoteUpdated,
    onNoteDeleted: handleNoteDeleted,
  });

  const createNote = async (noteData) => {
    const created = await createNoteApi(noteData);
    handleNoteCreated(created);
    toast.success('Note created successfully');
    return created;
  };

  const updateNote = async (id, noteData) => {
    const updated = await updateNoteApi(id, noteData);
    handleNoteUpdated(updated);
    toast.success('Note updated successfully');
    return updated;
  };

  const togglePinNote = async (note) => {
    const updated = await updateNoteApi(note._id, { pinned: !note.pinned });
    handleNoteUpdated(updated);
    toast.info(updated.pinned ? 'Note pinned to top' : 'Note unpinned');
    return updated;
  };

  const deleteNote = async (id) => {
    await deleteNoteApi(id);
    handleNoteDeleted(id);
    toast.success('Note deleted');
  };

  return {
    notes,
    loading,
    error,
    isSocketConnected: isConnected,
    reloadNotes: loadNotes,
    createNote,
    updateNote,
    togglePinNote,
    deleteNote,
  };
};
