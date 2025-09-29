'use client'
import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

const BACKEND_URL = 'http://localhost:8000'

export default function ChatAgent({ onCanvasAdd, selectedObjects = [] }) {
  const [messages, setMessages] = useState([{
    type: 'bot',
    content: '¡Hola! Soy tu agente de diseño impulsado por IA. Puedo crear logos, posters y empaques. ¿Qué necesitas hoy?',
    timestamp: new Date()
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
    
    // Notificar al usuario cuando selecciona objetos
    if (selectedObjects.length > 0 && messages[messages.length - 1].type !== 'system') {
      setMessages(prev => [...prev, {
        type: 'system',
        content: `✓ ${selectedObjects.length} objeto(s) del canvas agregado(s) al contexto. Puedo usarlos como referencia.`,
        timestamp: new Date()
      }])
    }
  }, [selectedObjects])

  const processMessage = async (userMessage) => {
    const newMessages = [...messages, {
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    }]
    
    setMessages(newMessages)
    setIsLoading(true)

    try {
      // Llamar al backend con OpenAI
      const response = await axios.post(`${BACKEND_URL}/chat`, {
        session_id: sessionId,
        message: userMessage,
        selected_objects: context.selectedObjects
      })

      const { message, should_generate, generation_prompt, quick_replies } = response.data
      
      // Agregar respuesta del bot
      setMessages(prev => [...prev, {
        type: 'bot',
        content: message,
        timestamp: new Date(),
        quickReplies: quick_replies || []
      }])

      // Si debe generar, llamar al endpoint de generación
      if (should_generate && generation_prompt) {
        await generateDesign(generation_prompt)
      }

    } catch (error) {
      console.error('Error:', error)
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'Lo siento, hubo un error al procesar tu mensaje. ¿Puedes intentar de nuevo?',
        timestamp: new Date()
      }])
    }

    setIsLoading(false)
  }

  const generateDesign = async (prompt) => {
    try {
      setMessages(prev => [...prev, {
        type: 'system',
        content: '⏳ Generando diseño...',
        timestamp: new Date()
      }])

      // Determinar tipo de diseño basado en el prompt
      let designType = 'logo'
      if (prompt.toLowerCase().includes('poster')) designType = 'poster'
      if (prompt.toLowerCase().includes('package') || prompt.toLowerCase().includes('empaque')) designType = 'package'

      const response = await axios.post(`${BACKEND_URL}/generate`, {
        prompt: prompt,
        type: designType,
        style: null,
        colors: null,
        format: null
      })

      if (response.data.success) {
        // Agregar diseños al canvas
        response.data.designs.forEach(design => {
          onCanvasAdd({
            type: design.type,
            content: {
              url: design.url,
              prompt: design.prompt,
              alt: `${design.type} generado`
            },
            metadata: design.metadata
          })
        })

        setContext(prev => ({ ...prev, lastGeneratedType: designType }))

        setMessages(prev => [...prev, {
          type: 'bot',
          content: `✅ He creado ${response.data.designs.length} variaciones de ${designType} y las agregué al canvas. ¿Te gustan o quieres que haga ajustes?`,
          timestamp: new Date()
        }])
      }

    } catch (error) {
      console.error('Error generando:', error)
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'Hubo un error al generar el diseño. Por favor intenta de nuevo.',
        timestamp: new Date()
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
    <div className="h-full flex flex-col bg-gray-800">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-white font-semibold">Agente de Diseño IA</h2>
        <p className="text-gray-400 text-sm">
          {context.selectedObjects.length > 0 
            ? `${context.selectedObjects.length} objeto(s) en contexto` 
            : 'Powered by OpenAI GPT-4'
          }
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex ${
              msg.type === 'user' ? 'justify-end' : 
              msg.type === 'system' ? 'justify-center' : 
              'justify-start'
            }`}
          >
            <div className={`rounded-lg px-3 py-2 ${
              msg.type === 'user' ? 'bg-blue-600 text-white max-w-sm' :
              msg.type === 'system' ? 'bg-gray-600/50 text-gray-300 text-xs italic max-w-md' :
              'bg-gray-700 text-gray-100 max-w-sm'
            }`}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              
              {/* Quick Replies */}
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
              
              {msg.type !== 'system' && (
                <p className="text-xs opacity-70 mt-1">
                  {msg.timestamp.toLocaleTimeString()}
                </p>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-700 text-gray-100 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span className="text-sm">Pensando...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Ej: Crea un logo minimalista para mi cafetería..."
            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
          >
            Enviar
          </button>
        </div>
        
        {context.selectedObjects.length > 0 && (
          <div className="mt-2 text-xs text-gray-400">
            💡 Tip: Los objetos seleccionados están en el contexto de la conversación
          </div>
        )}
      </div>
    </div>
  )
}
