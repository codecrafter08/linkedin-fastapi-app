import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth.linkedin import router as linkedin_router

load_dotenv(override=True)

app = FastAPI()

frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5174").rstrip("/")
ngrok_url = os.getenv("NGROK_FRONTEND_URL", "https://e493-180-151-247-202.ngrok-free.app").rstrip("/")
frontend_urls_env = os.getenv("FRONTEND_URLS")
if frontend_urls_env:
    allow_list = [u.strip().rstrip("/") for u in frontend_urls_env.split(",") if u.strip()]
else:
    allow_list = list({frontend_url, ngrok_url, "http://localhost:5173", "http://localhost:5174", "http://localhost:3000"})

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(linkedin_router)


@app.get("/")
def home():
    return {"message": "FastAPI LinkedIn backend running"}
