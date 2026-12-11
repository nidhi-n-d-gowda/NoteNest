const API_BASE = '/api/notes';

const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
};

export const fetchNotes = async () => {
  const response = await fetch(API_BASE);
  const result = await parseResponse(response);
  return result.data || [];
};

export const fetchNoteById = async (id) => {
  const response = await fetch(`${API_BASE}/${id}`);
  const result = await parseResponse(response);
  return result.data;
};

export const createNoteApi = async (notePayload) => {
  const response = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(notePayload),
  });
  const result = await parseResponse(response);
  return result.data;
};

export const updateNoteApi = async (id, notePayload) => {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(notePayload),
  });
  const result = await parseResponse(response);
  return result.data;
};

export const deleteNoteApi = async (id) => {
  const response = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
  });
  const result = await parseResponse(response);
  return result.data;
};
