# Disable proxy environment variables
import os
os.environ['NO_PROXY'] = '*'
os.environ['HTTP_PROXY'] = ''
os.environ['HTTPS_PROXY'] = ''
os.environ['http_proxy'] = ''
os.environ['https_proxy'] = ''

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI
from dotenv import load_dotenv
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

load_dotenv()

app = FastAPI(title="AI Content Generator", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client with proxy fix
try:
    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    logger.info("OpenAI client initialized successfully")
except Exception as e:
    logger.error(f"OpenAI client init error: {e}")
    # If still failing, try without any proxy settings
    import openai
    openai.api_key = os.getenv("OPENAI_API_KEY")
    client = openai  # Fallback to module-level client

class GenerationRequest(BaseModel):
    prompt: str
    tone: str = "professional"
    length: int = 500
    content_type: str = "blog_post"

class GenerationResponse(BaseModel):
    content: str
    word_count: int
    success: bool

# Tone mapping
TONE_PROMPTS = {
    "professional": "Write in a formal, business-appropriate tone",
    "casual": "Use conversational language and contractions",
    "enthusiastic": "Inject excitement and energy into the writing",
    "authoritative": "Position as an expert with confident language",
    "friendly": "Use warm, approachable language"
}

# Content type templates
CONTENT_TEMPLATES = {
    "blog_post": "Write a comprehensive blog post about: {prompt}",
    "social_media": "Create engaging social media content about: {prompt}",
    "product_description": "Write a compelling product description for: {prompt}",
    "email": "Write a professional email about: {prompt}",
    "ad_copy": "Create persuasive ad copy for: {prompt}"
}

@app.post("/generate", response_model=GenerationResponse)
async def generate_content(request: GenerationRequest):
    try:
        logger.info(f"Generating content for: {request.prompt[:50]}...")
        
        # Build the prompt with tone and template
        base_prompt = CONTENT_TEMPLATES.get(
            request.content_type, 
            "Write about: {prompt}"
        ).format(prompt=request.prompt)
        
        tone_instruction = TONE_PROMPTS.get(request.tone, TONE_PROMPTS["professional"])
        
        system_message = f"You are a professional content writer. {tone_instruction}. The content should be approximately {request.length} words."
        
        # Updated OpenAI call for new SDK
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": base_prompt}
            ],
            max_tokens=request.length * 2,  # Rough estimate: 2 tokens per word
            temperature=0.7
        )
        
        content = response.choices[0].message.content
        word_count = len(content.split())
        
        logger.info(f"Successfully generated {word_count} words")
        
        return GenerationResponse(
            content=content,
            word_count=word_count,
            success=True
        )
        
    except Exception as e:
        logger.error(f"Generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI Service Error: {str(e)}")

@app.get("/")
async def root():
    return {"message": "AI Content Generator Service", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "AI Content Generator"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    