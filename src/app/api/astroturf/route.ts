import { NextRequest } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';
import {
  ASTROTURF_SYSTEM_PROMPT,
  ASTROTURF_USER_PROMPT,
} from '@/lib/prompts/astroturf';

export const runtime = 'edge';

function extractJSON(text: string): string | null {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1);
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const { text, platform } = await request.json();

    if (!text || typeof text !== 'string') {
      return new Response(JSON.stringify({ error: 'Text is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const stream = await anthropic.messages.stream({
      model: MODEL,
      max_tokens: 4096,
      system: ASTROTURF_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: ASTROTURF_USER_PROMPT(text, platform),
        },
      ],
    });

    const encoder = new TextEncoder();
    const sentScores = new Set<number>();

    const readable = new ReadableStream({
      async start(controller) {
        let buffer = '';

        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            buffer += event.delta.text;

            // Check for astroturfScore
            const scoreMatch = buffer.match(/"astroturfScore"\s*:\s*(\d+)/);
            if (scoreMatch) {
              const score = parseInt(scoreMatch[1]);
              if (!sentScores.has(score)) {
                sentScores.add(score);
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ type: 'score', astroturfScore: score })}\n\n`)
                );
              }
            }
          }
        }

        // Final complete result
        try {
          const jsonStr = extractJSON(buffer);
          if (!jsonStr) {
            throw new Error('No JSON found in response');
          }

          const result = JSON.parse(jsonStr);
          if (result.flags) {
            result.flags = result.flags.map((flag: Record<string, unknown>) => ({
              ...flag,
              id: crypto.randomUUID(),
            }));
          }
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'complete', result })}\n\n`)
          );
        } catch (e) {
          console.error('Astroturf parse error:', e);
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'error', error: 'Failed to parse authenticity result' })}\n\n`)
          );
        }

        controller.close();
      },
    });

    return new Response(readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Astroturf analysis error:', error);
    return new Response(JSON.stringify({ error: 'Failed to analyze authenticity' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
