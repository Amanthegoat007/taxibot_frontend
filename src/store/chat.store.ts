import { create } from 'zustand';

interface Conversation {
  id: string;
  title: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

interface ChatState {
  conversationId: string | null;
  conversations: Conversation[];
  messages: Message[];
  messageCache: Record<string, Message[]>;
  isTyping: boolean;
  isNewChat: boolean;

  setConversation: (id: string) => void;
  setConversations: (c: Conversation[]) => void;
  setMessages: (m: Message[]) => void;
  addMessage: (m: Message) => void;
  appendToLastAssistantMessage: (chunk: string) => void;
  setTyping: (v: boolean) => void;
  setNewChat: (v: boolean) => void;
  removeConversationCache: (id: string) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversationId: null,
  conversations: [],
  messages: [],
  messageCache: {},
  isTyping: false,
  isNewChat: false,

  setConversation: (id) =>
    set({ conversationId: id, messages: [] }), // ✅ DO NOT touch isNewChat

  setConversations: (c) => set({ conversations: c }),

  setMessages: (messages) => {
    const id = get().conversationId;
    if (!id) return;

    set((state) => ({
      messages,
      messageCache: {
        ...state.messageCache,
        [id]: messages,
      },
    }));
  },

  addMessage: (m) =>
    set((state) => ({
      messages: [...state.messages, m],
      isNewChat: false, // ✅ first message exits dummy
    })),

  appendToLastAssistantMessage: (chunk) =>
    set((state) => {
      const msgs = [...state.messages];
      const last = msgs[msgs.length - 1];
      if (!last || last.role !== 'assistant') return state;

      msgs[msgs.length - 1] = {
        ...last,
        content: last.content + chunk,
      };
      return { messages: msgs };
    }),

  setTyping: (v) => set({ isTyping: v }),
  setNewChat: (v) => set({ isNewChat: v }),

  removeConversationCache: (id) =>
    set((state) => {
      const nextCache = { ...state.messageCache };
      delete nextCache[id];
      return { messageCache: nextCache };
    }),
}));
