import {
  Paper,
  Text,
  Group,
  ThemeIcon,
  useMantineTheme,
  useMantineColorScheme,
} from '@mantine/core';
import { IconUser, IconRobot } from '@tabler/icons-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
  streaming?: boolean;
}

export default function MessageBubble({
  role,
  content,
  created_at,
  streaming,
}: Props) {
  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();
  const isUser = role === 'user';
  const isDark = colorScheme === 'dark';

  const time = created_at
    ? new Date(created_at).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  /* -------------------------------------------------- */
  /* 🎨 BACKGROUNDS (CORRECT DARK SEMANTICS)             */
  /* -------------------------------------------------- */
  const assistantBg = isDark
    ? 'var(--mantine-color-dark-7)'
    : 'var(--mantine-color-gray-0)';

  const userBg = isDark
    ? 'var(--mantine-color-dark-6)'
    : 'var(--mantine-color-dark-7)';

  return (
    <Paper
      p="md"
      radius="lg"
      maw="72%"
      ml={isUser ? 'auto' : 0}
      shadow="sm"
      bg={isUser ? userBg : assistantBg}
      c={isDark ? 'var(--mantine-color-gray-0)' : undefined}
      style={{
        border:
          !isUser && isDark
            ? '1px solid var(--mantine-color-dark-4)'
            : undefined,
      }}
    >
      {/* HEADER */}
      <Group gap="xs" mb={6}>
        <ThemeIcon
          size="sm"
          radius="xl"
          variant={isUser ? 'filled' : 'light'}
          color={isUser ? 'dark' : undefined}
        >
          {isUser ? <IconUser size={14} /> : <IconRobot size={14} />}
        </ThemeIcon>

        {time && (
          <Text size="xs" c="dimmed">
            {time}
          </Text>
        )}
      </Group>

      {/* MARKDOWN CONTENT */}
      <ReactMarkdown
        components={{
          h1: (p) => (
            <Text
              fw={700}
              size="lg"
              mb="xs"
              c="var(--mantine-primary-color-6)"
            >
              {p.children}
            </Text>
          ),
          h2: (p) => (
            <Text
              fw={600}
              size="md"
              mb="xs"
              c="var(--mantine-primary-color-6)"
            >
              {p.children}
            </Text>
          ),
          li: (p) => (
            <li style={{ marginBottom: 6 }}>{p.children}</li>
          ),
          code: (p) => (
            <Paper
              p="xs"
              radius="sm"
              bg={
                isDark
                  ? 'var(--mantine-color-dark-8)'
                  : 'var(--mantine-color-gray-1)'
              }
              c="var(--mantine-primary-color-6)"
              style={{
                fontFamily: 'monospace',
                fontSize: 13,
              }}
            >
              <code>{p.children}</code>
            </Paper>
          ),
          strong: (p) => (
            <Text
              span
              fw={600}
              c={
                isUser
                  ? 'var(--mantine-color-gray-0)'
                  : 'var(--mantine-primary-color-6)'
              }
            >
              {p.children}
            </Text>
          ),
          p: (p) => (
            <Text
              size="sm"
              style={{
                lineHeight: 1.65,
                color: isDark
                  ? 'var(--mantine-color-gray-1)'
                  : undefined,
              }}
            >
              {p.children}
            </Text>
          ),
        }}
      >
        {content}
      </ReactMarkdown>

      {/* STREAMING CURSOR */}
      {streaming && (
        <Text span fw={700} ml={4} style={{ opacity: 0.6 }}>
          ▍
        </Text>
      )}
    </Paper>
  );
}
