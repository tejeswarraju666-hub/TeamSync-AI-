import { Timestamp } from "firebase/firestore";

export type TeamMember = {
  name: string;
  avatarUrl: string;
  initials: string;
};

export type PullRequest = {
  id: number;
  title: string;
  author: TeamMember;
  status: 'Open' | 'Merged' | 'Closed';
  createdAt: string;
};

export type Contribution = {
  name: string;
  commits: number;
};

export type Stat = {
  label: string;
  value: string;
};

export type ChatMessage = {
  id: string; // Firestore document ID
  author: TeamMember; // Enriched author data
  authorName: string; // Stored in Firestore
  message: string;
  timestamp: Timestamp | Date | string; // Firestore timestamp or string for display
};
