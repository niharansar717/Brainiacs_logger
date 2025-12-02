export enum UserRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER'
}

export enum Department {
  TRANSMISSION = 'Transmission',
  DESIGN = 'Design',
  ELECTRICALS = 'Electricals',
  SUSPENSION = 'Suspension',
  DASHBOARD = 'Dashboard',
  INNOVATION = 'Innovation (R&D)',
  STEERING = 'Steering',
  BRAKES = 'Brakes',
  AUTONOMOUS = 'Autonomous',
  WHEEL_ASSEMBLY = 'Wheel Assembly',
  MEDIA_TEAM = 'Media Team',
  REPORT = 'Report',
  BUSINESS_TEAM = 'Business Team',
  COST = 'Cost'
}

export enum TaskStatus {
  NOT_STARTED = 'Not Started',
  IN_PROGRESS = 'In Progress',
  PENDING = 'Pending Review',
  COMPLETED = 'Completed'
}

export interface User {
  id: string;
  email: string;
  password?: string; // Optional for type safety, used in mock auth
  department?: Department; // Admin might not have a department
  role: UserRole;
  name: string;
  isApproved: boolean; // New field for admin verification
}

export interface TaskProof {
  imageUrl: string; // Base64 or URL
  description: string;
  submittedAt: string;
  submittedBy: string; // User ID
}

export interface Comment {
  id: string;
  author: string;
  content: string;
  createdAt: string;
  isAdmin: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedToDepartment: Department;
  status: TaskStatus;
  proofs: TaskProof[];
  comments: Comment[];
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}