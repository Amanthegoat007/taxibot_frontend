import { Stack } from '@mantine/core';
import { useEffect, useRef } from 'react';
import { useChatStore } from '../../store/chat.store';
import MessageBubble from './MessageBubble';

export default function MessageList() {
  const { messages, isTyping } = useChatStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const lastIndex = messages.length - 1;

  return (
    <Stack
      gap="md"
      style={{
        flex: 1,
        overflowY: 'auto',
        paddingLeft: '24px',
        paddingRight: '24px',
        paddingBottom: '96px', // space for input bar
        paddingTop: '24px',
      }}
    >
      {messages.map((msg, i) => (
        <MessageBubble
          key={msg.id}
          {...msg}
          streaming={
            isTyping &&
            msg.role === 'assistant' &&
            i === lastIndex
          }
        />
      ))}

      <div ref={bottomRef} />
    </Stack>
  );
}
