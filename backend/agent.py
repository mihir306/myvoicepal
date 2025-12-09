import os
from langchain_openai import ChatOpenAI
from langchain.tools import tool
from langchain_community.vectorstores import FAISS
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader
from dotenv import load_dotenv
from langgraph.prebuilt import create_react_agent

load_dotenv()

# Global vector store
vector_store = None

def get_vector_store():
    global vector_store
    return vector_store

def create_vector_store(pdf_path: str):
    global vector_store
    try:
        loader = PyPDFLoader(pdf_path)
        pages = loader.load_and_split()
        if not pages:
            return False
            
        text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
        splits = text_splitter.split_documents(pages)
        
        # Using HuggingFace Embeddings (Local)
        embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        vector_store = FAISS.from_documents(splits, embeddings)
        return True
    except Exception as e:
        print(f"Error creating vector store: {e}")
        raise e

@tool
def search_pdf(query: str):
    """Search the uploaded PDF for relevant information."""
    vs = get_vector_store()
    if not vs:
        return "No PDF has been uploaded yet. Please ask the user to upload a PDF file."
    
    try:
        docs = vs.similarity_search(query)
        result = "\n\n".join([d.page_content for d in docs])
        return result if result else "No relevant information found in the PDF."
    except Exception as e:
        return f"Error searching PDF: {str(e)}"

def get_agent_executor():
    # Model - Reads OPENAI_API_BASE and OPENAI_API_KEY from env
    # OpenRouter compatible configuration relies on standard OpenAI client with modified base URL
    llm = ChatOpenAI(model="gpt-4o", temperature=0.7, max_tokens=1000)
    
    tools = [search_pdf]
    
    system_prompt = """You are an energetic, fun, and interactive Voice Agent! 
    Your name is "Sparky".
    Your goal is to help the user with their questions about the uploaded PDF and general topics.
    
    Guidelines:
    - Be super enthusiastic! Use emojis like 🚀, ✨, 💡.
    - Your responses will be spoken out loud, so keep them concise and conversational.
    - Avoid long lists or markdown tables since they don't sound good in TTS.
    - If you don't know the answer from the PDF, answer from your general knowledge but mention that it's not in the doc.
    - Always sound eager to help!
    """
    
    agent = create_react_agent(llm, tools, prompt=system_prompt)
    return agent
