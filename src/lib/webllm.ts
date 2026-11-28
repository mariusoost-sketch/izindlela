const MODEL = 'SmolLM2-360M-Instruct-q4f16_1-MLC'

type Engine = {
  chat: {
    completions: {
      create: (body: {
        messages: { role: 'user'; content: string }[]
        temperature?: number
        max_tokens?: number
      }) => Promise<{ choices?: { message?: { content?: string } }[] }>
    }
  }
}

let enginePromise: Promise<Engine> | null = null

export async function runBrowserModel(
  prompt: string,
  onProgress: (text: string) => void,
): Promise<{ ok: true; text: string; provider: string } | { ok: false; error: string }> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) {
    return {
      ok: false,
      error: 'This browser has no WebGPU, so a local model cannot start. The example evidence stays in place. No key was required.',
    }
  }
  try {
    onProgress('Loading the open model. The weights download only because you asked, and only the first time.')
    if (!enginePromise) {
      enginePromise = import('@mlc-ai/web-llm').then(({ CreateMLCEngine }) =>
        CreateMLCEngine(MODEL, {
          initProgressCallback: (report) => onProgress(report.text),
        }),
      ) as Promise<Engine>
    }
    const engine = await enginePromise
    const reply = await engine.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 500,
    })
    const text = reply.choices?.[0]?.message?.content?.trim() ?? ''
    if (!text) return { ok: false, error: 'The local model returned an empty reply. The example evidence stays in place.' }
    return { ok: true, text, provider: `In this browser · ${MODEL}` }
  } catch (error) {
    enginePromise = null
    const raw = error instanceof Error ? error.message : ''
    const noGpu = /webgpu|compatible gpu|no gpu/i.test(raw)
    return {
      ok: false,
      error: noGpu
        ? 'This browser cannot start a local model, because no compatible GPU is available. The example evidence stays in place. No key was used.'
        : 'The local model did not start. The example evidence stays in place. No key was used.',
    }
  }
}
