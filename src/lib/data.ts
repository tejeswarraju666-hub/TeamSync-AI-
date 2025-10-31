import type { TeamMember, PullRequest, Contribution, Stat, ChatMessage } from './types';
import { PlaceHolderImages } from './placeholder-images';

const getAvatar = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const teamMembers: TeamMember[] = [];

export const contributionData: Contribution[] = [];

export const recentPullRequests: PullRequest[] = [];

export const projectStats: Stat[] = [
    { label: 'Total Commits', value: '1,482' },
    { label: 'Lines of Code', value: '2.1M' },
    { label: 'Open PRs', value: '4' },
    { label: 'Active Tasks', value: '12' },
];

export const chatMessages: ChatMessage[] = [];
