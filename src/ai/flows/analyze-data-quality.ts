'use server';

/**
 * @fileOverview AI flow for analyzing data quality in an Excel file and highlighting potential issues.
 *
 * @exports analyzeDataQuality - Function to analyze data quality.
 * @exports AnalyzeDataQualityInput - Input type for the analyzeDataQuality function.
 * @exports AnalyzeDataQualityOutput - Output type for the analyzeDataQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeDataQualityInputSchema = z.object({
  excelData: z.string().describe('The data from the Excel file as a string.'),
});

export type AnalyzeDataQualityInput = z.infer<typeof AnalyzeDataQualityInputSchema>;

const DataQualityIssueSchema = z.object({
  column: z.string().describe('The column where the issue was found.'),
  row: z.number().describe('The row number where the issue was found.'),
  issueType: z.string().describe('The type of data quality issue (e.g., inconsistent date format, number formatting).'),
  description: z.string().describe('A detailed description of the data quality issue.'),
});

const AnalyzeDataQualityOutputSchema = z.object({
  issues: z.array(DataQualityIssueSchema).describe('An array of data quality issues found in the Excel data.'),
});

export type AnalyzeDataQualityOutput = z.infer<typeof AnalyzeDataQualityOutputSchema>;

export async function analyzeDataQuality(input: AnalyzeDataQualityInput): Promise<AnalyzeDataQualityOutput> {
  return analyzeDataQualityFlow(input);
}

const analyzeDataQualityPrompt = ai.definePrompt({
  name: 'analyzeDataQualityPrompt',
  input: {schema: AnalyzeDataQualityInputSchema},
  output: {schema: AnalyzeDataQualityOutputSchema},
  prompt: `You are an AI assistant that analyzes data from Excel files to identify data quality issues.

  Your task is to examine the provided Excel data and identify potential data quality problems such as:
  - Inconsistent date formats (e.g., some dates are MM/DD/YYYY while others are DD/MM/YYYY).
  - Inconsistent number formatting (e.g., some numbers have commas as thousands separators while others do not).
  - Mixed data types in the same column (e.g., some cells contain numbers while others contain text).
  - Missing values or unexpected null values.

  Provide your output as a JSON array of data quality issues. Each issue should include the column name, row number, issue type, and a detailed description of the problem.

  Here is the Excel data:
  {{excelData}}
  `,
});

const analyzeDataQualityFlow = ai.defineFlow(
  {
    name: 'analyzeDataQualityFlow',
    inputSchema: AnalyzeDataQualityInputSchema,
    outputSchema: AnalyzeDataQualityOutputSchema,
  },
  async input => {
    const {output} = await analyzeDataQualityPrompt(input);
    return output!;
  }
);
