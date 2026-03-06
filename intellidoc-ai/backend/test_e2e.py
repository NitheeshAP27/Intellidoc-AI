import requests
import time

def run_test():
    print("Test 1: Uploading Document...")
    with open("test_doc.txt", "rb") as f:
        res = requests.post("http://localhost:8000/api/v1/upload/", files={"file": f})
    
    if res.status_code != 200:
        print(f"Upload Failed: {res.text}")
        return
        
    doc_id = res.json().get("id")
    print(f"Success! Document ID: {doc_id}")
    
    # Wait for background processing (chunking/embedding)
    time.sleep(2)
    
    print("\nTest 2: Asking RAG Question...")
    qa_payload = {
        "question": "What is John Doe's salary?",
        "document_ids": [doc_id]
    }
    qa_res = requests.post("http://localhost:8000/api/v1/ask/", json=qa_payload)
    
    if qa_res.status_code != 200:
        print(f"QA Failed: {qa_res.text}")
    else:
        print(f"QA Success! Reply from OpenAI: {qa_res.json().get('answer')}")

if __name__ == "__main__":
    run_test()
