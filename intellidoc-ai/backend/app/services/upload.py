import os
import aiofiles
from fastapi import UploadFile
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.document import Document
from typing import Optional

async def save_upload_file(upload_file: UploadFile, db: Session) -> Document:
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(settings.UPLOAD_DIR, upload_file.filename)
    
    async with aiofiles.open(file_path, 'wb') as out_file:
        content = await upload_file.read()  # async read
        await out_file.write(content)  # async write
    
    # Save to database
    db_document = Document(
        filename=upload_file.filename,
        content_type=upload_file.content_type,
        file_path=file_path,
        status="uploaded"
    )
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    
    return db_document
