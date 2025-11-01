

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFirebase, useUser } from "@/firebase";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRef, useState, useEffect } from "react";
import { Camera, Star, ThumbsUp } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { collection, serverTimestamp } from "firebase/firestore";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from 'next/navigation';


function FeedbackCard() {
    const { firestore } = useFirebase();
    const { user } = useUser();
    const { toast } = useToast();
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [description, setDescription] = useState('');

    const handleSubmitFeedback = () => {
        if (!user || !firestore || rating === 0) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Please select a rating before submitting.',
            });
            return;
        };

        const feedbackRef = collection(firestore, 'feedback');
        addDocumentNonBlocking(feedbackRef, {
            userId: user.uid,
            rating: rating,
            description: description,
            createdAt: serverTimestamp()
        });

        toast({
            title: 'Feedback Submitted',
            description: "Thank you for your feedback!",
        });

        setRating(0);
        setHover(0);
        setDescription('');
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Submit Feedback</CardTitle>
                <CardDescription>We value your opinion. Let us know how we're doing.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-center space-x-1">
                    {[...Array(5)].map((_, index) => {
                        const starValue = index + 1;
                        return (
                            <button
                                key={starValue}
                                type="button"
                                onMouseEnter={() => setHover(starValue)}
                                onMouseLeave={() => setHover(0)}
                                onClick={() => setRating(starValue)}
                                className="focus:outline-none"
                            >
                                <Star
                                    className="h-8 w-8 cursor-pointer"
                                    fill={starValue <= (hover || rating) ? 'hsl(var(--primary))' : 'none'}
                                    stroke={starValue <= (hover || rating) ? 'hsl(var(--primary))' : 'currentColor'}
                                />
                            </button>
                        );
                    })}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="feedback-description">Description (optional)</Label>
                    <Textarea
                        id="feedback-description"
                        placeholder="Tell us more about your experience..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>
                <Button onClick={handleSubmitFeedback}>
                    <ThumbsUp className="mr-2 h-4 w-4" />
                    Submit Feedback
                </Button>
            </CardContent>
        </Card>
    )
}

function ProfileSettings() {
    const { user } = useUser();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const getInitials = (name: string | null | undefined) => {
        if (!name) return 'U';
        const names = name.split(' ');
        if (names.length > 1 && names[0] && names[1]) {
            return `${names[0][0]}${names[1][0]}`;
        }
        return names[0]?.[0] || 'U';
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            console.log("Selected file:", file.name);
        }
    };

    return (
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your personal information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
                <div className="relative">
                    <Avatar className="h-24 w-24 cursor-pointer" onClick={handleAvatarClick}>
                        <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                        <AvatarFallback className="text-3xl">{getInitials(user?.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="absolute bottom-0 right-0 flex items-center justify-center w-8 h-8 bg-primary rounded-full text-primary-foreground cursor-pointer" onClick={handleAvatarClick}>
                        <Camera className="h-4 w-4" />
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                    />
                </div>
                <div className="space-y-2 flex-1">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" defaultValue={user?.displayName || ''} />
                </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" placeholder="e.g., your_nickname" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue={user?.email || ''} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input id="mobile" type="tel" placeholder="Add mobile number" />
              </div>
            </div>
            
            <Button>Update Profile</Button>

          </CardContent>
        </Card>
    );
}

function NotificationSettings() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Manage how you receive notifications.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                <Label htmlFor="email-notifications" className="flex flex-col space-y-1">
                    <span>Email Notifications</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                    Receive notifications via email for important updates.
                    </span>
                </Label>
                <Switch id="email-notifications" />
                </div>
                <div className="flex items-center justify-between">
                <Label htmlFor="push-notifications" className="flex flex-col space-y-1">
                    <span>Push Notifications</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                    Get push notifications on your devices.
                    </span>
                </Label>
                <Switch id="push-notifications" defaultChecked />
                </div>
            </CardContent>
        </Card>
    );
}

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    // This code runs only on the client, after hydration
    const hash = window.location.hash.replace('#', '');
    if (hash && ['profile', 'notifications', 'feedback'].includes(hash)) {
      setActiveTab(hash);
    }
  }, []);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    router.push(`/dashboard/settings#${value}`, { scroll: false });
  };


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account and application settings.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="space-y-4">
          <ProfileSettings />
        </TabsContent>
        <TabsContent value="notifications" className="space-y-4">
          <NotificationSettings />
        </TabsContent>
        <TabsContent value="feedback" className="space-y-4">
          <FeedbackCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
