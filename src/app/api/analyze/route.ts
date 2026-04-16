import { NextRequest } from 'next/server';
import { anthropic, MODEL } from '@/lib/anthropic';
import {
  AI_DETECTION_SYSTEM_PROMPT,
  AI_DETECTION_USER_PROMPT,
} from '@/lib/prompts/ai-detection';

export const runtime = 'edge';

function extractJSON(text: string): string | null {
  // Find the first { and last } to extract JSON
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1);
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const { text, roastMode = false } = await request.json();

    if (!text || typeof text !== 'string') {
      return new Response(JSON.stringify({ error: 'Text is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (text.length < 50) {
      return new Response(
        JSON.stringify({ error: 'Text must be at least 50 characters' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    const stream = await anthropic.messages.stream({
      model: MODEL,
      max_tokens: 4096,
      system: AI_DETECTION_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: AI_DETECTION_USER_PROMPT(text, roastMode),
        },
      ],
    });

    const encoder = new TextEncoder();
    const sentScores = new Set<number>();
    const sentFlagTexts = new Set<string>();

    const readable = new ReadableStream({
      async start(controller) {
        let buffer = '';

        for await (const event of stream) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            buffer += event.delta.text;

            // Try to parse partial JSON and stream meaningful updates
            try {
              // Check for humanScore first
              const scoreMatch = buffer.match(/"humanScore"\s*:\s*(\d+)/);
              if (scoreMatch) {
                const score = parseInt(scoreMatch[1]);
                if (!sentScores.has(score)) {
                  sentScores.add(score);
                  controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify({ type: 'score', humanScore: score })}\n\n`)
                  );
                }
              }
            } catch {
              // Continue buffering
            }
          }
        }

        // Final complete result - extract JSON from response
        try {
          const jsonStr = extractJSON(buffer);
          if (!jsonStr) {
            throw new Error('No JSON found in response');
          }

          const result = JSON.parse(jsonStr);

          // Add IDs to flags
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
          console.error('Parse error:', e, 'Buffer:', buffer.slice(0, 500));
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'error', error: 'Failed to parse analysis result. Please try again.' })}\n\n`)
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
    console.error('Analysis error:', error);
    return new Response(JSON.stringify({ error: 'Failed to analyze text' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
