'use client'
import { useState, useRef } from 'react'
import InfiniteCanvas from '../components/canvas/InfiniteCanvas'
import ChatAgent from '../components/chat/ChatAgent'

export default function Home() {
  const [selectedObjects, setSelectedObjects] = useState([])
  const canvasRef = useRef()

  const handleObjectsSelected = (objects) => {
    setSelectedObjects(objects)
  }

  const handleCanvasAdd = (object) => {
    if (canvasRef.current?.addObject) {
      canvasRef.current.addObject(object)
    }
  }

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Canvas Central */}
      <div className="flex-1 relative">
        <InfiniteCanvas 
          ref={canvasRef}
          onObjectsSelected={handleObjectsSelected}
          onCanvasAdd={handleCanvasAdd}
        />
      </div>
      
      {/* Chat Lateral - Agregar esta sección */}
      <div className="w-96 border-l border-gray-700">
        <ChatAgent 
          selectedObjects={selectedObjects}
          onCanvasAdd={handleCanvasAdd}
        />
      </div>
    </div>
  )
}