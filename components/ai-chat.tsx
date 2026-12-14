'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sparkles } from 'lucide-react'

// Poke Coder: a local AI coder chatbot running on your own computer through
// Ollama. Fully free, keyless, no usage limits.
type ChatMessage = { role: 'user' | 'assistant'; content: string }

const GREETING =
  'Poke Coder is running locally on your computer through Ollama. Fully free, keyless, no limits. Ask it to write, explain or fix code.'

export const AiChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    requestAnimationFrame(() =>
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    )
  }

  const send = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: text }
    ]
    setMessages(nextMessages)
    setInput('')
    setIsLoading(true)
    scrollToBottom()

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages })
      })
      const data = await res.json()

      if (!res.ok || typeof data?.content !== 'string') {
        setMessages([
          ...nextMessages,
          {
            role: 'assistant',
            content:
              data?.error || 'Something went wrong talking to Ollama. Please try again.'
          }
        ])
      } else {
        setMessages([
          ...nextMessages,
          { role: 'assistant', content: data.content }
        ])
      }
    } catch {
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          content:
            'Could not reach /api/chat. Is the dev server running? Please try again.'
        }
      ])
    } finally {
      setIsLoading(false)
      scrollToBottom()
    }
  }

  return (
    <div className="flex flex-col h-[70vh] max-w-3xl mx-auto w-full space-y-4">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-primary" />
        <h1 className="text-2xl font-extrabold">Poke Coder</h1>
        <span className="text-sm opacity-50">local · Ollama · free · keyless</span>
      </div>

      <div className="flex-1 overflow-y-auto rounded-lg ring-1 ring-foreground/10 bg-secondary/40 p-4 space-y-3">
        <div className="flex justify-start">
          <div className="max-w-[85%] rounded-lg bg-secondary px-4 py-2 text-sm ring-1 ring-foreground/10">
            <p className="text-xs font-semibold mb-1 opacity-60">Poke Coder</p>
            <p className="whitespace-pre-wrap">{GREETING}</p>
          </div>
        </div>

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-4 py-2 text-sm ring-1 ring-foreground/10 ${
                message.role === 'user'
                  ? 'bg-primary/20'
                  : 'bg-secondary'
              }`}
            >
              {message.role === 'assistant' && (
                <p className="text-xs font-semibold mb-1 opacity-60">Poke Coder</p>
              )}
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-secondary px-4 py-2 text-sm ring-1 ring-foreground/10">
              Thinking locally...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          rows={2}
          placeholder="Ask Poke Coder to write, explain or fix code..."
          className="flex-1 resize-none rounded-lg ring-1 ring-foreground/10 bg-background/50 dark:bg-background/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
        <Button onClick={send} disabled={isLoading || !input.trim()}>
          {isLoading ? 'Thinking...' : 'Send'}
        </Button>
      </div>
    </div>
  )
}
