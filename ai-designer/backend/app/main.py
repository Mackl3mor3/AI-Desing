from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from dotenv import load_dotenv
from chat_service import chat_service
from image_service import image_service

load_dotenv()

app = FastAPI(title="AI Designer Backend", version="1.0.0")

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
    logo_reference: Optional[str] = None

class EditRequest(BaseModel):
    image_url: str
    operation: str
    parameters: Optional[dict] = None

# Routes
@app.get("/")
async def root():
    return {"message": "AI Designer Backend with DALL-E 3"}

@app.post("/chat")
async def chat_endpoint(chat_msg: ChatMessage):
    """Endpoint de chat inteligente con OpenAI"""
    print(f"📨 Mensaje recibido: {chat_msg.message}")
    print(f"📦 Session ID: {chat_msg.session_id}")
    try:
        response = chat_service.process_message(
            session_id=chat_msg.session_id,
            user_message=chat_msg.message,
            selected_objects=chat_msg.selected_objects
        )
        print(f"✅ Respuesta generada")
        return response
    except Exception as e:
        print(f"❌ ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate")
async def generate_design(request: GenerateRequest):
    """Generate designs using DALL-E 3"""
    print(f"🎨 Generate request: type={request.type}")
    
    try:
        results = []
        
        if request.type == 'logo':
            # Generate 3 logo variations
            variations = image_service.generate_logo(request.prompt, variations=3)
            for var in variations:
                results.append({
                    "url": var["url"],
                    "type": "logo",
                    "prompt": request.prompt,
                    "revised_prompt": var["revised_prompt"],
                    "metadata": {
                        "style": request.style,
                        "colors": request.colors,
                        "variation": var["variation"]
                    }
                })
        
        elif request.type == 'poster':
            # Generate poster
            posters = image_service.generate_poster(
                request.prompt, 
                logo_reference=request.logo_reference
            )
            for poster in posters:
                results.append({
                    "url": poster["url"],
                    "type": "poster",
                    "prompt": request.prompt,
                    "revised_prompt": poster["revised_prompt"],
                    "metadata": {
                        "format": request.format,
                        "logo_reference": request.logo_reference
                    }
                })
        
        elif request.type == 'package':
            # Generate package
            packages = image_service.generate_package(
                request.prompt,
                logo_reference=request.logo_reference
            )
            for pkg in packages:
                results.append({
                    "url": pkg["url"],
                    "type": "package",
                    "prompt": request.prompt,
                    "revised_prompt": pkg["revised_prompt"],
                    "metadata": {
                        "logo_reference": request.logo_reference
                    }
                })
        
        if not results:
            raise HTTPException(status_code=500, detail="No images generated")
        
        return {
            "success": True,
            "designs": results
        }
        
    except Exception as e:
        print(f"❌ Generation error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/edit")
async def edit_image(request: EditRequest):
    """Edit images (future implementation)"""
    return {
        "success": False,
        "message": "Image editing not yet implemented"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
