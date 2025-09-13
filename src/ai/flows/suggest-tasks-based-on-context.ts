'use server';
/**
 * @fileOverview AI-powered task suggestion flow.
 *
 * - suggestTasksBasedOnContext - A function that suggests tasks based on user's previous entries.
 * - SuggestTasksInput - The input type for the suggestTasksBasedOnContext function.
 * - SuggestTasksOutput - The return type for the suggestTasksBasedOnContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTasksInputSchema = z.object({
  previousTasks: z.array(z.string()).describe('Array of the user\'s previous tasks.'),
});
export type SuggestTasksInput = z.infer<typeof SuggestTasksInputSchema>;

const SuggestTasksOutputSchema = z.object({
  suggestedTasks: z.array(z.string()).describe('Array of suggested tasks based on previous tasks.'),
});
export type SuggestTasksOutput = z.infer<typeof SuggestTasksOutputSchema>;

export async function suggestTasksBasedOnContext(input: SuggestTasksInput): Promise<SuggestTasksOutput> {
  return suggestTasksBasedOnContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTasksPrompt',
  input: {schema: SuggestTasksInputSchema},
  output: {schema: SuggestTasksOutputSchema},
  prompt: `You are a helpful AI assistant that suggests tasks to users based on their previous tasks.

  Given the following list of previous tasks:
  {{#each previousTasks}}
  - {{{this}}}
  {{/each}}

  Suggest 3 new tasks that the user might want to add to their to-do list. Be specific and consider the context of previous tasks.
  Return the suggested tasks as a JSON array of strings.
  Make sure to return a valid JSON even if the user has no previous tasks.
  `, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const suggestTasksBasedOnContextFlow = ai.defineFlow(
  {
    name: 'suggestTasksBasedOnContextFlow',
    inputSchema: SuggestTasksInputSchema,
    outputSchema: SuggestTasksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
