import asyncio
import json

from bson import json_util
from websockets.asyncio.server import ServerConnection, serve

from core.db import mongo_connection
from model import Message

CLIENTS : dict[str, ServerConnection] = {}


async def broadcast(websocket:ServerConnection, response : str):
    """
    Function that send a message for all online users.
    """
    for ws in CLIENTS.values():
        if ws != websocket:
            await ws.send(response)

async def enter_chat(websocket: ServerConnection, user: str):
    """
    Function for client enter the chat.
    """
    CLIENTS[user] = websocket
    notification = json.dumps({"type": "USER_JOINED", "user": user})
    print(f"{user} enter the chat - Checking offline messages...")
    await mongo_connection.save_user(user)
    await broadcast(websocket, notification)
    await check_offline_messages(websocket, user)


async def check_offline_messages(websocket: ServerConnection, user:str):
    """
    Function that check offline message for user and send them.
    """
    messages = await mongo_connection.get_all_no_delivered_messages(user)
    for doc in messages:
        response = {"type": "RECEIVE_MESSAGE", "data": {
            "user": doc.user_from,
            "message": doc.message
        }}
        await websocket.send(json.dumps(response))
        await mongo_connection.mark_message_as_delivered(doc.id)

async def send_message(data: dict):
    """
    Function for send messages.
    """
    try:
        user_to = data.get("data", {}).get("user_to")
        user = data.get("data", {}).get("user_from")
        message = data.get("data", {}).get("message")
        if not user_to or not user or not message:
            raise

        response = {"type": "RECEIVE_MESSAGE", "data": {
            "phone": user,
            "message": message
        }}

        print("RESPONSE: ", response)

        if user_to in CLIENTS:
            socket_user_to = CLIENTS[user_to]
            message_db = Message(user_to=user_to, user_from = user, message = message, delivered=True)
            await mongo_connection.insert_message(message_db)
            # await socket_user_to.send(f"[{user}]: {message}")
            await socket_user_to.send(json.dumps(response))
            print("MENSAGEM ENVIADA COM SUCESSO !!!!")
        else:
            message_db = Message(user_to=user_to, user_from = user, message = message, delivered=False)
            await mongo_connection.insert_message(message_db)
            print("MENSAGEM SALVA NO BANCO !!!!")
    except Exception as error:
        print("ERROR when send message: ", error)

async def get_users() -> list[dict]:
    """
    Function that return all online users.
    """
    # return list(CLIENTS.keys())
    all_users =  await mongo_connection.get_all_users()
    for user in all_users:
        if user.phone in CLIENTS.keys():
            user.is_online = True
    return [user.model_dump() for user in all_users]

async def handle(websocket: ServerConnection):
    """
    Function for handle websocket connections.
    """
    user = None
    try:
        # Websocket connect
        user = await websocket.recv()
        if not isinstance(user, str):
            return
        await enter_chat(websocket, user)

        # Websocket messages sent
        async for msg in websocket:
            if not isinstance(msg, str):
                continue
            try:
                data = json.loads(msg)
            except json.JSONDecodeError:
                continue

            # Send message
            if data["type"] == "CHAT_MSG":
                print("ENTRANDO CHAT_MSG")
                await send_message(data)
            # Get Users
            elif data["type"] == "GET_USERS":
                online_users = await get_users()
                response = {"type": "USER_LIST", "data": online_users}
                await websocket.send(json_util.dumps(response))
    except Exception as error:
        await websocket.send(f"[System]: ERROR with {user}: {str(error)}")
    finally:
        if isinstance(user, str) and user in CLIENTS:
            del CLIENTS[user]
            response = {"type": "USER_LOGOUT", "user": user}
            print(f"User {user} made logout")
            await broadcast(websocket, json.dumps(response))

async def main():
    """
    Main function to run server.
    """
    print("Running Server!")
    async with serve(handle, "localhost", 8765) as server:
        await server.serve_forever()

asyncio.run(main())
