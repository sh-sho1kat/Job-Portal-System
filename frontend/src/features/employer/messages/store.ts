import * as React from 'react'

import {
  INITIAL_CONVERSATIONS,
  MESSAGE_CONTACTS,
  MESSAGE_NOW,
  ME,
  type ChatMessage,
  type Conversation,
} from './data'

/**
 * Module-level message store.
 *
 * The sidebar badge and the inbox are separate components, so they share this
 * store instead of owning two copies of the unread count. Opening a thread
 * marks it read everywhere, and sending a message updates both the thread and
 * the sidebar in the same render. A hard reload restores the seeded inbox.
 *
 * Seams for a future messaging service:
 *   list    → GET /api/conversations
 *   thread  → GET /api/conversations/{id}/messages
 *   send    → POST /api/conversations/{id}/messages
 *   read    → POST /api/conversations/{id}/read
 *   create  → POST /api/conversations
 */

type Listener = () => void

function cloneConversation(conversation: Conversation): Conversation {
  return {
    ...conversation,
    contact: { ...conversation.contact },
    messages: conversation.messages.map((message) => ({ ...message })),
  }
}

let conversations: Conversation[] = INITIAL_CONVERSATIONS.map(cloneConversation)
let nextConversationId = 1
let nextMessageId = 1

const listeners = new Set<Listener>()

function emit() {
  for (const listener of listeners) listener()
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return conversations
}

function commit(next: Conversation[]) {
  conversations = next
  emit()
}

function localMessage(body: string): ChatMessage {
  return {
    id: `msg-local-${nextMessageId++}`,
    sender: 'ME',
    body,
    sentAt: MESSAGE_NOW,
    authorName: ME.name,
  }
}

export function useEmployerMessages() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useUnreadMessageCount() {
  const inbox = useEmployerMessages()
  return inbox.reduce((total, conversation) => total + conversation.unreadCount, 0)
}

export function sendMessage(conversationId: string, body: string) {
  const trimmed = body.trim()
  if (!trimmed) return

  const conversation = conversations.find((entry) => entry.id === conversationId)
  if (!conversation) return

  const updated: Conversation = {
    ...conversation,
    messages: [...conversation.messages, localMessage(trimmed)],
    unreadCount: 0,
    updatedAt: MESSAGE_NOW,
  }

  commit([updated, ...conversations.filter((entry) => entry.id !== conversationId)])
}

export function markConversationRead(conversationId: string) {
  const conversation = conversations.find((entry) => entry.id === conversationId)
  if (!conversation || conversation.unreadCount === 0) return

  commit(
    conversations.map((entry) =>
      entry.id === conversationId ? { ...entry, unreadCount: 0 } : entry,
    ),
  )
}

export function markConversationUnread(conversationId: string) {
  const conversation = conversations.find((entry) => entry.id === conversationId)
  if (!conversation) return

  commit(
    conversations.map((entry) =>
      entry.id === conversationId ? { ...entry, unreadCount: Math.max(1, entry.unreadCount) } : entry,
    ),
  )
}

/**
 * Start a thread with a candidate or teammate. If a thread already exists for
 * the contact, the first message is added there instead of creating a
 * duplicate conversation.
 */
export function startConversation(contactId: string, body: string) {
  const contact = MESSAGE_CONTACTS.find((entry) => entry.id === contactId)
  if (!contact) throw new Error(`Unknown message contact ${contactId}`)

  const existing = conversations.find((entry) => entry.contact.id === contactId)
  if (existing) {
    const trimmed = body.trim()
    if (trimmed) sendMessage(existing.id, trimmed)
    return existing.id
  }

  const trimmed = body.trim()
  const conversation: Conversation = {
    id: `conv-local-${nextConversationId++}`,
    contact: { ...contact },
    messages: trimmed ? [localMessage(trimmed)] : [],
    unreadCount: 0,
    updatedAt: MESSAGE_NOW,
  }

  commit([conversation, ...conversations])
  return conversation.id
}
