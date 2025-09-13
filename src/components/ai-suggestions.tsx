'use client';

import { useState } from 'react';
import { Sparkles, Plus } from 'lucide-react';
import { suggestTasksBasedOnContext } from '@/ai/flows/suggest-tasks-based-on-context';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface AiSuggestionsProps {
  tasks: string[];
  onAddTask: (text: string) => void;
}

export function AiSuggestions({ tasks, onAddTask }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSuggestTasks = async () => {
    setIsLoading(true);
    setSuggestions([]);
    try {
      const result = await suggestTasksBasedOnContext({ previousTasks: tasks });
      setSuggestions(result.suggestedTasks);
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'AI Suggestion Error',
        description: 'Failed to get suggestions. Please try again later.',
      });
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSuggestion = (suggestion: string) => {
    onAddTask(suggestion);
    setSuggestions(suggestions.filter((s) => s !== suggestion));
  };

  return (
    <div className="mt-4">
      <Button
        onClick={handleSuggestTasks}
        disabled={isLoading}
        className="w-full"
      >
        <Sparkles className="mr-2 h-4 w-4" />
        {isLoading ? 'Getting suggestions...' : 'Suggest Tasks with AI'}
      </Button>

      {suggestions.length > 0 && (
        <Card className="mt-4 bg-muted/20">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-lg">
              <Sparkles className="mr-2 h-5 w-5 text-primary" />
              AI Suggestions
            </CardTitle>
            <CardDescription>Here are a few ideas. Click to add.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-md p-2 hover:bg-muted/50"
                >
                  <span className="mr-2 flex-1 text-sm">{suggestion}</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAddSuggestion(suggestion)}
                    aria-label={`Add task: ${suggestion}`}
                  >
                    <Plus className="mr-1 h-4 w-4" />
                    Add
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
