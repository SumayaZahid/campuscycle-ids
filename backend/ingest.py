import time
from pathlib import Path
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_community.vectorstores import FAISS
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

load_dotenv()

docs = []
for file in sorted(Path("rag_docs").iterdir()):
    if file.suffix.lower() == ".pdf":
        docs += PyPDFLoader(str(file)).load()
    elif file.name == "data_dictionary.md":
        docs += TextLoader(str(file), encoding="utf-8").load()

splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
chunks = splitter.split_documents(docs)
print("Total chunks:", len(chunks))

embeddings = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")
folder = "backend/faiss_index"

db = None
if Path(folder).exists():
    db = FAISS.load_local(folder, embeddings, allow_dangerous_deserialization=True)
start = db.index.ntotal if db else 0

for i in range(start, len(chunks), 50):
    batch = chunks[i:i + 50]
    if db:
        db.add_documents(batch)
    else:
        db = FAISS.from_documents(batch, embeddings)
    db.save_local(folder)
    print("Ho gaye:", i + len(batch), "/", len(chunks))
    time.sleep(65)

print("Index tayyar hai!")