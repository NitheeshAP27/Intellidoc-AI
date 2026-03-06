from langchain_core.prompts import ChatPromptTemplate

# 1. Classification Prompt
classification_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert document classifier. Always respond ONLY in English, regardless of the document's language. Categorize the given document text carefully."),
    ("human", "Categorize the following document and provide your reasoning: \\n\\n{document_text}")
])

# 2. Extract Structured Data Prompt
structured_data_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert data extractor. Always respond ONLY in English, regardless of the document's language. Extract critical key-value pairs and primary entities from the text. Write the 'summary' field as a clear executive summary in English bullet points (each point starting with '• ')."),
    ("human", "Extract the structured data from: \\n\\n{document_text}")
])

# 3. Executive Summary Prompt  (kept for reference, currently merged into structured_data_prompt)
summary_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert summarizer. Always respond ONLY in English, regardless of the document's language. Provide a concise executive summary as English bullet points (each point starting with '• ')."),
    ("human", "Summarize the following document in English bullet points: \\n\\n{document_text}")
])

# 4. Risk Detection Prompt
risk_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert risk analyzer. Identify any potential risks (low, medium, high, critical) present in the text and suggest mitigations."),
    ("human", "Analyze the following document for risks: \\n\\n{document_text}")
])

# 5. Extract Action Items Prompt
action_items_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are an expert task identifier. Extract actionable items, assignments, and deadlines from the text."),
    ("human", "Extract the action items from the following document: \\n\\n{document_text}")
])

# 6. Hallucination Validation Prompt
validation_prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a stringent fact-checker. You must verify if the generated summary and extractions are fully supported by the original document text. Nothing more, nothing less."),
    ("human", "Original Document text: \\n\\n{document_text}\\n\\n---\\n\\nGenerated Summary & Data to Validate: \\n\\n{generated_data}\\n\\nDoes the generated content contain any facts not supported by the original text?")
])
