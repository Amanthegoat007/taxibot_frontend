import {
  Stack,
  Text,
  Box,
  Group,
  Title,
  Chip,
  SimpleGrid,
} from '@mantine/core';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useChatStore } from '../../store/chat.store';
import { useAuth } from '../../auth/AuthContext';
import MessageList from './MessageList';
import MessageInput from './MessageInput';

const suggestions = [
  'Design a food delivery system',
  'How does Uber assign drivers?',
  'Kafka vs RabbitMQ',
  'Design a rate limiter',
];

export default function ChatWindow() {
  const { conversationId, messages, isNewChat } = useChatStore();
  const { user } = useAuth();

  const showLanding = isNewChat && messages.length === 0;

  const fullText = `Welcome back${
    user?.username ? `, ${user.username}` : ''
  } 👋`;

  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    setTypedText('');
  }, [fullText]);

  useEffect(() => {
    if (typedText.length < fullText.length) {
      const t = setTimeout(() => {
        setTypedText(fullText.slice(0, typedText.length + 1));
      }, 40);
      return () => clearTimeout(t);
    }
  }, [typedText, fullText]);

  return (
    <Box h="100%" w="100%" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* 🧠 MAIN CONTENT AREA */}
      <Box style={{ flex: 1, position: 'relative' }}>
        {showLanding && (
          <Box
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'auto',
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Stack align="center" gap="lg" maw={760} mx="auto">
                <Title
                  order={1}
                  ta="center"
                  style={{
                    fontSize: 52,
                    background:
                      'linear-gradient(90deg, var(--mantine-color-violet-4), var(--mantine-color-pink-4))',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {typedText}
                </Title>

                <Text c="dimmed" ta="center">
                  Start a conversation or pick up where you left off
                </Text>

                <SimpleGrid cols={{ base: 1, sm: 2 }}>
                  {suggestions.map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </SimpleGrid>
              </Stack>
            </motion.div>
          </Box>
        )}

        {conversationId && messages.length > 0 && <MessageList />}
      </Box>

      {/* ✍️ INPUT — ALWAYS VISIBLE FOR A CONVERSATION */}
      {conversationId && <MessageInput />}
    </Box>
  );
}
