import asyncio
from app.core.database import SessionLocal
from app.services.analyze import analyze_document

async def run():
    db = SessionLocal()
    try:
        res = await analyze_document(16, db)
        print('Success:', res)
    except Exception as e:
        print('Error:', str(e))
    finally:
        db.close()

asyncio.run(run())
