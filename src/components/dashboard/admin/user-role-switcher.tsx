'use client';

import { useActionState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import { Switch } from '@/components/ui/switch';
import { updateUserRoleAction, SetRoleState } from '@/app/dashboard/admin/actions';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

interface UserRoleSwitcherProps {
  targetUserId: string;
  currentRole: 'admin' | 'user';
  isCurrentUser: boolean;
}

export function UserRoleSwitcher({ targetUserId, currentRole, isCurrentUser }: UserRoleSwitcherProps) {
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const initialState: SetRoleState = {
    userId: targetUserId,
    success: undefined,
    message: undefined,
  };

  const [state, formAction] = useActionState(updateUserRoleAction, initialState);

  useEffect(() => {
    if (state?.message && state.userId === targetUserId) {
      toast({
        title: state.success ? 'Success' : 'Error',
        description: state.message,
        variant: state.success ? 'default' : 'destructive',
      });
    }
  }, [state, toast, targetUserId]);

  const handleCheckedChange = (isChecked: boolean) => {
    const formData = new FormData();
    formData.append('targetUserId', targetUserId);
    formData.append('newRole', isChecked ? 'admin' : 'user');
    if (currentUser?.uid) {
      formData.append('callerId', currentUser.uid);
    }
    
    startTransition(() => {
      formAction(formData);
    });
  };

  return (
    <form>
      <Switch
        checked={currentRole === 'admin'}
        onCheckedChange={handleCheckedChange}
        disabled={isCurrentUser || !currentUser || isPending}
        aria-label={`Set ${targetUserId} as admin`}
      />
    </form>
  );
}
