import os
import json
from firebase_functions import https_fn
from firebase_functions.options import set_global_options
from firebase_admin import initialize_app
from google import genai
from google.genai import types

initialize_app()

set_global_options(max_instances=10)

@https_fn.on_request(secrets=["GEMINI_API_KEY"])
def chatWithGemini(req: https_fn.Request) -> https_fn.Response:
    # Handle CORS Preflight
    if req.method == "OPTIONS":
        headers = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
            "Access-Control-Max-Age": "3600",
        }
        return https_fn.Response("", status=204, headers=headers)

    # Set CORS headers for the response
    res_headers = {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json"
    }

    if req.method != "POST":
        return https_fn.Response(
            json.dumps({"error": "Only POST requests are allowed"}),
            status=405,
            headers=res_headers
        )

    try:
        req_data = req.get_json(silent=True)
        if not req_data:
            return https_fn.Response(
                json.dumps({"error": "Invalid JSON body"}),
                status=400,
                headers=res_headers
            )

        history = req_data.get("history", [])
        new_message = req_data.get("newMessage", "")

        if not new_message:
            return https_fn.Response(
                json.dumps({"error": "newMessage is required"}),
                status=400,
                headers=res_headers
            )

        api_key = os.environ.get("GEMINI_API_KEY")
        if not api_key:
            return https_fn.Response(
                json.dumps({"error": "GEMINI_API_KEY secret is not configured"}),
                status=500,
                headers=res_headers
            )

        # Initialize the new google-genai Client
        client = genai.Client(api_key=api_key)

        # Format history and new message into the Gemini contents payload
        contents = []
        for msg in history:
            role = msg.get("role")
            if role == "assistant":
                role = "model"
            elif role == "system":
                continue

            text = msg.get("text") or msg.get("content")
            if not text and "parts" in msg:
                parts = msg["parts"]
                if isinstance(parts, list) and len(parts) > 0:
                    if isinstance(parts[0], dict):
                        text = parts[0].get("text")
                    else:
                        text = str(parts[0])

            if text and role in ["user", "model"]:
                contents.append(
                    types.Content(
                        role=role,
                        parts=[types.Part.from_text(text=text)]
                    )
                )

        # Append new message
        contents.append(
            types.Content(
                role="user",
                parts=[types.Part.from_text(text=new_message)]
            )
        )

        system_instruction = "You are Lilyan, a friendly, supportive, and advanced AI coding and study tutor for the study-ai platform."

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_instruction
            )
        )

        ai_response_text = response.text or ""
        return https_fn.Response(
            json.dumps({"response": ai_response_text}),
            status=200,
            headers=res_headers
        )

    except Exception as e:
        return https_fn.Response(
            json.dumps({"error": str(e)}),
            status=500,
            headers=res_headers
        )