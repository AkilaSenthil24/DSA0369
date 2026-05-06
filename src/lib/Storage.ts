export interface Task {
  id: string;
  subject: string;
  priority: 'Low' | 'Medium' | 'High';
  deadline: string;
  duration: number; // in hours
  createdAt: number;
}

export interface AppState {
  pendingTasks: Task[];
  completedTasks: Task[];
  totalStudyHours: number;
}

const STORAGE_KEY = 'study_tracker_data';

export const StorageService = {
  save(state: AppState) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  load(): AppState {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return {
        pendingTasks: [],
        completedTasks: [],
        totalStudyHours: 0,
      };
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Failed to parse study tracker data', e);
      return {
        pendingTasks: [],
        completedTasks: [],
        totalStudyHours: 0,
      };
    }
  }
};
