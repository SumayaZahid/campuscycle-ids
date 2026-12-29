from dotenv import load_dotenv
from langchain_community.vectorstores import FAISS
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings

load_dotenv()

embeddings = GoogleGenerativeAIEmbeddings(model="gemini-embedding-001")
db = FAISS.load_local("backend/faiss_index", embeddings, allow_dangerous_deserialization=True)
llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite")

def ask(question):
    found = db.similarity_search(question, k=4)
    context = ""
    for i, doc in enumerate(found, 1):
        context += f"[{i}] {doc.page_content}\n\n"

    prompt = f"""Answer using only the context below.
Cite sources like [1], [2].
If the context is not enough, say you don't have enough evidence.
Do not guess totals or statistics about the rental dataset.

Context:
{context}
Question: {question}"""

    answer = llm.invoke(prompt).text
    sources = [f"[{i}] {d.metadata['source']} (page {d.metadata.get('page', 0) + 1})"
               for i, d in enumerate(found, 1)]
    return answer, sources

if __name__ == "__main__":
    while True:
        q = input("\nSawal (band karne ke liye exit): ")
        if q == "exit":
            break
        answer, sources = ask(q)
        print("\n" + answer)
        print("\nSources:")
        print("\n".join(sources))