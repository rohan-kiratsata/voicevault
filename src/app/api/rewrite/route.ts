import { NextRequest, NextResponse } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';

const REWRITE_SYSTEM_PROMPT = `You are an expert writing editor. Your job is to rewrite flagged text to sound more natural and human while preserving the original meaning.

When rewriting:
1. Maintain the original intent and information
2. Remove AI-typical patterns (listed in the flag description)
3. Add natural human variation
4. Match the surrounding context's tone
5. Keep the rewrite roughly the same length

Respond with ONLY the rewritten text, no explanations or quotes.`;

export async function POST(request: NextRequest) {
  try {
    const { flaggedText, flagType, flagDescription, context } = await request.json();

    if (!flaggedText || !flagType) {
      return NextResponse.json(
        { error: 'Flagged text and flag type are required' },
        { status: 400 }
      );
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: REWRITE_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Rewrite this text to fix the "${flagType}" issue.

Flag description: ${flagDescription || 'AI-generated pattern detected'}

${context ? `Surrounding context: """${context}"""` : ''}

Text to rewrite: """${flaggedText}"""

Provide only the rewritten text.`,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      return NextResponse.json(
        { error: 'Unexpected response format' },
        { status: 500 }
      );
    }

    return NextResponse.json({ suggestion: content.text.trim() });
  } catch (error) {
    console.error('Rewrite error:', error);
    return NextResponse.json(
      { error: 'Failed to generate rewrite suggestion' },
      { status: 500 }
    );
  }
}
