'use client'
import { useState, useRef, useEffect } from 'react'
import axios from 'axios'

export default function ChatAgent({ onCanvasAdd, selectedObjects = [] }) {
  const [messages, setMessages] = useState([{
    type: 'bot',
    content: '¡Hola! Soy tu agente de diseño. Puedo crear logos, posters y empaques. ¿Qué necesitas hoy?',
    timestamp: new Date()
  }])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [context, setContext] = useState({
    lastLogo: null,
    selectedObjects: [],
    currentFlow: null // 'logo', 'poster', 'package', 'edit'
  })
  const messagesEndRef = useRef()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    setContext(prev => ({ ...prev, selectedObjects }))
  }, [selectedObjects])

  const quickReplies = {
    initial: ['Logo para cafetería', 'Poster promocional', 'Empaque producto'],
    logo_style: ['Minimalista', 'Vintage', 'Moderno', 'Orgánico'],
    logo_colors: ['Colores cálidos', 'Azul y blanco', 'Verde natural', 'Monocromático'],
    poster_format: ['A4 vertical', 'Instagram cuadrado', '16:9 horizontal', 'Story vertical'],
    poster_style: ['Vibrante', 'Elegante', 'Minimalista', 'Llamativo'],
    package_type: ['Bolsa café 250g', 'Caja rígida', 'Sobre flexible', 'Frasco vidrio']
  }

  const processMessage = async (userMessage) => {
    const newMessages = [...messages, {
      type: 'user',
      content: userMessage,
      timestamp: new Date()
    }]
    
    setMessages(newMessages)
    setIsLoading(true)

    try {
      // Aquí iría la lógica del agente inteligente
      const botResponse = await generateBotResponse(userMessage, context)
      
      setMessages(prev => [...prev, {
        type: 'bot',
        content: botResponse.message,
        timestamp: new Date(),
        quickReplies: botResponse.quickReplies,
        action: botResponse.action
      }])

      // Ejecutar acción si existe
      if (botResponse.action) {
        await executeAction(botResponse.action)
      }

    } catch (error) {
      setMessages(prev => [...prev, {
        type: 'bot',
        content: 'Lo siento, hubo un error. ¿Puedes intentar de nuevo?',
        timestamp: new Date()
      }])
    }

    setIsLoading(false)
  }

  const generateBotResponse = async (message, ctx) => {
    const lowerMsg = message.toLowerCase()
    
    // Lógica de flujo de logos
    if (lowerMsg.includes('logo')) {
      if (!ctx.currentFlow || ctx.currentFlow !== 'logo') {
        setContext(prev => ({ ...prev, currentFlow: 'logo', logoParams: {} }))
        return {
          message: '¡Perfecto! Voy a ayudarte a crear un logo. Para hacer el mejor diseño necesito saber:',
          quickReplies: quickReplies.logo_style,
          action: null
        }
      } else {
        // Continuar flujo de logo
        return {
          message: 'Excelente elección. ¿Qué colores prefieres?',
          quickReplies: quickReplies.logo_colors,
          action: null
        }
      }
    }

    // Lógica de flujo de posters
    if (lowerMsg.includes('poster')) {
      if (!ctx.lastLogo && ctx.selectedObjects.length === 0) {
        return {
          message: 'Para crear un poster necesito que primero selecciones un logo del canvas o creemos uno nuevo. ¿Qué prefieres?',
          quickReplies: ['Crear logo primero', 'Usar logo existente'],
          action: null
        }
      }
      return {
        message: 'Perfecto, voy a crear un poster. ¿Qué formato necesitas?',
        quickReplies: quickReplies.poster_format,
        action: null
      }
    }

    // Generar diseño
    if (lowerMsg.includes('generar') || lowerMsg.includes('crear')) {
      return {
        message: 'Generando tu diseño...',
        quickReplies: null,
        action: { type: 'generate', params: ctx }
      }
    }

    return {
      message: `Entiendo que quieres: "${message}". ¿Podrías ser más específico? Puedo ayudarte con logos, posters o empaques.`,
      quickReplies: quickReplies.initial,
      action: null
    }
  }

  const executeAction = async (action) => {
    if (action.type === 'generate') {
      // Simular generación de diseño
      setTimeout(() => {
        const mockDesigns = generateMockDesigns(action.params)
        mockDesigns.forEach(design => onCanvasAdd(design))
        
        setMessages(prev => [...prev, {
          type: 'bot',
          content: `He creado ${mockDesigns.length} variaciones y las agregué al canvas. ¿Te gustan o quieres que haga ajustes?`,
          timestamp: new Date()
        }])
      }, 2000)
    }
  }

  const generateMockDesigns = (params) => {
    const designs = []
    for (let i = 0; i < 3; i++) {
      designs.push({
        type: params.currentFlow || 'logo',
        content: {
          prompt: `Design ${i + 1}`,
          url: null // Aquí iría la URL real de la imagen generada
        },
        metadata: { ...params, variation: i + 1 }
      })
    }
    return designs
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
        <h2 className="text-white font-semibold">Agente de Diseño</h2>
        <p className="text-gray-400 text-sm">
          {context.selectedObjects.length > 0 
            ? `${context.selectedObjects.length} objetos seleccionados` 
            : 'Listo para crear diseños'
          }
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-sm rounded-lg px-3 py-2 ${
              msg.type === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-100'
            }`}>
              <p className="text-sm">{msg.content}</p>
              
              {/* Quick Replies */}
              {msg.quickReplies && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.quickReplies.map((reply, i) => (
                    <button
                      key={i}
                      onClick={() => handleQuickReply(reply)}
                      className="bg-gray-600 hover:bg-gray-500 text-white px-2 py-1 rounded text-xs"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
              
              <p className="text-xs opacity-70 mt-1">
                {msg.timestamp.toLocaleTimeString()}
              </p>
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
            placeholder="Ej: Crea un logo para mi cafetería..."
            className="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
          >
            Enviar
          </button>
        </div>
      </div>
    </div>
  )
}
