import { Department, TaskStatus, UserRole } from './types';

// Seed data to populate the "Database" if empty
export const INITIAL_USERS = [
  {
    id: 'admin-main',
    email: 'racingbrainiacs@gmail.com',
    password: 'Brainiacs@2025', 
    role: UserRole.ADMIN,
    name: 'Team Principal',
    department: undefined,
    isApproved: true
  },
  {
    id: 'user-1',
    email: 'engineer@brainiacs.com',
    password: 'password',
    role: UserRole.MEMBER,
    name: 'Lewis H.',
    department: Department.INNOVATION,
    isApproved: true
  },
  {
    id: 'user-2',
    email: 'media@brainiacs.com',
    password: 'password',
    role: UserRole.MEMBER,
    name: 'Lando N.',
    department: Department.MEDIA_TEAM,
    isApproved: true
  }
];

export const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Optimize Gear Ratios',
    description: 'Calculate and simulate new 3rd gear ratio for Monaco track characteristics.',
    assignedToDepartment: Department.TRANSMISSION,
    status: TaskStatus.IN_PROGRESS,
    proofs: [],
    comments: [
      {
        id: 'c1',
        author: 'Team Principal',
        content: 'Focus on low-end torque for the hairpin.',
        createdAt: new Date().toISOString(),
        isAdmin: true
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Design Front Wing Endplate',
    description: 'Update CAD models for the new regulation front wing endplate.',
    assignedToDepartment: Department.DESIGN,
    status: TaskStatus.PENDING,
    proofs: [],
    comments: [],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'task-3',
    title: 'Sponsorship Pitch Deck',
    description: 'Finalize the Q3 presentation for potential sponsors.',
    assignedToDepartment: Department.BUSINESS_TEAM,
    status: TaskStatus.COMPLETED,
    proofs: [],
    comments: [],
    createdAt: new Date(Date.now() - 172800000).toISOString()
  }
];

export const INITIAL_ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    title: 'Race Week Schedule',
    content: 'Practice 1 starts at 14:00 local time. All departments please be on standby.',
    date: new Date().toISOString(),
    author: 'Team Principal'
  },
  {
    id: 'ann-2',
    title: 'New Simulator Update',
    content: 'The rFactor Pro physics engine has been updated. Suspension team please validate data.',
    date: new Date(Date.now() - 86400000).toISOString(),
    author: 'IT Dept'
  }
];