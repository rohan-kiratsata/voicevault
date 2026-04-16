import { NextRequest, NextResponse } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';
import {
  VOICE_EXTRACTION_SYSTEM_PROMPT,
  VOICE_EXTRACTION_USER_PROMPT,
} from '@/lib/prompts/voice-extraction';

export async function POST(request: NextRequest) {
  try {
    const { text } = await request.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (text.length < 100) {
      return NextResponse.json(
        { error: 'Text must be at least 100 characters for accurate voice extraction' },
        { status: 400 }
      );
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: VOICE_EXTRACTION_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: VOICE_EXTRACTION_USER_PROMPT(text),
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

    const voiceDNA = JSON.parse(content.text);

    return NextResponse.json({ voiceDNA });
  } catch (error) {
    console.error('Voice extraction error:', error);
    return NextResponse.json(
      { error: 'Failed to extract voice DNA' },
      { status: 500 }
    );
  }
}
