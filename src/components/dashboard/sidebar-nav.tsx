'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  KanbanSquare,
  Smile,
  MessagesSquare,
  Settings,
  User,
  Bell,
  ThumbsUp,
  Users,
  PieChart,
  Shield,
  FolderKanban,
} from 'lucide-react';
import { Logo } from '@/components/logo';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useUserRole } from '@/hooks/use-user-role';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { href: '/dashboard/projects', label: 'Projects', icon: FolderKanban },
  { href: '/dashboard/analytics', label: 'Analytics', icon: PieChart },
  { href: '/dashboard/tasks', label: 'Task Board', icon: KanbanSquare },
  { href: '/dashboard/team', label: 'Team', icon: Users },
  { href: '/dashboard/sentiment', label: 'Sentiment AI', icon: Smile },
  { href: '/dashboard/chat', label: 'Team Chat', icon: MessagesSquare },
];

const adminNavItems = [
    { href: '/dashboard/admin', label: 'Admin', icon: Shield },
];

const settingsNavItems = [
    { href: '/dashboard/settings#profile', label: 'Profile', icon: User },
    { href: '/dashboard/settings#notifications', label: 'Notifications', icon: Bell },
    { href: '/dashboard/settings#feedback', label: 'Feedback', icon: ThumbsUp },
]

export function SidebarNav({ isMobile = false }: { isMobile?: boolean }) {
  const pathname = usePathname();
  const { role, isLoading } = useUserRole();
  const [currentHash, setCurrentHash] = useState('');

  useEffect(() => {
    // This effect runs only on the client, after hydration
    const handleHashChange = () => {
      setCurrentHash(window.location.hash);
    };

    // Set initial hash
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const renderNavLinks = (items: typeof navItems) => {
    return items.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href;
        return (
            <Link
                key={label}
                href={href}
                className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                    isActive && 'bg-muted text-primary'
                )}
            >
                <Icon className="h-4 w-4" />
                {label}
            </Link>
        );
    });
  }

  const navContent = (
    <TooltipProvider>
      <div className="flex h-full flex-col">
        <div className={cn("flex items-center border-b px-6", isMobile ? "h-14" : "h-16")}>
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Logo />
          </Link>
        </div>
        <div className="flex-1 overflow-auto py-2">
          <nav className="grid items-start px-4 text-sm font-medium">
            {renderNavLinks(navItems)}
          </nav>
          
          {!isLoading && role === 'admin' && (
              <>
                <Separator className="my-2" />
                <nav className="grid items-start px-4 text-sm font-medium">
                    {renderNavLinks(adminNavItems)}
                </nav>
              </>
          )}
        </div>
        <div className="mt-auto p-4">
          <Accordion type="single" collapsible defaultValue={pathname.startsWith('/dashboard/settings') ? 'settings' : ''}>
            <AccordionItem value="settings" className="border-b-0">
              <AccordionTrigger className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:no-underline',
                   pathname.startsWith('/dashboard/settings') && 'bg-muted text-primary'
              )}>
                 <div className='flex items-center gap-3'>
                    <Settings className="h-4 w-4" />
                    Settings
                 </div>
              </AccordionTrigger>
              <AccordionContent className="pt-2">
                <nav className="grid items-start px-4 text-sm font-medium">
                {settingsNavItems.map(({ href, label, icon: Icon }) => {
                    const isActive = pathname + currentHash === href;
                    return (
                        <Link
                        key={label}
                        href={href}
                        className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                            isActive && 'bg-muted text-primary'
                        )}
                        >
                        <Icon className="h-4 w-4" />
                        {label}
                        </Link>
                    );
                })}
                </nav>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </TooltipProvider>
  );

  return navContent;
}
