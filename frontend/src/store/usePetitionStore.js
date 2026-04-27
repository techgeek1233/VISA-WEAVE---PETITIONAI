import { create } from 'zustand';
import {
  fetchPetitions, fetchPetitionStats, fetchPetitionById,
  createPetition, updatePetition, updatePetitionStatus,
  assignAttorney, deletePetition,
} from '../services/api';

const usePetitionStore = create((set, get) => ({
  petitions: [],
  currentPetition: null,
  stats: null,
  loading: false,
  error: null,

  loadPetitions: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await fetchPetitions();
      set({ petitions: data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load petitions', loading: false });
    }
  },

  loadStats: async () => {
    try {
      const { data } = await fetchPetitionStats();
      set({ stats: data });
    } catch (err) {
      console.error('Stats error:', err);
    }
  },

  loadPetitionById: async (id) => {
    set({ loading: true, currentPetition: null });
    try {
      const { data } = await fetchPetitionById(id);
      set({ currentPetition: data, loading: false });
      return data;
    } catch (err) {
      set({ error: err.response?.data?.message || 'Failed to load petition', loading: false });
    }
  },

  addPetition: async (petitionData) => {
    set({ loading: true });
    try {
      const { data } = await createPetition(petitionData);
      set((s) => ({ petitions: [data, ...s.petitions], loading: false }));
      return data;
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  editPetition: async (id, petitionData) => {
    try {
      const { data } = await updatePetition(id, petitionData);
      set((s) => ({
        petitions: s.petitions.map((p) => (p._id === id ? data : p)),
        currentPetition: s.currentPetition?._id === id ? data : s.currentPetition,
      }));
      return data;
    } catch (err) {
      throw err;
    }
  },

  changeStatus: async (id, status, note) => {
    try {
      const { data } = await updatePetitionStatus(id, { status, note });
      set((s) => ({
        petitions: s.petitions.map((p) => (p._id === id ? data : p)),
        currentPetition: s.currentPetition?._id === id ? data : s.currentPetition,
      }));
      return data;
    } catch (err) {
      throw err;
    }
  },

  assignAttorneyToPetition: async (id, attorneyId) => {
    try {
      const { data } = await assignAttorney(id, { attorneyId });
      set((s) => ({
        petitions: s.petitions.map((p) => (p._id === id ? data : p)),
        currentPetition: data,
      }));
      return data;
    } catch (err) {
      throw err;
    }
  },

  removePetition: async (id) => {
    try {
      await deletePetition(id);
      set((s) => ({ petitions: s.petitions.filter((p) => p._id !== id) }));
    } catch (err) {
      throw err;
    }
  },

  clearCurrent: () => set({ currentPetition: null }),
}));

export default usePetitionStore;
