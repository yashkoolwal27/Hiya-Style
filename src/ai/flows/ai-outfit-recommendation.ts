// This file is machine-generated - edit with care!

'use server';

/**
 * @fileOverview AI outfit recommendations based on user browsing history.
 *
 * - recommendOutfit - A function that recommends clothing items based on user preferences.
 * - RecommendOutfitInput - The input type for the recommendOutfit function.
 * - RecommendOutfitOutput - The return type for the recommendOutfit function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendOutfitInputSchema = z.object({
  browsingHistory: z
    .string()
    .describe('The user browsing history, including viewed items, categories, and brands.'),
  stylePreferences: z.string().optional().describe('Optional user style preferences.'),
});
export type RecommendOutfitInput = z.infer<typeof RecommendOutfitInputSchema>;

const RecommendedItemSchema = z.object({
  itemId: z.string().describe('The ID of the recommended item.'),
  itemName: z.string().describe('The name of the recommended item.'),
  itemDescription: z.string().describe('A short description of the recommended item.'),
  imageUrl: z.string().describe('The URL of the item image.'),
});

const RecommendOutfitOutputSchema = z.object({
  recommendations: z.array(RecommendedItemSchema).describe('The list of recommended clothing items.'),
  reasoning: z.string().describe('The reasoning behind the recommendations.'),
});
export type RecommendOutfitOutput = z.infer<typeof RecommendOutfitOutputSchema>;

export async function recommendOutfit(input: RecommendOutfitInput): Promise<RecommendOutfitOutput> {
  return recommendOutfitFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendOutfitPrompt',
  input: {schema: RecommendOutfitInputSchema},
  output: {schema: RecommendOutfitOutputSchema},
  prompt: `You are a personal stylist AI assistant. Based on the user's browsing history and style preferences, you will recommend clothing items to create an outfit.

  Browsing History: {{{browsingHistory}}}

  Style Preferences: {{{stylePreferences}}}

  Based on this information, recommend a set of clothing items that would make a suitable outfit. Return a JSON object with a list of recommendations, and a field called reasoning which explains why each item was chosen.
  Each item in the recommendations array should have an itemId, itemName, itemDescription, and imageUrl.
  `,
});

const recommendOutfitFlow = ai.defineFlow(
  {
    name: 'recommendOutfitFlow',
    inputSchema: RecommendOutfitInputSchema,
    outputSchema: RecommendOutfitOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
