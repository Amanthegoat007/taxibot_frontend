import { api } from './axios';

/* ---------------- Conversations ---------------- */

export const fetchConversations = () =>
  api.get('/conversations');

export const createConversation = () =>
  api.post('/conversations');

export const deleteConversation = (id: string) =>
  api.delete(`/conversations/${id}`);


/* ---------------- Messages ---------------- */

export const fetchMessages = (conversationId: string) =>
  api.get(`/messages/${conversationId}`);

export const sendMessage = (conversationId: string, content: string) =>
  api.post('/messages', { conversationId, content });

// streaming via Server-Sent Events (SSE)
export async function streamMessage(
  conversationId: string,
  content: string,
  onToken: (chunk: string) => void,
  onEnd: () => void
) {
  const res = await fetch('http://localhost:4000/messages/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
    body: JSON.stringify({ conversationId, content }),
  });

  if (!res.body) {
    onEnd();
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });

      text
        .split('\n')
        .filter((line) => line.startsWith('data: '))
        .forEach((line) => {
          const chunk = line.replace('data: ', '').trim();
          if (chunk === 'END') {
            onEnd();
          } else {
            onToken(chunk);
          }
        });
    }
  } catch (err) {
    console.error('Stream error', err);
  } finally {
    onEnd();
  }
}

