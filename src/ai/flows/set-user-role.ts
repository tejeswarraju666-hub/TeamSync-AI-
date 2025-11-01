'use server';
/**
 * @fileOverview A flow to set a custom 'admin' or 'user' claim on a specified user.
 * 
 * This flow is designed for administrative purposes to manage user privileges.
 * It requires the caller to be an admin.
 */
import { ai } from '@/ai/genkit';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps } from 'firebase-admin/app';
import { z } from 'genkit';

// Ensure the Firebase Admin SDK is initialized only once.
if (getApps().length === 0) {
  initializeApp();
}

const SetUserRoleInputSchema = z.object({
  targetUserId: z.string().describe("The UID of the user whose role is to be changed."),
  newRole: z.enum(['admin', 'user']).describe("The new role to assign to the user."),
  callerId: z.string().describe("The UID of the user making this request, for authorization check."),
});
export type SetUserRoleInput = z.infer<typeof SetUserRoleInputSchema>;

export async function setUserRole(input: SetUserRoleInput) {
    return setUserRoleFlow(input);
}


const setUserRoleFlow = ai.defineFlow(
  {
    name: 'setUserRoleFlow',
    inputSchema: SetUserRoleInputSchema,
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ targetUserId, newRole, callerId }) => {
    try {
        const auth = getAuth();

        // Security Check: Verify the caller is an admin.
        const callerUser = await auth.getUser(callerId);
        if (callerUser.customClaims?.['role'] !== 'admin') {
            return {
                success: false,
                message: 'Permission denied. Only admins can change user roles.',
            };
        }

        const targetUser = await auth.getUser(targetUserId);
        if (!targetUser) {
            return { success: false, message: `User with ID ${targetUserId} not found.` };
        }

        const currentClaims = targetUser.customClaims || {};

        // Avoid unnecessary updates if the role is already set.
        if (currentClaims.role === newRole) {
            return { success: true, message: `User ${targetUser.email || targetUserId} already has the '${newRole}' role.` };
        }

        // Set the new custom claim.
        await auth.setCustomUserClaims(targetUserId, { ...currentClaims, role: newRole });

        return {
            success: true,
            message: `Successfully set '${newRole}' role for user ${targetUser.email || targetUserId}. The change will be effective after the user's ID token is refreshed.`,
        };

    } catch (error: any) {
        console.error('Error setting custom claim:', error);
        return { 
            success: false, 
            message: error.message || 'An unexpected error occurred while setting the custom claim.'
        };
    }
  }
);
