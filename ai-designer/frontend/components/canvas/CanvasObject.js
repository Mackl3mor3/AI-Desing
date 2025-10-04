'use client'
import { useState, useRef } from 'react'

export default function CanvasObject({ object, isSelected, onSelect, onUpdate }) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [imageError, setImageError] = useState(false)
  const objectRef = useRef(null)

  const handleMouseDown = (e) => {
    if (e.button !== 0) return
    setIsDragging(true)
    setDragStart({
      x: e.clientX - object.position.x,
      y: e.clientY - object.position.y
    })
    e.preventDefault()
  }

  const handleMouseMove = (e) => {
    if (!isDragging) return
    onUpdate({
      ...object,
      position: {
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      }
    })
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  const imageUrl = typeof object.content === 'string' ? object.content : object.content?.url

  return (
    <div
      ref={objectRef}
      className={`absolute cursor-move transition-all ${
        isSelected ? 'ring-4 ring-blue-400 shadow-2xl z-50' : 'z-10'
      } ${isDragging ? 'opacity-80 scale-105' : ''}`}
      style={{
        left: object.position.x,
        top: object.position.y,
        width: object.size.width,
        height: object.size.height
      }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={() => !isDragging && onSelect()}
    >
      <div className="w-full h-full bg-gray-800 border-2 border-gray-600 rounded-xl overflow-hidden relative shadow-xl hover:shadow-2xl transition-shadow">
        {imageUrl && !imageError ? (
          <>
            <img 
              src={imageUrl}
              alt={object.metadata?.prompt?.slice(0, 50) || 'Diseño generado'}
              className="w-full h-full object-contain bg-white"
              onError={() => setImageError(true)}
              draggable={false}
            />
            <div className="absolute top-3 left-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-lg backdrop-blur-sm">
              {object.type}
            </div>
            <div className="absolute bottom-3 right-3 bg-black/70 text-white px-3 py-1.5 rounded-lg text-xs backdrop-blur-sm">
              {object.size.width} × {object.size.height}
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <div className="text-center p-4">
              <div className="text-5xl mb-3">🎨</div>
              <div className="text-sm font-semibold mb-2">{object.type}</div>
              {imageError && <div className="text-xs text-red-400">Error cargando imagen</div>}
            </div>
          </div>
        )}
      </div>
      
      {isSelected && (
        <div className="absolute -top-4 -right-4 bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center text-lg font-bold shadow-lg animate-pulse">
          ✓
        </div>
      )}
    </div>
  )
}
