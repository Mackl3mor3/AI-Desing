'use client'
import { useState } from 'react'
import Draggable from 'react-draggable'

export default function CanvasObject({ object, isSelected, onSelect, onUpdate }) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrag = (e, data) => {
    onUpdate({
      ...object,
      position: { x: data.x, y: data.y }
    })
  }

  const renderContent = () => {
    switch (object.type) {
      case 'image':
      case 'logo':
      case 'poster':
      case 'package':
        return (
          <div className="w-full h-full bg-gray-800 border-2 border-gray-600 rounded-lg overflow-hidden">
            {object.content.url ? (
              <img 
                src={object.content.url} 
                alt={object.content.alt || 'Generated design'}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <div className="text-2xl mb-2">🎨</div>
                  <div className="text-xs">{object.type}</div>
                  <div className="text-xs text-gray-500">{object.content.prompt?.slice(0, 30)}...</div>
                </div>
              </div>
            )}
            {/* Type Badge */}
            <div className="absolute top-2 left-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
              {object.type}
            </div>
          </div>
        )
      case 'text':
        return (
          <div className="w-full h-full bg-gray-700 border-2 border-gray-600 rounded-lg p-4 flex items-center">
            <p className="text-white text-sm">{object.content.text}</p>
          </div>
        )
      default:
        return <div className="w-full h-full bg-gray-600 rounded-lg"></div>
    }
  }

  return (
    <Draggable
      position={object.position}
      onDrag={handleDrag}
      onStart={() => setIsDragging(true)}
      onStop={() => setIsDragging(false)}
    >
      <div
        className={`absolute cursor-move ${
          isSelected ? 'ring-2 ring-blue-400' : ''
        } ${isDragging ? 'opacity-80' : ''}`}
        style={{ 
          width: object.size.width, 
          height: object.size.height 
        }}
        onClick={() => !isDragging && onSelect()}
      >
        {renderContent()}
        
        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">
            ✓
          </div>
        )}
      </div>
    </Draggable>
  )
}
