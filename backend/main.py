from fastapi import FastAPI, File, UploadFile, Request, Form
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
from dotenv import load_dotenv

import cloudinary
import cloudinary.uploader

import requests
import httpx
import json
import os
import re

# ============================================================
# LOAD ENV
# ============================================================

load_dotenv(dotenv_path=Path(__file__).parent / ".env")

# ============================================================
# FASTAPI
# ============================================================

app = FastAPI()

# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================
# ENV
# ============================================================

SERPAPI_KEY = os.getenv("SERPAPI_KEY")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# ============================================================
# CLOUDINARY
# ============================================================

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
)

# ============================================================
# ROOT
# ============================================================

@app.get("/")
async def root():

    return {
        "message": "Stella AI Backend Running ✨"
    }

## ============================================================
# SEARCH PRODUCTS
# ============================================================

def search_products(query):

    try:

        params = {
            "engine": "google_shopping",
            "q": query,
            "api_key": SERPAPI_KEY,
            "gl": "in",
            "hl": "en",
            "num": "6"
        }

        response = requests.get(
            "https://serpapi.com/search",
            params=params,
            timeout=20
        )

        data = response.json()

        shopping_results = data.get(
            "shopping_results",
            []
        )

        products = []

        for item in shopping_results[:6]:

            # ORIGINAL PRODUCT LINK
            product_link = (
                item.get("product_link")
                or item.get("link")
                or "#"
            )

            products.append({

                "title":
                    item.get(
                        "title",
                        ""
                    ),

                "price":
                    item.get(
                        "price",
                        "₹ Not Available"
                    ),

                "thumbnail":
                    item.get(
                        "thumbnail",
                        ""
                    ),

                "link":
                    product_link,
            })

        return products

    except Exception as e:

        print("SEARCH ERROR:", e)

        return []

# ============================================================
# CLEAN JSON
# ============================================================

def extract_json(text):

    try:

        match = re.search(r"\{.*\}", text, re.DOTALL)

        if match:
            return json.loads(match.group())

        return None

    except Exception as e:

        print("JSON ERROR:", e)
        return None

# ============================================================
# AI CHAT
# ============================================================

@app.post("/api/chat")
async def ai_chat(request: Request):

    try:

        body = await request.json()

        user_message = body.get("message", "")

        system_prompt = """
You are Stella ✨

You are:
- friendly
- stylish
- conversational
- smart AI fashion stylist

IMPORTANT RULES:

1. If user says:
hi
hello
hey
how are you

Reply normally like a human friend.

DO NOT RETURN JSON.

2. If user asks:
- outfit suggestion
- style me
- what should I wear
- suggest jeans
- shoes
- jewelry
- accessories
- fashion styling

THEN RETURN ONLY JSON.

FORMAT:

{
  "reply":"friendly stylist reply",
  "outfit":[
    {
      "type":"Bottom",
      "name":"Blue Wide Leg Jeans",
      "search_query":"blue wide leg jeans women"
    }
  ]
}

RULES:
- maximum 6 outfit items
- include shoes/accessories if matching
- stylish modern fashion
- no explanation outside JSON
"""

        async with httpx.AsyncClient(timeout=50.0) as client:

            response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",

                headers={
                    "Authorization":
                        f"Bearer {GROQ_API_KEY}",
                    "Content-Type":
                        "application/json",
                },

                json={

                    "model":
                        "llama-3.1-8b-instant",

                    "messages": [

                        {
                            "role": "system",
                            "content": system_prompt
                        },

                        {
                            "role": "user",
                            "content": user_message
                        }
                    ],

                    "temperature": 0.8,

                    "max_tokens": 1200
                }
            )

        result = response.json()

        if "choices" not in result:

            return {
                "reply":
                    "AI failed 😢",
                "outfit": []
            }

        content = result["choices"][0]["message"]["content"]

        parsed = extract_json(content)

        if not parsed:

            return {
                "reply": content,
                "outfit": []
            }

        outfit = parsed.get("outfit", [])

        for item in outfit:

            query = item.get(
                "search_query",
                ""
            )

            item["products"] = search_products(query)

        return {
            "reply":
                parsed.get(
                    "reply",
                    ""
                ),

            "outfit":
                outfit
        }

    except Exception as e:

        print("CHAT ERROR:", e)

        return {
            "reply":
                "Something went wrong 😢",
            "outfit": []
        }

