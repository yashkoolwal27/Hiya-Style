
'use server';
/**
 * @fileOverview AI for generating product descriptions.
 *
 * - generateProductDescription - A function that generates a product description.
 * - GenerateProductDescriptionInput - The input type.
 * - GenerateProductDescriptionOutput - The return type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProductDescriptionInputSchema = z.object({
  productName: z.string().describe('The name of the product (e.g., "Summer Dress", "Leather Jacket").'),
  productCategory: z.string().describe('The category of the product (e.g., "Dresses", "Outerwear").'),
});
export type GenerateProductDescriptionInput = z.infer<typeof GenerateProductDescriptionInputSchema>;

const GenerateProductDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated product description.'),
});
export type GenerateProductDescriptionOutput = z.infer<typeof GenerateProductDescriptionOutputSchema>;

export async function generateProductDescription(input: GenerateProductDescriptionInput): Promise<GenerateProductDescriptionOutput> {
  return generateProductDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProductDescriptionPrompt',
  input: {schema: GenerateProductDescriptionInputSchema},
  output: {schema: GenerateProductDescriptionOutputSchema},
  prompt: `You are an expert fashion copywriter. Your task is to generate a compelling and concise product description for an e-commerce website.

Product Name: {{{productName}}}
Category: {{{productCategory}}}

Generate a product description that is engaging, highlights key features (imagine typical features for this type of clothing), and encourages a purchase. Keep it to 2-4 sentences.
If the product name or category implies specific materials or styles (e.g., "Leather Jacket", "Silk Scarf", "Bohemian Top"), incorporate those aspects naturally.
Focus on creating ready-to-use marketing copy. Make it sound appealing and fashionable.
`,
});

const generateProductDescriptionFlow = ai.defineFlow(
  {
    name: 'generateProductDescriptionFlow',
    inputSchema: GenerateProductDescriptionInputSchema,
    outputSchema: GenerateProductDescriptionOutputSchema,
  },
  async (input) => {
    // Provide a default category if it's missing, since the UI no longer has it.
    const promptInput = {
      ...input,
      productCategory: input.productCategory || 'clothing',
    };
    const {output} = await prompt(promptInput);
    return output!;
  }
);
