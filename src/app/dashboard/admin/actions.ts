'use server';

import { setUserRole } from '@/ai/flows/set-user-role';
import { revalidatePath } from 'next/cache';

export interface SetRoleState {
  userId: string;
  success?: boolean;
  message?: string;
}

export async function updateUserRoleAction(
  prevState: SetRoleState,
  formData: FormData
): Promise<SetRoleState> {
  const targetUserId = formData.get('targetUserId') as string;
  const newRole = formData.get('newRole') as 'admin' | 'user';
  const callerId = formData.get('callerId') as string;

  if (!targetUserId || !newRole || !callerId) {
    return {
      userId: targetUserId,
      success: false,
      message: 'Invalid input. Missing required fields.',
    };
  }

  try {
    const result = await setUserRole({ targetUserId, newRole, callerId });
    
    // Revalidate the path to ensure the UI updates with the new role information.
    revalidatePath('/dashboard/admin');

    return {
      userId: targetUserId,
      success: result.success,
      message: result.message,
    };
  } catch (e: any) {
    console.error('Action Error:', e);
    return {
      userId: targetUserId,
      success: false,
      message: e.message || 'An unexpected error occurred.',
    };
  }
}
