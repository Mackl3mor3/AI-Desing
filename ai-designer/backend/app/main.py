from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import httpx
import os
from dotenv import load_dotenv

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
class GenerateRequest(BaseModel):
    prompt: str
    type: str  # 'logo', 'poster', 'package'
    style: Optional[str] = None
    colors: Optional[str] = None
    format: Optional[str] = None

class EditRequest(BaseModel):
    image_url: str
    operation: str  # 'remove_bg', 'recolor', 'upscale'
    parameters: Optional[dict] = None

# Routes
@app.get("/")
async def root():
    return {"message": "AI Designer Backend running"}

@app.post("/generate")
async def generate_design(request: GenerateRequest):
    """Generate logos, posters, packages"""
    try:
        # Aquí iría la integración con OpenAI/Nano Banana
        # Por ahora retornamos URLs de prueba
        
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
    """Edit images (remove background, recolor, etc.)"""
    try:
        # Mock response - aquí iría la integración real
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
