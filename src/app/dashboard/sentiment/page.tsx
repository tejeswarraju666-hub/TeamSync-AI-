import { SentimentAnalysisForm } from "@/components/dashboard/sentiment-analysis-form";
import { HeartPulse } from 'lucide-react';

export default function SentimentAnalysisPage() {
  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Team Sentiment Analysis</h1>
        <p className="text-muted-foreground max-w-2xl">
          Keep a pulse on your team's morale. Paste in text from chats, documents, or comments to get
          an AI-driven sentiment analysis and maintain a healthy project environment.
        </p>
      </div>
      
      <div className="bg-accent/20 border-l-4 border-accent text-accent-foreground p-4 rounded-md flex items-start gap-4">
        <HeartPulse className="h-5 w-5 mt-1 text-accent flex-shrink-0" />
        <p className="text-sm">
          <strong>How it works:</strong> Our AI analyzes the provided text for emotional tone, identifying positive, negative, or neutral sentiment and providing a brief explanation for its conclusion.
        </p>
      </div>

      <SentimentAnalysisForm />
    </div>
  );
}
