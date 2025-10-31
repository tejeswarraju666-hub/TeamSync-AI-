import type { TeamMember, PullRequest, Contribution, Stat, ChatMessage } from './types';
import { PlaceHolderImages } from './placeholder-images';

const getAvatar = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

export const teamMembers: TeamMember[] = [
  { name: 'Alice', avatarUrl: getAvatar('avatar-1'), initials: 'A' },
  { name: 'Bob', avatarUrl: getAvatar('avatar-2'), initials: 'B' },
  { name: 'Charlie', avatarUrl: getAvatar('avatar-3'), initials: 'C' },
  { name: 'Diana', avatarUrl: getAvatar('avatar-4'), initials: 'D' },
  { name: 'Eve', avatarUrl: getAvatar('avatar-5'), initials: 'E' },
];

export const contributionData: Contribution[] = [
  { name: 'Alice', commits: 120 },
  { name: 'Bob', commits: 98 },
  { name: 'Charlie', commits: 75 },
  { name: 'Diana', commits: 50 },
  { name: 'Eve', commits: 30 },
];

export const recentPullRequests: PullRequest[] = [
  { id: 783, title: 'Feat: Add AI-powered task distribution', author: teamMembers[0], status: 'Open', createdAt: '2 days ago' },
  { id: 782, title: 'Fix: Correct sentiment analysis scoring logic', author: teamMembers[1], status: 'Merged', createdAt: '3 days ago' },
  { id: 781, title: 'Docs: Update README with setup instructions', author: teamMembers[2], status: 'Merged', createdAt: '4 days ago' },
  { id: 780, title: 'Refactor: Optimize real-time chat component', author: teamMembers[3], status: 'Closed', createdAt: '5 days ago' },
  { id: 779, title: 'Style: Implement new color palette', author: teamMembers[0], status: 'Merged', createdAt: '6 days ago' },
];

export const projectStats: Stat[] = [
    { label: 'Total Commits', value: '1,482' },
    { label: 'Lines of Code', value: '2.1M' },
    { label: 'Open PRs', value: '4' },
    { label: 'Active Tasks', value: '12' },
];

export const chatMessages: ChatMessage[] = [
    { id: 1, author: teamMembers[0], message: "Hey everyone, I've pushed the initial version of the AI task distribution feature. Could someone take a look at PR #783?", timestamp: '10:30 AM' },
    { id: 2, author: teamMembers[1], message: "On it, Alice! I'll review it this morning.", timestamp: '10:31 AM' },
    { id: 3, author: teamMembers[2], message: "The new UI style looks fantastic. Great work on that!", timestamp: '11:00 AM' },
    { id: 4, author: teamMembers[3], message: "Thanks, Charlie! The chat component refactor is done. It should be much snappier now.", timestamp: '11:02 AM' },
    { id: 5, author: teamMembers[0], message: "Awesome, Diana. Thanks, Bob! Let me know if you have any feedback.", timestamp: '11:05 AM' },
];
