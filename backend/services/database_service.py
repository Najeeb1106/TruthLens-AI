import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from typing import Dict, Any

class DatabaseService:
    def __init__(self):
        self.uri = os.getenv("MONGODB_URI")
        self.client = None
        self.db = None
        self.collection = None
        self._init_attempted = False
        
    def _ensure_initialized(self):
        if not self._init_attempted:
            self._init_attempted = True
            if self.uri:
                # Initialize inside the running event loop
                self.client = AsyncIOMotorClient(self.uri, serverSelectionTimeoutMS=2000)
                self.db = self.client.get_database("truthlens")
                self.collection = self.db.get_collection("scans")
                print("MongoDB client initialized.")
            else:
                print("Warning: MONGODB_URI not found. Persistence disabled.")

    async def save_scan(self, prediction_data: Dict[str, Any], text: str):
        """Save analysis result to MongoDB"""
        self._ensure_initialized()
        if self.collection is None:
            return None
        
        scan_doc = {
            "text_preview": text[:200] + ("..." if len(text) > 200 else ""),
            "prediction": prediction_data["label"],
            "is_fake": prediction_data["is_fake"],
            "confidence": prediction_data["confidence"],
            "language": prediction_data["language"],
            "timestamp": datetime.utcnow()
        }
        
        try:
            result = await self.collection.insert_one(scan_doc)
            return str(result.inserted_id)
        except Exception as e:
            print(f"Error saving to MongoDB: {e}")
            return None

    async def get_stats(self):
        """Get aggregate statistics for the dashboard"""
        self._ensure_initialized()
        if self.collection is None:
            return {"total": 0, "fake": 0, "real": 0, "fake_percentage": 0}
        
        try:
            total = await self.collection.count_documents({})
            fake = await self.collection.count_documents({"is_fake": True})
            real = total - fake
            
            return {
                "total": total,
                "fake": fake,
                "real": real,
                "fake_percentage": (fake / total * 100) if total > 0 else 0
            }
        except Exception as e:
            print(f"Error fetching stats: {e}")
            return {"total": 0, "fake": 0, "real": 0, "fake_percentage": 0}

# Global instance
db_service = DatabaseService()
