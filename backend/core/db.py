from typing import Any

from pymongo import AsyncMongoClient

from model import Message, User
from utils.settings import settings


class MongoConnection:
    def __init__(self):
        self.client = AsyncMongoClient(settings.MONGO_URL)

    async def insert_message(self, message: Message):
        """
        Function that insert a message in databse.
        """
        database = self.client[settings.DATABASE_NAME]
        collections = database[settings.COLLECTION_MESSAGES]
        result = await collections.insert_one(message.model_dump(exclude={"id"}))
        return result.acknowledged

    async def get_all_no_delivered_messages(self, user_to: str ):
        """
        Function that get all no delivered messages for user_to.
        """
        try:
            database = self.client[settings.DATABASE_NAME]
            collections = database[settings.COLLECTION_MESSAGES]
            all_messages :list[Message] = []
            cursor = collections.find({"user_to": user_to, "delivered": False})
            async for doc in cursor:
                all_messages.append(Message(**doc))
            return all_messages
        except Exception as error:
            print(f"Error get all no delivered messages: {error}")
            return []

    async def mark_message_as_delivered(self, message_id:Any):
        """
        Function that change status for delivered=False to delivered=True.
        """
        try:
            database = self.client[settings.DATABASE_NAME]
            collections = database[settings.COLLECTION_MESSAGES]
            await collections.find_one_and_update(filter={"_id": message_id}, update={"$set": {"delivered": True}})
        except Exception as error:
            print(f"Error change status messages: {error}")

    async def save_user(self, user: str):
        """
        Function that save user.
        """
        try:
            database = self.client[settings.DATABASE_NAME]
            collections = database[settings.COLLECTION_USERS]
            # await collections.drop()
            if await collections.find_one(filter = {"phone": user}):
                return
            result = await collections.insert_one({"phone": user})
            return result.acknowledged
        except Exception as error:
            print(f"Error save user: {error}")

    async def get_all_users(self) -> list[User]:
        """
        Function that get all users.
        """
        try:
            database = self.client[settings.DATABASE_NAME]
            collections = database[settings.COLLECTION_USERS]
            all_users = []
            cursor = collections.find()
            async for doc in cursor:
                all_users.append(User(**doc))
            return all_users
        except Exception as error:
            print(f"Error get all users: {error}")
            return []

mongo_connection = MongoConnection()
