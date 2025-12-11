from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    message: str
    user_to: str
    user_from: str


class Message(ChatMessage):
    id: Optional[Any] = Field(alias="_id", default=None)
    delivered: bool = False
    timestamp: datetime = Field(default_factory= datetime.now)

    class Config:
        populate_by_name = True

class User(BaseModel):
    id: Any = Field(alias="_id", default=None)
    phone: str
    is_online : Optional[bool] = False

    class Config:
        populate_by_name = True
