import { Timestamp } from "firebase/firestore";

export type UserProfile = {
  id: string;
  username: string;
  email: string;
  photoURL?: string;
}

export type TeamMember = {
  id:string;
  name: string;
  username: string;
  avatarUrl: string;
  email: string;
  role: 'admin' | 'user';
  initials: string;
  teamInviteCode?: string;
};

export type Project = {
  id: string;
  title: string;
  description: string;
  status: 'On Track' | 'At Risk' | 'Off Track';
  progress: number;
  members: Pick<TeamMember, 'name' | 'avatarUrl' | 'initials'>[];
};

export type PullRequest = {
  id: string; // Changed to string for Firestore ID
  title: string;
  author: TeamMember; // This might be denormalized or a reference
  authorName: string; // Name of author
  authorAvatarUrl: string; // Avatar of author
  status: 'Open' | 'Merged' | 'Closed';
  createdAt: Timestamp | Date | string; // Support for Firestore Timestamps
};

export type Contribution = {
  id: string; // Firestore document ID
  name: string; // User's name
  commits: number;
  pullRequests: number;
  linesOfCode: number;
};

export type Stat = {
  label: string;
  value: string | number;
};

export type ChatMessage = {
  id: string; // Firestore document ID
  author: TeamMember; // Enriched author data
  authorName: string; // Stored in Firestore
  authorAvatarUrl: string; // Stored in Firestore
  authorInitials: string; // Stored in Firestore
  message: string;
  timestamp: Timestamp | Date | string; // Firestore timestamp or string for display
};

export type Task = {
  id: string;
  name: string;
  description: string;
  assigneeId: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Todo' | 'In Progress' | 'Done';
}
