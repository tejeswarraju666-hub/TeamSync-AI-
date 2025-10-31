'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getSentimentAnalysis } from '@/app/dashboard/sentiment/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, AlertCircle, Sparkles, Smile, Frown, Meh } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Analyze Sentiment
        </>
      )}
    </Button>
  );
}

export function SentimentAnalysisForm() {
  const [state, formAction] = useActionState(getSentimentAnalysis, {});

  const getSentimentStyle = (sentiment: 'positive' | 'negative' | 'neutral' | undefined) => {
    switch (sentiment) {
      case 'positive':
        return {
          variant: 'default',
          Icon: Smile,
          className: 'bg-green-500 hover:bg-green-500',
          progressColor: 'bg-green-500',
        };
      case 'negative':
        return {
          variant: 'destructive',
          Icon: Frown,
          className: 'bg-red-500 hover:bg-red-500',
          progressColor: 'bg-red-500',
        };
      case 'neutral':
      default:
        return {
          variant: 'secondary',
          Icon: Meh,
          className: 'bg-gray-500 hover:bg-gray-500',
          progressColor: 'bg-gray-500',
        };
    }
  };

  const sentimentStyle = getSentimentStyle(state.result?.sentiment);
  const scorePercentage = state.result ? (state.result.score + 1) * 50 : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Analyze Text</CardTitle>
          <CardDescription>Paste the text you want to analyze below.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <Textarea
              name="text"
              placeholder="e.g., 'I'm really concerned about the project deadline. The progress seems slow...'"
              rows={8}
            />
            <SubmitButton />
          </form>
        </CardContent>
      </Card>
      
      <div className="space-y-4">
        {state.error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}
        
        {state.result ? (
          <Card>
            <CardHeader>
              <CardTitle>Analysis Result</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <sentimentStyle.Icon className="h-6 w-6" />
                <Badge variant={sentimentStyle.variant} className={sentimentStyle.className}>
                  {state.result.sentiment}
                </Badge>
              </div>
              <div>
                <div className="flex justify-between text-sm text-muted-foreground mb-1">
                  <span>Score: {state.result.score.toFixed(2)}</span>
                  <span>-1 (Negative) to +1 (Positive)</span>
                </div>
                <Progress value={scorePercentage} className="h-2 [&>div]:bg-primary" />
              </div>
              <div>
                <h4 className="font-semibold">Reasoning</h4>
                <p className="text-sm text-muted-foreground">{state.result.reason}</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="flex items-center justify-center h-full">
            <CardContent className="text-center text-muted-foreground p-6">
                <Sparkles className="mx-auto h-12 w-12 mb-4" />
                <p>Your sentiment analysis results will appear here.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
