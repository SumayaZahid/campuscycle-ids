from pathlib import Path
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter

docs = []
for file in Path("rag_docs").iterdir():
    try:
        if file.suffix.lower() == ".pdf":
            pages = PyPDFLoader(str(file)).load()
        elif file.name == "data_dictionary.md":
            pages = TextLoader(str(file), encoding="utf-8").load()
        else:
            continue
        docs += pages
        print(file.name, "->", sum(len(p.page_content) for p in pages), "characters")
    except Exception as e:
        print("Masla:", file.name, e)

splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=150)
chunks = splitter.split_documents(docs)
print("Total chunks:", len(chunks))