from typing import List
from app.rag.vector_store import vector_store_manager

def retrieve_context(query: str, k: int = 4) -> List[str]:
    """
    Retrieves the most similar context chunks from the vector store for a given query.
    
    Args:
        query (str): The question or query string.
        k (int): Number of top results to return. Default is 4.
        
    Returns:
        List[str]: A list of relevant text chunks.
    """
    results = vector_store_manager.similarity_search(query, k=k)
    
    # Extract just the string content to return
    contexts = [doc.page_content for doc in results]
    return contexts
