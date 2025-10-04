from openai import OpenAI
import os
from typing import List, Dict, Optional
from dotenv import load_dotenv

# Cargar variables de entorno PRIMERO
load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """Eres un asistente experto en diseño gráfico. Tu trabajo es ayudar a usuarios a crear logos, posters y empaques.

REGLAS IMPORTANTES:
1. Si el usuario pide un logo, pregunta: tipo de negocio, estilo (minimalista/vintage/moderno), colores preferidos
2. Si el usuario pide un poster o empaque, verifica que haya un logo disponible primero
3. Recolecta toda la información necesaria ANTES de confirmar que vas a generar
4. Cuando tengas toda la info, responde con el formato: GENERATE:{prompt detallado}
5. Sé conciso pero amigable
6. Si el usuario te envía objetos del canvas, incorpóralos en el contexto

FORMATO DE RESPUESTA:
- Para preguntar: texto normal con sugerencias
- Para generar: GENERATE:prompt completo para DALL-E
- Para confirmar info: "Perfecto, voy a crear..."

Ejemplo:
Usuario: "haz un logo para cafetería"
Tú: "¿Qué estilo prefieres? Te sugiero: Minimalista, Vintage, Moderno u Orgánico"

Usuario: "minimalista"
Tú: "¿Qué colores te gustaría usar? Puedo sugerir: tonos cálidos (café/naranja), azul y blanco, o monocromático"

Usuario: "tonos cálidos"
Tú: "GENERATE:Create a minimalist coffee shop logo with warm colors (brown, orange), simple geometric shapes, modern sans-serif typography, clean lines, coffee bean icon, professional, memorable"
"""

class ChatService:
    def __init__(self):
        self.conversation_history: Dict[str, List[Dict]] = {}
    
    def process_message(
        self, 
        session_id: str, 
        user_message: str, 
        selected_objects: Optional[List[Dict]] = None
    ) -> Dict:
        """Procesa mensaje del usuario usando GPT-4"""
        
        # Inicializar historial si no existe
        if session_id not in self.conversation_history:
            self.conversation_history[session_id] = []
        
        # Agregar contexto de objetos seleccionados si existen
        context_message = user_message
        if selected_objects and len(selected_objects) > 0:
            objects_info = ", ".join([
                f"{obj.get('type', 'objeto')} ({obj.get('metadata', {}).get('prompt', 'sin descripción')[:50]})"
                for obj in selected_objects
            ])
            context_message = f"{user_message}\n\n[Contexto: El usuario tiene seleccionados estos objetos del canvas: {objects_info}]"
        
        # Agregar mensaje del usuario al historial
        self.conversation_history[session_id].append({
            "role": "user",
            "content": context_message
        })
        
        # Llamar a OpenAI
        try:
            response = client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT}
                ] + self.conversation_history[session_id],
                temperature=0.7,
                max_tokens=500
            )
            
            assistant_message = response.choices[0].message.content
            
            # Agregar respuesta al historial
            self.conversation_history[session_id].append({
                "role": "assistant",
                "content": assistant_message
            })
            
            # Detectar si debe generar (buscar GENERATE: en cualquier parte del mensaje)
            should_generate = "GENERATE:" in assistant_message
            generation_prompt = None
            display_message = assistant_message
            
            if should_generate:
                # Extraer todo después de GENERATE:
                generation_prompt = assistant_message.split("GENERATE:", 1)[1].strip()
                display_message = "Perfecto, tengo toda la información. Generando tu diseño..."
                print(f"🎯 Detected GENERATE command")
                print(f"📝 Prompt: {generation_prompt[:100]}...")
            
            # Extraer sugerencias de quick-replies si existen
            quick_replies = self._extract_quick_replies(assistant_message)
            
            return {
                "message": display_message,
                "should_generate": should_generate,
                "generation_prompt": generation_prompt,
                "quick_replies": quick_replies
            }
            
        except Exception as e:
            return {
                "message": f"Error al procesar: {str(e)}",
                "should_generate": False,
                "generation_prompt": None,
                "quick_replies": []
            }
    
    def _extract_quick_replies(self, message: str) -> List[str]:
        """Extrae sugerencias de quick-replies del mensaje"""
        quick_replies = []
        
        # Buscar patrones comunes de sugerencias
        if "minimalista" in message.lower() and "vintage" in message.lower():
            quick_replies = ["Minimalista", "Vintage", "Moderno", "Orgánico"]
        elif "cálido" in message.lower() and "azul" in message.lower():
            quick_replies = ["Tonos cálidos", "Azul y blanco", "Verde natural", "Monocromático"]
        elif "a4" in message.lower() or "formato" in message.lower():
            quick_replies = ["A4 vertical", "Instagram cuadrado", "16:9 horizontal"]
        
        return quick_replies
    
    def clear_session(self, session_id: str):
        """Limpia el historial de una sesión"""
        if session_id in self.conversation_history:
            del self.conversation_history[session_id]

# Instancia global
chat_service = ChatService()