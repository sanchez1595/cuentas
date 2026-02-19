import { NextResponse } from 'next/server';
import { checkOllamaHealth, checkVisionModel } from '@/lib/ai/invoice-processor';

export async function GET() {
  try {
    const running = await checkOllamaHealth();

    if (!running) {
      return NextResponse.json({
        data: { running: false, visionModel: null, models: [] },
      });
    }

    const visionModel = await checkVisionModel();

    // Get full model list for informational purposes
    let models: string[] = [];
    try {
      const { Ollama } = await import('ollama');
      const ollama = new Ollama({ host: 'http://localhost:11434' });
      const list = await ollama.list();
      models = list.models.map((m) => m.name);
    } catch {
      // Ignore errors listing models
    }

    return NextResponse.json({
      data: { running: true, visionModel, models },
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
