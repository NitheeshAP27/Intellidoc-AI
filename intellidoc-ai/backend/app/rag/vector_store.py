import os
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document
from typing import List, Optional

class VectorStoreManager:
    def __init__(self, persist_dir: str = "./vector_store"):
        self.persist_dir = persist_dir
        # Using a reliable, fast embedding model from sentence-transformers
        self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        self.vector_store: Optional[FAISS] = None
        self._load_or_initialize()

    def _load_or_initialize(self):
        """Loads existing FAISS index or prepares for a new one."""
        if os.path.exists(os.path.join(self.persist_dir, "index.faiss")):
            self.vector_store = FAISS.load_local(
                self.persist_dir, 
                self.embeddings,
                allow_dangerous_deserialization=True # required for local faiss loading
            )
        else:
            self.vector_store = None

    def add_documents(self, documents: List[Document]):
        """Adds embedded documents to the FAISS vector store and saves it."""
        if not documents:
            return

        if self.vector_store is None:
            self.vector_store = FAISS.from_documents(documents, self.embeddings)
        else:
            self.vector_store.add_documents(documents)
        
        # Persist to disk
        os.makedirs(self.persist_dir, exist_ok=True)
        self.vector_store.save_local(self.persist_dir)

    def similarity_search(self, query: str, k: int = 4) -> List[Document]:
        """Performs a similarity search using the FAISS index."""
        if self.vector_store is None:
            return []
        return self.vector_store.similarity_search(query, k=k)

# Global singleton instance for the app
vector_store_manager = VectorStoreManager(persist_dir="./data/faiss_index")
