import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { PullRequest } from '@/lib/types';

interface RecentPrsCardProps {
  pullRequests: PullRequest[];
}

export function RecentPrsCard({ pullRequests }: RecentPrsCardProps) {
  const getStatusVariant = (status: PullRequest['status']) => {
    switch (status) {
      case 'Open':
        return 'default';
      case 'Merged':
        return 'secondary';
      case 'Closed':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Pull Requests</CardTitle>
        <CardDescription>An overview of the latest PRs from your team.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Author</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pullRequests.map((pr) => (
              <TableRow key={pr.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={pr.authorAvatarUrl} alt={pr.authorName} data-ai-hint="person face" />
                      <AvatarFallback>{getInitials(pr.authorName)}</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{pr.authorName}</span>
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate">{pr.title}</TableCell>
                <TableCell className="text-right">
                  <Badge variant={getStatusVariant(pr.status)}>{pr.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
