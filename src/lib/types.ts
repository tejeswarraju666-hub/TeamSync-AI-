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
  id: number;
  author: TeamMember;
  message: string;
  timestamp: string;
};
