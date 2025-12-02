import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task, Announcement, User, TaskStatus, TaskProof, Comment } from '../types';
import { INITIAL_TASKS, INITIAL_ANNOUNCEMENTS, INITIAL_USERS } from '../constants';

interface DataContextType {
  tasks: Task[];
  announcements: Announcement[];
  users: User[];
  addTask: (task: Task) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  submitTaskProof: (taskId: string, proof: TaskProof) => void;
  addTaskComment: (taskId: string, comment: Comment) => void;
  addAnnouncement: (announcement: Announcement) => void;
  registerUser: (user: User) => void;
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Load from local storage or seed
  useEffect(() => {
    const storedTasks = localStorage.getItem('br_tasks');
    const storedAnns = localStorage.getItem('br_anns');
    const storedUsers = localStorage.getItem('br_users');

    setTasks(storedTasks ? JSON.parse(storedTasks) : INITIAL_TASKS);
    setAnnouncements(storedAnns ? JSON.parse(storedAnns) : INITIAL_ANNOUNCEMENTS);
    setUsers(storedUsers ? JSON.parse(storedUsers) : INITIAL_USERS);
  }, []);

  // Save to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem('br_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('br_anns', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('br_users', JSON.stringify(users));
  }, [users]);

  const addTask = (task: Task) => {
    setTasks(prev => [task, ...prev]);
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
  };

  const submitTaskProof = (taskId: string, proof: TaskProof) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, proofs: [...t.proofs, proof] };
      }
      return t;
    }));
  };

  const addTaskComment = (taskId: string, comment: Comment) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, comments: [...t.comments, comment] };
      }
      return t;
    }));
  };

  const addAnnouncement = (announcement: Announcement) => {
    setAnnouncements(prev => [announcement, ...prev]);
  };

  const registerUser = (user: User) => {
    setUsers(prev => [...prev, user]);
  };

  const approveUser = (userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isApproved: true } : u));
  };

  const rejectUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  };

  return (
    <DataContext.Provider value={{
      tasks,
      announcements,
      users,
      addTask,
      updateTaskStatus,
      submitTaskProof,
      addTaskComment,
      addAnnouncement,
      registerUser,
      approveUser,
      rejectUser
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};