"use client"

import { useState } from "react"
import { ChatHeader } from "./chat-header"
import { ChatMessages } from "./chat-messages"
import { ChatInput } from "./chat-input"
import { ChatSidebar } from "./chat-sidebar"
import type { Message, User, Conversation } from "@/lib/types"
import { MessageSquare } from "lucide-react"

const currentUser: User = {
  id: "user-1",
  name: "Você",
  isOnline: true,
}

const contacts: User[] = [
  {
    id: "user-2",
    name: "Maria Silva",
    isOnline: true,
  },
  {
    id: "user-3",
    name: "João Santos",
    isOnline: true,
  },
  {
    id: "user-4",
    name: "Ana Costa",
    isOnline: false,
  },
  {
    id: "user-5",
    name: "Pedro Oliveira",
    isOnline: true,
  },
  {
    id: "user-6",
    name: "Carla Mendes",
    isOnline: false,
  },
]

const initialMessagesByUser: Record<string, Message[]> = {
  "user-2": [
    {
      id: "1",
      content: "Oi! Tudo bem?",
      senderId: "user-2",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
    },
    {
      id: "2",
      content: "Oi Maria! Tudo ótimo, e você?",
      senderId: "user-1",
      timestamp: new Date(Date.now() - 1000 * 60 * 28),
    },
    {
      id: "3",
      content: "Estou bem! Viu o projeto que te mandei?",
      senderId: "user-2",
      timestamp: new Date(Date.now() - 1000 * 60 * 25),
    },
  ],
  "user-3": [
    {
      id: "4",
      content: "E aí, vamos jogar hoje?",
      senderId: "user-3",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
  ],
  "user-4": [
    {
      id: "5",
      content: "Obrigada pela ajuda ontem!",
      senderId: "user-4",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    },
  ],
  "user-5": [],
  "user-6": [
    {
      id: "6",
      content: "Reunião confirmada para amanhã às 10h",
      senderId: "user-6",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3),
    },
  ],
}

export function ChatInterface() {
  const [messagesByUser, setMessagesByUser] = useState<Record<string, Message[]>>(initialMessagesByUser)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  const conversations: Conversation[] = contacts.map((user) => {
    const messages = messagesByUser[user.id] || []
    const lastMessage = messages[messages.length - 1]
    return {
      user,
      lastMessage,
      unreadCount: user.id === "user-2" ? 1 : user.id === "user-3" ? 1 : 0, // Exemplo de não lidas
    }
  })

  const selectedUser = contacts.find((c) => c.id === selectedUserId)
  const currentMessages = selectedUserId ? messagesByUser[selectedUserId] || [] : []

  const handleSendMessage = (content: string) => {
    if (!selectedUserId) return

    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      senderId: currentUser.id,
      timestamp: new Date(),
    }

    setMessagesByUser((prev) => ({
      ...prev,
      [selectedUserId]: [...(prev[selectedUserId] || []), newMessage],
    }))
  }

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
            currentUserId={currentUser.id}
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
            <h2 className="text-lg font-medium text-foreground">Selecione uma conversa</h2>
            <p className="text-sm">Escolha um contato na lista para começar a conversar</p>
          </div>
        </div>
      )}
    </div>
  )
}
