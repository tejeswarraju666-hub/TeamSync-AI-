import type { Contribution, PullRequest, Stat, ChatMessage } from './types';
import { PlaceHolderImages } from './placeholder-images';

// This file now primarily serves as a source for placeholder image utilities
// or for shaping data structures. Real data is fetched from Firebase.

const getAvatar = (id: string) => PlaceHolderImages.find(img => img.id === id)?.imageUrl || '';

// The following arrays are now empty as data is sourced from Firestore.
// They can be used for reference or testing purposes if needed.

export const contributionData: Contribution[] = [];

export const recentPullRequests: PullRequest[] = [];

export const projectStats: Stat[] = [];

export const chatMessages: ChatMessage[] = [];
