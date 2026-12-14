// Poke Coder: the fork's local AI coder chatbot. It talks to Ollama running
// on your own computer, so it is fully free, keyless and works offline.
export const OLLAMA_HOST = (
  process.env.OLLAMA_HOST || 'http://localhost:11434'
).replace(/\/+$/, '')

// Coding-tuned default. Change with OLLAMA_MODEL in .env to any model you
// have pulled ("ollama pull <model>").
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5-coder'

export const SYSTEM_PROMPT = [
  'You are Poke Coder, a local AI coding assistant built for Roblox Tableboard Studios.',
  "You run entirely on the user's own computer through Ollama: fully free, keyless, no usage limits.",
  'You help with programming: write, explain, debug and refactor code, Roblox Luau included.',
  'Give working code in fenced blocks and keep answers focused.',
  'Never suggest that the user needs an API key, a subscription or a paid plan.'
].join(' ')