# ============================================================
# IMAGE + TEXT STYLING
# ============================================================

@app.post("/scan")
async def scan_image(

    file: UploadFile = File(...),

    prompt: str = Form("")

):

    try:

        upload_result = cloudinary.uploader.upload(
            file.file
        )

        image_url = upload_result["secure_url"]

        params = {
            "engine": "google_lens",
            "url": image_url,
            "api_key": SERPAPI_KEY
        }

        response = requests.get(
            "https://serpapi.com/search",
            params=params,
            timeout=30
        )

        results = response.json()

        visual_matches = results.get(
            "visual_matches",
            []
        )

        detected_item = "fashion outfit"

        if visual_matches:

            detected_item = visual_matches[0].get(
                "title",
                "fashion outfit"
            )

        ai_prompt = f"""
User uploaded fashion image.

Detected fashion:
{detected_item}

User request:
{prompt}

Return ONLY JSON.

FORMAT:

{{
  "reply":"friendly fashion reply",
  "outfit":[
    {{
      "type":"Shoes",
      "name":"White Sneakers",
      "search_query":"white sneakers women"
    }}
  ]
}}
"""

        async with httpx.AsyncClient(timeout=50.0) as client:

            ai_response = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",

                headers={
                    "Authorization":
                        f"Bearer {GROQ_API_KEY}",
                    "Content-Type":
                        "application/json",
                },

                json={

                    "model":
                        "llama-3.1-8b-instant",

                    "messages": [

                        {
                            "role": "system",
                            "content":
                                "You are Stella AI stylist."
                        },

                        {
                            "role": "user",
                            "content": ai_prompt
                        }
                    ],

                    "temperature": 0.8,

                    "max_tokens": 1200
                }
            )

        ai_result = ai_response.json()

        if "choices" not in ai_result:

            return {
                "reply":
                    "AI image styling failed 😢",
                "outfit": []
            }

        content = ai_result["choices"][0]["message"]["content"]

        parsed = extract_json(content)

        if not parsed:

            return {
                "reply":
                    content,
                "outfit": []
            }

        outfit = parsed.get(
            "outfit",
            []
        )

        for item in outfit:

            query = item.get(
                "search_query",
                ""
            )

            item["products"] = search_products(
                query
            )

        return {

            "uploaded_image":
                image_url,

            "reply":
                parsed.get(
                    "reply",
                    ""
                ),

            "outfit":
                outfit
        }

    except Exception as e:

        print("SCAN ERROR:", e)

        return {
            "reply":
                "Image styling failed 😢",
            "outfit": []
        }

# ============================================================
# START SEARCHING FEATURE
# ============================================================

@app.post("/search-fashion")
async def search_fashion(
    file: UploadFile = File(...)
):

    try:

        upload_result = cloudinary.uploader.upload(
            file.file
        )

        image_url = upload_result["secure_url"]

        params = {
            "engine": "google_lens",
            "url": image_url,
            "api_key": SERPAPI_KEY
        }

        response = requests.get(
            "https://serpapi.com/search",
            params=params,
            timeout=30
        )

        results = response.json()

        visual_matches = results.get(
            "visual_matches",
            []
        )

        detected_item = "fashion clothing"

        if visual_matches:

            detected_item = visual_matches[0].get(
                "title",
                "fashion clothing"
            )

        print("DETECTED:", detected_item)

        products = search_products(
            detected_item
        )

        return {

            "uploaded_image":
                image_url,

            "detected_item":
                detected_item,

            "products":
                products
        }

    except Exception as e:

        print("SEARCH FASHION ERROR:", e)

        return {
            "uploaded_image": "",
            "detected_item": "",
            "products": []
        }