'use client';

import { useActionState, useState, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { getTaskSuggestions } from '@/app/dashboard/tasks/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, AlertCircle, Wand2, Paperclip, Link as LinkIcon, X, Image as ImageIcon } from 'lucide-react';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

const promptExample = `
Project: Build a new AI-powered project management tool.

Team:
- Alice: Expert in React, AI, and Node.js. Full-time availability.
- Bob: Specialist in UI/UX and Design Systems. Part-time.
- Charlie: Knows Databases, Go, and CI/CD. Available 20 hours/week.

Tasks:
- Develop an AI Chatbot using the Genkit framework. This is a high priority and requires AI and React skills.
- Design the new landing page mockups. This is a medium priority task for someone with UI/UX skills.
- Set up the deployment pipeline for the new service. High priority, needs CI/CD and Go expertise.
`;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Wand2 className="mr-2 h-4 w-4" />
          Generate Suggestions
        </>
      )}
    </Button>
  );
}

export function TaskDistributionForm() {
  const [state, formAction] = useActionState(getTaskSuggestions, {});
  const [links, setLinks] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState('');
  const [images, setImages] = useState<{name: string, dataUri: string}[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddLink = () => {
    if (linkInput && !links.includes(linkInput)) {
      setLinks([...links, linkInput]);
      setLinkInput('');
    }
  };

  const handleRemoveLink = (linkToRemove: string) => {
    setLinks(links.filter(link => link !== linkToRemove));
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const dataUri = e.target?.result as string;
            setImages(prev => [...prev, { name: file.name, dataUri }]);
          };
          reader.readAsDataURL(file);
        }
      });
    }
  };

  const handleRemoveImage = (imageNameToRemove: string) => {
    setImages(images.filter(img => img.name !== imageNameToRemove));
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <>
      <form action={formAction} className="space-y-8">
        {/* Hidden inputs to pass links and images to the form action */}
        {links.map((link, index) => <input key={`link-${index}`} type="hidden" name="links" value={link} />)}
        {images.map((image, index) => <input key={`image-${index}`} type="hidden" name="images" value={image.dataUri} />)}
        
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
            <CardDescription>
              Describe your project, team members (with their skills and availability), and the tasks that need to be done. 
              You can also add images and links for more context.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="projectContext">Project Context</Label>
              <Textarea
                id="projectContext"
                name="projectContext"
                placeholder={promptExample}
                rows={15}
                className="font-code text-sm"
              />
            </div>
            
            <div className="grid gap-4">
                <div className="space-y-2">
                    <Label>Attachments</Label>
                     <div className="flex flex-wrap gap-2">
                        {images.map(image => (
                            <Badge key={image.name} variant="secondary" className="pl-2">
                               <ImageIcon className="h-3 w-3 mr-1.5" />
                               {image.name}
                               <button onClick={() => handleRemoveImage(image.name)} className="ml-1.5 p-0.5 rounded-full hover:bg-muted-foreground/20">
                                   <X className="h-3 w-3" />
                               </button>
                           </Badge>
                        ))}
                        {links.map(link => (
                            <Badge key={link} variant="secondary" className="pl-2">
                                <LinkIcon className="h-3 w-3 mr-1.5" />
                                {link}
                                <button onClick={() => handleRemoveLink(link)} className="ml-1.5 p-0.5 rounded-full hover:bg-muted-foreground/20">
                                    <X className="h-3 w-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                </div>

                <div className="flex gap-2">
                    <Input 
                        type="text" 
                        placeholder="Add a link" 
                        value={linkInput} 
                        onChange={(e) => setLinkInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddLink())}
                    />
                    <Button type="button" variant="outline" onClick={handleAddLink}>Add Link</Button>
                </div>
                 <div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      multiple 
                      accept="image/*" 
                      className="hidden" 
                    />
                    <Button type="button" variant="outline" onClick={triggerFileSelect}>
                        <Paperclip className="mr-2 h-4 w-4" />
                        Add Images
                    </Button>
                </div>
            </div>

          </CardContent>
        </Card>
        <div className="flex justify-end">
          <SubmitButton />
        </div>
      </form>

      {state.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      {state.result && (
        <Card>
          <CardHeader>
            <CardTitle>AI-Suggested Task Assignments</CardTitle>
            <CardDescription>
              {state.result.summary}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Assigned To</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.result.assignments.map((suggestion) => (
                  <TableRow key={suggestion.taskName}>
                    <TableCell className="font-medium">{suggestion.taskName}</TableCell>
                    <TableCell>{suggestion.teamMemberName}</TableCell>
                    <TableCell>{suggestion.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </>
  );
}
