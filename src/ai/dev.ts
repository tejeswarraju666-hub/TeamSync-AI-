import { config } from 'dotenv';
config();

import '@/ai/flows/sentiment-analysis-notifications.ts';
import '@/ai/flows/ai-suggested-task-distribution.ts';
import '@/ai/flows/set-admin-claim.ts';
import '@/ai/flows/set-user-role.ts';
