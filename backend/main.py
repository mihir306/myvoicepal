from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
from agent import create_vector_store, get_agent_executor
from langchain_core.messages import HumanMessage
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")
    
    file_location = f"temp_{file.filename}"
    try:
        with open(file_location, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        success = create_vector_store(file_location)
        if success:
            return {"message": "WOOHOO! 🎉 PDF uploaded and processed! I'm ready to rock! 🎸"}
        else:
             raise HTTPException(status_code=400, detail="Could not read PDF content.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(file_location):
            os.remove(file_location)

@app.post("/chat")
async def chat(request: ChatRequest):
    try:
        agent = get_agent_executor()
        response = agent.invoke({"messages": [HumanMessage(content=request.message)]})
        ai_message = response["messages"][-1]
        return {"response": ai_message.content}
    except Exception as e:
        print(f"Error in chat: {e}")
        return {"response": "Oh no! 🙈 Something went wrong while thinking. Please try again!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
