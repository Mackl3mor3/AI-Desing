'use client'
import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

const BACKEND_URL = 'http://localhost:8000'

export default function ChatAgent({ onCanvasAdd, selectedObjects = [] }) {
  const [messages, setMessages] = useState([{
    type: 'bot',
    content: '¡Hola! Soy tu agente de diseño impulsado por IA. Puedo crear logos, posters y empaques. ¿Qué necesitas hoy?',
    timestamp: Date.now()
  }])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId] = useState(() => Math.random().toString(36).substr(2, 9))
  const [context, setContext] = useState({
    selectedObjects: [],
    lastGeneratedType: null
  })
  const messagesEndRef = useRef()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    setContext(prev => ({ ...prev, selectedObjects }))
    
    if (selectedObjects.length > 0 && messages[messages.length - 1].type !== 'system') {
      setMessages(prev => [...prev, {
        type: 'system',
        content: `✓ ${selectedObjects.length} objeto(s) del canvas agregado(s) al contexto.`,
        timestamp: Date.now()
      }])
    }
  }, [selectedObjects])

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  const processMessage = async (userMessage) => {
    const newMessages = [...messages, {
      type: 'user',
      content: userMessage,
      timestamp: Date.now()
    }]
    
    setMessages(newMessages)
    setIsLoading(true)

    try {
      const response = await axios.post(`${BACKEND_URL}/chat`, {
        session_id: sessionId,
        message: userMessage,
        selected_objects: context.selectedObjects
      })

      const { message, should_generate, generation_prompt, quick_replies } = response.data
      
      console.log('📨 Backend response:', { message, should_generate, generation_prompt })
      
      setMessages(prev => [...prev, {
        type: 'bot',
        content: message,
        timestamp: Date.now(),
        quickReplies: quick_replies || []
      }])

      if (should_generate && generation_prompt) {
        await generateDesign(generation_prompt)
      }

    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'Lo siento, hubo un error. ¿Puedes intentar de nuevo?',
        timestamp: Date.now()
      }])
    }

    setIsLoading(false)
  }

  const generateDesign = async (prompt) => {
    try {
      const loadingMsgId = Date.now()
      setMessages(prev => [...prev, {
        type: 'generating',
        id: loadingMsgId,
        content: '⏳ Generando diseño...',
        timestamp: Date.now()
      }])

      let designType = 'logo'
      if (prompt.toLowerCase().includes('poster')) designType = 'poster'
      if (prompt.toLowerCase().includes('package') || prompt.toLowerCase().includes('empaque')) designType = 'package'

      console.log('🎨 Calling /generate with:', { prompt, type: designType })

      const response = await axios.post(`${BACKEND_URL}/generate`, {
        prompt: prompt,
        type: designType,
        style: null,
        colors: null,
        format: null
      })

      console.log('✅ Generation response:', response.data)

      if (response.data.success && response.data.designs) {
        const designs = response.data.designs
        
        designs.forEach((design, index) => {
          console.log(`🖼️ Adding design ${index + 1} to canvas:`, design)
          
          onCanvasAdd({
            type: design.type,
            content: design.url,
            position: { 
              x: 100 + (index * 50), 
              y: 100 + (index * 50) 
            },
            size: { width: 400, height: 400 },
            metadata: {
              prompt: design.prompt,
              revised_prompt: design.revised_prompt
            }
          })
        })

        setMessages(prev => prev.map(msg => 
          msg.id === loadingMsgId ? {
            type: 'bot',
            content: `✅ He creado ${designs.length} variaciones de ${designType}`,
            images: designs,
            timestamp: Date.now()
          } : msg
        ))

        setContext(prev => ({ ...prev, lastGeneratedType: designType }))
      }

    } catch (error) {
      console.error('❌ Error generando:', error)
      console.error('Error details:', error.response?.data)
      
      setMessages(prev => [...prev, {
        type: 'bot',
        content: `Hubo un error al generar el diseño: ${error.response?.data?.detail || error.message}`,
        timestamp: Date.now()
      }])
    }
  }

  const sendMessage = () => {
    if (input.trim() && !isLoading) {
      processMessage(input)
      setInput('')
    }
  }

  const handleQuickReply = (reply) => {
    processMessage(reply)
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="p-4 border-b border-gray-700/50 backdrop-blur-sm bg-gray-800/50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xl">🎨</span>
          </div>
          <div>
            <h2 className="text-white font-semibold">Agente de Diseño IA</h2>
            <p className="text-gray-400 text-xs">
              {context.selectedObjects.length > 0 
                ? `${context.selectedObjects.length} objeto(s) en contexto` 
                : 'Powered by GPT-4 + DALL-E 3'
              }
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${
              msg.type === 'user' ? 'justify-end' : 
              msg.type === 'system' ? 'justify-center' : 
              'justify-start'
            }`}
          >
            <div className={`rounded-2xl px-4 py-3 max-w-md shadow-lg ${
              msg.type === 'user' 
                ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white' :
              msg.type === 'system' 
                ? 'bg-gray-700/30 text-gray-300 text-xs italic backdrop-blur-sm' :
              msg.type === 'generating'
                ? 'bg-gray-700/50 text-gray-100 backdrop-blur-sm' :
              'bg-gray-700/80 text-gray-100 backdrop-blur-sm'
            }`}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              
              {msg.images && msg.images.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {msg.images.map((img, i) => (
                    <div key={i} className="relative group">
                      <img 
                        src={img.url} 
                        alt={`Diseño ${i + 1}`}
                        className="w-full h-32 object-cover rounded border border-gray-600 hover:border-blue-400 transition-all cursor-pointer"
                        onClick={() => {
                          onCanvasAdd({
                            type: img.type,
                            content: img.url,
                            position: { x: 150, y: 150 },
                            size: { width: 400, height: 400 },
                            metadata: { prompt: img.prompt }
                          })
                        }}
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <span className="text-white text-xs">Click para agregar</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {msg.quickReplies && msg.quickReplies.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.quickReplies.map((reply, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickReply(reply)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-xs transition-colors"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
              
              {msg.type !== 'system' && msg.type !== 'generating' && (
                <p className="text-xs opacity-70 mt-1" suppressHydrationWarning>
                  {formatTime(msg.timestamp)}
                </p>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-700/80 backdrop-blur-sm text-gray-100 rounded-2xl px-4 py-3">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span className="text-sm">Pensando...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700/50 backdrop-blur-sm bg-gray-800/50">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ej: Crea un logo minimalista para mi cafetería..."
            className="flex-1 bg-gray-700/50 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 backdrop-blur-sm"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-6 py-3 rounded-xl text-sm font-medium transition-all hover:scale-105 disabled:hover:scale-100 shadow-lg"
          >
            Enviar
          </button>
        </div>
        
        {context.selectedObjects.length > 0 && (
          <div className="mt-2 text-xs text-gray-400">
            💡 Los objetos seleccionados están en el contexto
          </div>
        )}
      </div>
    </div>
  )
}