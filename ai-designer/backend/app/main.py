from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from chat_service import chat_service

load_dotenv()

app = FastAPI(title="AI Designer Backend", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class ChatMessage(BaseModel):
    session_id: str
    message: str
    selected_objects: Optional[List[dict]] = []

class GenerateRequest(BaseModel):
    prompt: str
    type: str
    style: Optional[str] = None
    colors: Optional[str] = None
    format: Optional[str] = None

class EditRequest(BaseModel):
    image_url: str
    operation: str
    parameters: Optional[dict] = None

# Routes
@app.get("/")
async def root():
    return {"message": "AI Designer Backend running with OpenAI"}

@app.post("/chat")
async def chat_endpoint(chat_msg: ChatMessage):
    """Endpoint de chat inteligente con OpenAI"""
    print(f"📨 Mensaje recibido: {chat_msg.message}")
    print(f"📦 Session ID: {chat_msg.session_id}")
    print(f"🎯 Objetos seleccionados: {len(chat_msg.selected_objects)}")
    try:
        response = chat_service.process_message(
            session_id=chat_msg.session_id,
            user_message=chat_msg.message,
            selected_objects=chat_msg.selected_objects
        )
        print(f"✅ Respuesta generada: {response['message'][:100]}")
        return response
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        print(f"❌ Tipo de error: {type(e).__name__}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post("/generate")
async def generate_design(request: GenerateRequest):
    """Genera diseños (logos, posters, empaques)"""
    try:
        # Por ahora mock - en siguiente script conectaremos DALL-E real
        mock_urls = [
            f"https://picsum.photos/400/400?random={i}&sig={request.type}" 
            for i in range(3)
        ]
        
        return {
            "success": True,
            "designs": [
                {
                    "url": url,
                    "type": request.type,
                    "prompt": request.prompt,
                    "metadata": {
                        "style": request.style,
                        "colors": request.colors,
                        "format": request.format
                    }
                }
                for url in mock_urls
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/edit")
async def edit_image(request: EditRequest):
    """Edita imágenes"""
    try:
        return {
            "success": True,
            "edited_url": f"https://picsum.photos/400/400?random=edited&sig={request.operation}",
            "operation": request.operation
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
