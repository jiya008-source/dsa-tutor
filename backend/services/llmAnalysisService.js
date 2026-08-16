import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeFailure({ problem, code, language, verdict, failedTestCase }) {
  const prompt = `A student submitted a ${language} solution to this problem and the judge returned: ${verdict}.

Problem: ${problem.title}
Statement: ${problem.statement}
Constraints: ${problem.constraints || 'none specified'}

Their code:
\`\`\`${language}
${code}
\`\`\`

${failedTestCase ? `Failing case details: ${JSON.stringify(failedTestCase)}` : ''}

In 2-4 sentences, name the class of mistake this is (e.g. missing edge case, wrong loop invariant,
off-by-one error, wrong complexity for the constraints, incorrect greedy assumption) based on
their actual code. Do not give the corrected code or a full solution — only the diagnosis, the
way a TA would point out what to go re-examine.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.6-flash',
    contents: prompt,
  });

  return response.text ?? response.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}