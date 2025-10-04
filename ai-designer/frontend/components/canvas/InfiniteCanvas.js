'use client'
import { useState, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import CanvasObject from './CanvasObject'

const InfiniteCanvas = forwardRef(({ onObjectsSelected }, ref) => {
  const [objects, setObjects] = useState([])
  const [selectedObjects, setSelectedObjects] = useState([])
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const canvasRef = useRef()

  const addObject = useCallback((obj) => {
    console.log('🎨 Adding object to canvas:', obj) // Debug log
    const newObject = {
      id: Math.random().toString(36).substr(2, 9),
      type: obj.type, // 'image', 'text', 'logo', 'poster', 'package'
      content: obj.content,
      position: obj.position || { x: Math.random() * 400, y: Math.random() * 400 },
      size: obj.size || { width: 200, height: 200 },
      metadata: obj.metadata || {}
    }
    setObjects(prev => {
      console.log('📦 Current objects:', prev.length, '→ Adding 1 more')
      return [...prev, newObject]
    })
    return newObject.id
  }, [])

  // ✨ ESTO ES LO CLAVE: Exponer addObject al componente padre
  useImperativeHandle(ref, () => ({
    addObject
  }), [addObject])

  const selectObject = (id) => {
    setSelectedObjects(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const sendToChat = () => {
    const selected = objects.filter(obj => selectedObjects.includes(obj.id))
    onObjectsSelected(selected)
    setSelectedObjects([])
  }

  const handleZoom = (delta) => {
    setZoom(prev => Math.max(0.1, Math.min(3, prev + delta)))
  }

  return (
    <div className="w-full h-full bg-gray-900 relative overflow-hidden" ref={canvasRef}>
      {/* Canvas Header */}
      <div className="absolute top-4 left-4 z-20 bg-gray-800/90 p-3 rounded-lg">
        <h1 className="text-white font-semibold">Canvas Infinito</h1>
        <p className="text-gray-400 text-xs">{objects.length} objetos</p>
      </div>

      {/* Canvas Controls */}
      <div className="absolute top-4 right-4 z-20 flex flex-col space-y-2">
        <button 
          onClick={() => handleZoom(0.1)}
          className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded"
        >
          +
        </button>
        <button 
          onClick={() => handleZoom(-0.1)}
          className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded"
        >
          -
        </button>
        <button 
          onClick={() => {setZoom(1); setPan({x:0,y:0})}}
          className="bg-gray-700 hover:bg-gray-600 text-white p-2 rounded text-xs"
        >
          Reset
        </button>
      </div>

      {/* Selection Actions */}
      {selectedObjects.length > 0 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-3">
            <span className="text-sm">{selectedObjects.length} seleccionados</span>
            <button 
              onClick={sendToChat}
              className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded text-sm"
            >
              Añadir al Chat
            </button>
            <button 
              onClick={() => setSelectedObjects([])}
              className="text-blue-200 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Canvas Objects */}
      <div 
        className="w-full h-full relative"
        style={{ 
          transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`,
          transformOrigin: 'center'
        }}
      >
        {objects.map(obj => (
          <CanvasObject
            key={obj.id}
            object={obj}
            isSelected={selectedObjects.includes(obj.id)}
            onSelect={() => selectObject(obj.id)}
            onUpdate={(updatedObj) => {
              setObjects(prev => prev.map(o => o.id === obj.id ? updatedObj : o))
            }}
          />
        ))}
        
        {objects.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <div className="w-32 h-32 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} 
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 002 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-sm">esto seria el canvas</p>
              <p className="text-xs"></p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})

InfiniteCanvas.displayName = 'InfiniteCanvas'

export default InfiniteCanvas