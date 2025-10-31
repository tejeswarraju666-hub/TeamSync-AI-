'use server';
/**
 * @fileOverview A flow to set a custom 'admin' claim on a specified user.
 * 
 * This flow is designed for administrative purposes to grant a user admin privileges.
 * It should be run manually and is not intended for general user access.
 */
import { ai } from '@/ai/genkit';
import { getAuth } from 'firebase-admin/auth';
import { initializeApp, getApps } from 'firebase-admin/app';

// Ensure the Firebase Admin SDK is initialized only once.
if (getApps().length === 0) {
  initializeApp();
}

/**
 * Sets a custom claim on a Firebase user to grant them the 'admin' role.
 * This is a powerful, one-off administrative action.
 */
export const setAdminClaim = ai.defineFlow(
  {
    name: 'setAdminClaim',
    description: 'Sets a custom claim to make a user an admin. For administrative use only.',
  },
  async () => {
    const adminEmail = 'tejeswarraju666@gmail.com';

    try {
      const auth = getAuth();
      const user = await auth.getUserByEmail(adminEmail);
      
      if (!user) {
        return { success: false, message: `User with email ${adminEmail} not found.` };
      }
      
      const currentClaims = user.customClaims || {};
      if (currentClaims.role === 'admin') {
        return { success: true, message: `User ${adminEmail} already has the admin role.` };
      }

      // Set the custom claim.
      await auth.setCustomUserClaims(user.uid, { ...currentClaims, role: 'admin' });

      return {
        success: true,
        message: `Successfully set 'admin' role for user ${adminEmail}. The claim will be effective after the user's ID token is refreshed.`,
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
