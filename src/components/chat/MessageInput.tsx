import {
  TextInput,
  ActionIcon,
  Paper,
} from '@mantine/core';
import { IconSend } from '@tabler/icons-react';
import { useEffect, useRef, useState } from 'react';
import { streamMessage, fetchMessages } from '../../api/chat.api';
import { useChatStore } from '../../store/chat.store';

export default function MessageInput() {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    conversationId,
    addMessage,
    appendToLastAssistantMessage,
    setTyping,
    setMessages,
  } = useChatStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, [conversationId]);

  function handleSend() {
    if (!value.trim() || !conversationId) return;

    const prompt = value;
    setValue('');
    inputRef.current?.focus();

    addMessage({
      id: crypto.randomUUID(),
      role: 'user',
      content: prompt,
      created_at: new Date().toISOString(),
    });

    addMessage({
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    });

    setTyping(true);

    streamMessage(
      conversationId,
      prompt,
      (chunk) => appendToLastAssistantMessage(chunk),
      async () => {
        setTyping(false);
        const res = await fetchMessages(conversationId);
        setMessages(res.data);
      }
    );
  }

  return (
    <Paper
      p="md"
      radius="xl"
      shadow="md"
      withBorder
      style={{
        position: 'sticky',
        bottom: '16px',                 // ✅ THIS fixes bottom collision
        margin: '0 16px',
        zIndex: 20,
        backgroundColor: 'inherit',
      }}
    >
      <TextInput
        ref={inputRef}
        size="md"
        radius="xl"
        placeholder="Type your message…"
        value={value}
        onChange={(e) => setValue(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        rightSection={
          <ActionIcon
            size="lg"
            radius="xl"
            variant="filled"
            onClick={handleSend}
          >
            <IconSend size={18} />
          </ActionIcon>
        }
      />
    </Paper>
  );
}
