from openai import OpenAI
import os
from typing import List, Dict
import base64
import requests
from io import BytesIO
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class ImageService:
    def __init__(self):
        self.generated_images = []
    
    def generate_logo(self, prompt: str, variations: int = 3) -> List[Dict]:
        """Generate logo variations using DALL-E 3"""
        print(f"🎨 Generating {variations} logo variations...")
        print(f"📝 Prompt: {prompt}")
        
        results = []
        
        # DALL-E 3 only generates 1 image at a time
        for i in range(variations):
            try:
                print(f"⏳ Generating variation {i+1}/{variations}...")
                
                response = client.images.generate(
                    model="dall-e-3",
                    prompt=prompt,
                    size="1024x1024",
                    quality="standard",
                    n=1
                )
                
                image_url = response.data[0].url
                revised_prompt = response.data[0].revised_prompt
                
                results.append({
                    "url": image_url,
                    "revised_prompt": revised_prompt,
                    "variation": i + 1
                })
                
                print(f"✅ Variation {i+1} generated successfully")
                
            except Exception as e:
                print(f"❌ Error generating variation {i+1}: {str(e)}")
                # Continue with next variation even if one fails
                continue
        
        print(f"🎉 Generated {len(results)} images successfully")
        return results
    
    def generate_poster(self, prompt: str, logo_reference: str = None) -> List[Dict]:
        """Generate poster with logo reference"""
        print(f"🎨 Generating poster...")
        
        # If logo reference provided, include it in prompt
        if logo_reference:
            enhanced_prompt = f"{prompt}. Include this logo concept: {logo_reference}"
        else:
            enhanced_prompt = prompt
        
        try:
            response = client.images.generate(
                model="dall-e-3",
                prompt=enhanced_prompt,
                size="1024x1792",  # Vertical poster format
                quality="standard",
                n=1
            )
            
            return [{
                "url": response.data[0].url,
                "revised_prompt": response.data[0].revised_prompt,
                "variation": 1
            }]
            
        except Exception as e:
            print(f"❌ Error generating poster: {str(e)}")
            return []
    
    def generate_package(self, prompt: str, logo_reference: str = None) -> List[Dict]:
        """Generate package design with logo"""
        print(f"🎨 Generating package design...")
        
        if logo_reference:
            enhanced_prompt = f"{prompt}. Include this logo: {logo_reference}"
        else:
            enhanced_prompt = prompt
        
        try:
            response = client.images.generate(
                model="dall-e-3",
                prompt=enhanced_prompt,
                size="1024x1024",
                quality="standard",
                n=1
            )
            
            return [{
                "url": response.data[0].url,
                "revised_prompt": response.data[0].revised_prompt,
                "variation": 1
            }]
            
        except Exception as e:
            print(f"❌ Error generating package: {str(e)}")
            return []

# Global instance
image_service = ImageService()
