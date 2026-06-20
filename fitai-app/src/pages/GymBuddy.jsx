import { useState, useEffect } from 'react'

export default function GymBuddy() {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "Hey! I'm your AI gym buddy 💪 Ask me anything!"
    }
  ])

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  const send = async (msg) => {
    if (!msg.trim()) return

    const newMessages = [...messages, { role: 'user', text: msg }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const conversation = newMessages.map(m => ({
        role: m.role === 'ai' ? 'assistant' : 'user',
        content: m.text
      }))

      const response = await fetch(
        'https://router.huggingface.co/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'Qwen/Qwen2.5-7B-Instruct',
            messages: [
              {
                role: 'system',
                content:
                  "You are a smart AI gym coach with memory. " +
                  "If user is negative → motivate heavily. " +
                  "If positive → push harder. " +
                  "Keep replies under 50 words."
              },
              ...conversation
            ],
            max_tokens: 150
          })
        }
      )

      const data = await response.json()

      const reply =
        data.choices?.[0]?.message?.content ||
        "Stay strong! 💪"

      setMessages(prev => [
        ...prev,
        { role: 'ai', text: reply }
      ])
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: 'ai', text: "Error connecting AI" }
      ])
    }

    setLoading(false)
  }

  return (
    <div className="space-y-4">

      {/* CHAT BOX */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 h-80 overflow-y-auto">

        {messages.map((m, i) => (
          <div
            key={i}
            className={`mb-2 flex ${
              m.role === 'user'
                ? 'justify-end'
                : 'justify-start'
            }`}
          >
            <div
              className={`px-4 py-2 rounded-xl text-sm max-w-xs ${
                m.role === 'user'
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-800 text-gray-200'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-gray-400 text-sm">
            AI is thinking...
          </p>
        )}
      </div>

      {/* INPUT */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send(input)}
          placeholder="Ask your gym buddy..."
          className="flex-1 bg-gray-900 border border-gray-800 rounded-xl px-4 py-2 text-white"
        />

        <button
          onClick={() => send(input)}
          className="bg-violet-600 px-4 py-2 rounded-xl text-white"
        >
          Send
        </button>
      </div>

    </div>
  )
}