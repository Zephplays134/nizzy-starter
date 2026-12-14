import { NextResponse } from 'next/server'
import { OLLAMA_HOST, OLLAMA_MODEL, SYSTEM_PROMPT } from '@/lib/ollama'

// Poke Coder's backend: a thin pass-through to the local Ollama server.
// No API key, no cloud, no usage limits: everything runs on localhost,
// and the full conversation history is sent every time (no message cap).
type ChatMessage = { role: 'user' | 'assistant'; content: string }

export async function POST(req: Request) {
  let body: { messages?: ChatMessage[] }

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const history = (body.messages || [])
    .filter(
      (m) =>
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )

  if (!history.length || history[history.length - 1].role !== 'user') {
    return NextResponse.json({ error: 'Send a message first' }, { status: 400 })
  }

  const messages = [{ role: 'system', content: SYSTEM_PROMPT }, ...history]

  try {
    const res = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, messages, stream: false })
    })

    if (!res.ok) {
      return NextResponse.json(
        {
          error: `Ollama answered ${res.status}. If the model is missing, run: ollama pull ${OLLAMA_MODEL}`
        },
        { status: 502 }
      )
    }

    const data = await res.json()
    const content: unknown = data?.message?.content

    if (typeof content !== 'string' || !content.trim()) {
      return NextResponse.json(
        { error: 'Ollama returned an empty answer' },
        { status: 502 }
      )
    }

    return NextResponse.json({ content })
  } catch {
    return NextResponse.json(
      {
        error: `Poke Coder could not reach Ollama at ${OLLAMA_HOST}. Start it with "ollama serve" and pull the model with "ollama pull ${OLLAMA_MODEL}", then try again.`
      },
      { status: 503 }
    )
  }
}
