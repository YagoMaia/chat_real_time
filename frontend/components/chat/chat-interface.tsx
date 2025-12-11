"use client";

import type { Conversation, Message, User } from "@/lib/types";
import { MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ChatHeader } from "./chat-header";
import { ChatInput } from "./chat-input";
import { ChatMessages } from "./chat-messages";
import { ChatSidebar } from "./chat-sidebar";
import { PhoneLogin } from "./phone-login";

const initialMessagesByUser: Record<string, Message[]> = {
  // ... seus dados mockados anteriores podem ficar aqui por enquanto
};

export function ChatInterface() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [isConnected, setIsConnected] = useState(false);

  const [contacts, setContacts] = useState<User[]>([]);

  const [messagesByUser, setMessagesByUser] = useState<
    Record<string, Message[]>
  >(initialMessagesByUser);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const socketRef = useRef<WebSocket | null>(null);

  const handlePhoneLogin = (phone: string) => {
    const user: User = {
      phone: phone,
      isOnline: true,
    };
    setCurrentUser(user);
  };

  useEffect(() => {
    if (!currentUser) return;
    const socket = new WebSocket("ws://localhost:8765");
    socketRef.current = socket;

    socket.onopen = () => {
      console.log("Conectado ao servidor python");
      setIsConnected(true);

      socket.send(currentUser.phone);

      socket.send(JSON.stringify({ type: "GET_USERS" }));
    };

    socket.onclose = () => {
      console.log("Desconectado");
      setIsConnected(false);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("Mensagem recebida: ", data); // Log para debug
        switch (data.type) {
          case "USER_LIST":
            const userList = data.data
              .filter((u: any) => u.phone !== currentUser.phone)
              .map((u: any) => ({
                phone: u.phone || u.id,
                isOnline: u.is_online,
              }));
            setContacts(userList);
            break;

          case "USER_JOINED":
            const incomingPhone = data.user;
            setContacts((prev) => {
              const userExist = prev.find((c) => c.phone === incomingPhone);
              if (userExist) {
                console.log("USUARIO EXISTE ATUALIAZANOD O STATUS DELE");
                return prev.map((c) =>
                  c.phone == incomingPhone ? { ...c, isOnline: true } : c,
                );
              }

              return [
                ...prev,
                {
                  phone: incomingPhone,
                  isOnline: true,
                },
              ];
            });
            break;

          case "USER_LOGOUT":
            const userLeftPhone = data.user;
            setContacts((prev) => {
              return prev.map((c) =>
                c.phone !== userLeftPhone ? { ...c, isOnline: false } : c,
              );
            });
            break;

          case "RECEIVE_MESSAGE":
            const { phone, message } = data.data;
            const newMessage: Message = {
              id: Date.now().toString(),
              content: message,
              senderId: phone,
              timestamp: new Date(),
            };

            setMessagesByUser((prev) => ({
              ...prev,
              [phone]: [...(prev[phone] || []), newMessage],
            }));
            break;
        }
      } catch (e) {
        console.log("Mensagem texto crua:", event.data);
      }
    };

    return () => {
      if (socket.readyState === 1) socket.close();
    };
  }, [currentUser]);

  if (!currentUser) {
    return <PhoneLogin onLogin={handlePhoneLogin} />;
  }
  const conversations: Conversation[] = contacts.map((user) => {
    const messages = messagesByUser[user.phone] || [];
    const lastMessage = messages[messages.length - 1];
    return {
      user,
      lastMessage,
      unreadCount: 0,
    };
  });

  const selectedUser = contacts.find((c) => c.phone === selectedUserId);
  const currentMessages = selectedUserId
    ? messagesByUser[selectedUserId] || []
    : [];

  const handleSendMessage = (content: string) => {
    if (!selectedUserId || !socketRef.current) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      senderId: currentUser.phone,
      timestamp: new Date(),
    };

    setMessagesByUser((prev) => ({
      ...prev,
      [selectedUserId]: [...(prev[selectedUserId] || []), newMessage],
    }));

    const payload = {
      type: "CHAT_MSG",
      data: {
        user_to: selectedUserId,
        user_from: currentUser.phone,
        message: content,
      },
    };
    console.log("MANDANDO A MENSAGEM: ", JSON.stringify(payload));
    socketRef.current.send(JSON.stringify(payload));
  };

  return (
    <div className="flex h-screen bg-background">
      <ChatSidebar
        conversations={conversations}
        selectedUserId={selectedUserId}
        onSelectConversation={setSelectedUserId}
      />

      {selectedUser ? (
        <div className="flex flex-1 flex-col">
          <ChatHeader user={selectedUser} />
          <ChatMessages
            messages={currentMessages}
            currentUserId={currentUser.phone}
            currentUser={currentUser}
            otherUser={selectedUser}
          />
          <ChatInput onSendMessage={handleSendMessage} />
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-muted-foreground">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <MessageSquare className="h-10 w-10" />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-medium text-foreground">
              {contacts.length > 0
                ? "Selecione uma conversa"
                : "Nenhum usuário online"}
            </h2>
            <p className="text-sm">
              Status: {isConnected ? "🟢 Online" : "🔴 Offline"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
