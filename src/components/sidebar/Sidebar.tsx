import {
  Stack,
  Text,
  Paper,
  Divider,
  ScrollArea,
  ActionIcon,
  Group,
  Modal,
  Button,
  Tooltip,
  UnstyledButton,
  Menu,
  SegmentedControl,
  Avatar,
  useMantineTheme,
} from "@mantine/core";
import {
  IconTrash,
  IconMessage,
  IconLogout,
  IconChevronLeft,
  IconChevronRight,
  IconPlus,
  IconUser,
} from "@tabler/icons-react";
import { useEffect, useState } from "react";
import {
  fetchConversations,
  createConversation,
  fetchMessages,
  deleteConversation,
} from "../../api/chat.api";
import { useChatStore } from "../../store/chat.store";
import { useAuth } from "../../auth/AuthContext";
import { useMantineColorScheme } from "@mantine/core";
import { useAppTheme } from "../../theme/ThemeProvider";

export default function Sidebar({
  collapsed,
  setCollapsed,
}: {
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const theme = useMantineTheme();
  const isLight = theme.colorScheme === "light";

  const { user, logout } = useAuth();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { palette, setPalette } = useAppTheme();

  const {
    conversations,
    conversationId,
    setConversation,
    setConversations,
    setMessages,
    messageCache,
    removeConversationCache,
    setNewChat,
  } = useChatStore();

  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      const res = await fetchConversations();
      if (cancelled) return;

      const list = res.data;
      setConversations(list);

      if (conversationId || list.length === 0) return;

      const last = list[0];
      setConversation(last.id);

      if (messageCache[last.id] !== undefined) {
        const cached = messageCache[last.id];
        setMessages(cached);
        setNewChat(cached.length === 0);
      } else {
        const msgRes = await fetchMessages(last.id);
        setMessages(msgRes.data);
        setNewChat(msgRes.data.length === 0);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSelectConversation(id: string) {
    setConversation(id);

    if (messageCache[id] !== undefined) {
      const cached = messageCache[id];
      setMessages(cached);
      setNewChat(cached.length === 0);
      return;
    }

    const res = await fetchMessages(id);
    setMessages(res.data);
    setNewChat(res.data.length === 0);
  }

  async function handleNewConversation() {
    const { messages, isNewChat } = useChatStore.getState();
    if (isNewChat && messages.length === 0) return;

    const res = await createConversation();
    setConversations([res.data, ...conversations]);
    setConversation(res.data.id);
    setMessages([]);
    setNewChat(true);
  }

  async function confirmDelete() {
    if (!confirmId) return;

    await deleteConversation(confirmId);

    const remaining = conversations.filter((c) => c.id !== confirmId);
    setConversations(remaining);
    removeConversationCache(confirmId);

    if (conversationId === confirmId) {
      if (remaining.length > 0) {
        handleSelectConversation(remaining[0].id);
      } else {
        setConversation(null as any);
        setMessages([]);
        setNewChat(false);
      }
    }

    setConfirmId(null);
  }

  return (
    <>
      <Stack h="100%">
        {/* HEADER */}
        <Group justify="space-between" align="center">
          {!collapsed && (
            <Text fw={700} size="md">
              Conversations
            </Text>
          )}
          <ActionIcon variant="subtle" onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? (
              <IconChevronRight size={18} />
            ) : (
              <IconChevronLeft size={18} />
            )}
          </ActionIcon>
        </Group>

        {/* NEW CONVERSATION */}
        <Paper
          p="sm"
          radius="md"
          withBorder
          shadow="xs"
          onClick={handleNewConversation}
          style={{
            cursor: "pointer",
            display: "flex",
            justifyContent: collapsed ? "center" : "flex-start",
            alignItems: "center",
            gap: 8,
            backgroundColor: isLight ? theme.white : "#2c2e33",
            borderColor: isLight ? theme.colors.gray[3] : "#373A40",
            color: isLight ? theme.black : "#fff",
          }}
        >
          {collapsed ? (
            <Tooltip label="New Conversation" position="right">
              <IconPlus size={18} />
            </Tooltip>
          ) : (
            "+ New Conversation"
          )}
        </Paper>

        <Text fw={700} size="sm" mt={8} mb={4}>
          Recents
        </Text>

        {/* CONVERSATIONS LIST */}
        <ScrollArea style={{ flex: 1 }} scrollbarSize={6}>
          <Stack gap={6} pr={4}>
            {conversations.map((c) => {
              const active = c.id === conversationId;

              return (
                <Paper
                  key={c.id}
                  p="sm"
                  radius="md"
                  withBorder
                  shadow={active ? "sm" : "xs"}
                  style={{
                    cursor: "pointer",
                    background: active
                      ? isLight
                        ? theme.colors[theme.primaryColor][1]
                        : "var(--mantine-primary-color-filled)"
                      : isLight
                      ? theme.white
                      : undefined,
                    color: active
                      ? isLight
                        ? theme.colors[theme.primaryColor][7]
                        : "var(--mantine-primary-color-contrast)"
                      : undefined,
                    borderColor: isLight ? theme.colors.gray[3] : undefined,
                  }}
                  onClick={() => handleSelectConversation(c.id)}
                >
                  <Group justify="space-between">
                    {collapsed ? (
                      <Tooltip label={c.title || "New Chat"} position="right">
                        <IconMessage size={18} />
                      </Tooltip>
                    ) : (
                      <Text size="sm" truncate>
                        {c.title || "New Chat"}
                      </Text>
                    )}

                    {!collapsed && (
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        color={active ? "white" : "gray"}
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmId(c.id);
                        }}
                      >
                        <IconTrash size={14} />
                      </ActionIcon>
                    )}
                  </Group>
                </Paper>
              );
            })}
          </Stack>
        </ScrollArea>

        {/* USER MENU */}
        {user && (
          <>
            <Divider />

            {collapsed ? (
              <Menu shadow="md" position="right-end">
                <Menu.Target>
                  <Tooltip
                    label={`${user.username}\n${user.email}`}
                    position="right"
                  >
                    <Avatar radius="xl" color="violet">
                      <IconUser size={16} />
                    </Avatar>
                  </Tooltip>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Item
                    leftSection={<IconLogout size={14} />}
                    color="red"
                    onClick={logout}
                  >
                    Logout
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            ) : (
              <Menu shadow="md" width={220} position="top-start">
                <Menu.Target>
                  <UnstyledButton
                    style={{
                      padding: 10,
                      borderRadius: 10,
                      background: isLight
                        ? theme.colors.gray[1]
                        : "linear-gradient(180deg, var(--mantine-color-dark-6), var(--mantine-color-dark-7))",
                      boxShadow: isLight
                        ? "0 2px 6px rgba(0,0,0,0.08)"
                        : "0 4px 10px rgba(0,0,0,0.35)",
                      transition:
                        "transform 120ms ease, box-shadow 120ms ease",
                    }}
                  >
                    <Stack gap={2}>
                      <Text size="sm" fw={500}>
                        {user.username}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {user.email}
                      </Text>
                    </Stack>
                  </UnstyledButton>
                </Menu.Target>

                <Menu.Dropdown>
                  <Menu.Label>Color palette</Menu.Label>

                  <Group gap="xs" mb="sm">
                    {[
                      { key: "violet", color: "#7C7CFF" },
                      { key: "blue", color: "#4DABF7" },
                      { key: "green", color: "#2F9E44" },
                      { key: "amber", color: "#F08C00" },
                    ].map((c) => (
                      <ActionIcon
                        key={c.key}
                        size="md"
                        radius="xl"
                        variant={palette === c.key ? "filled" : "subtle"}
                        style={{
                          backgroundColor:
                            palette === c.key ? c.color : "transparent",
                          border: `1px solid ${c.color}`,
                        }}
                        onClick={() => setPalette(c.key as any)}
                      />
                    ))}
                  </Group>

                  <SegmentedControl
                    fullWidth
                    value={colorScheme}
                    onChange={(v) =>
                      setColorScheme(v as "light" | "dark" | "auto")
                    }
                    data={[
                      { label: "Light", value: "light" },
                      { label: "Dark", value: "dark" },
                      { label: "System", value: "auto" },
                    ]}
                  />

                  <Menu.Divider />

                  <Menu.Item
                    color="red"
                    leftSection={<IconLogout size={14} />}
                    onClick={logout}
                  >
                    Logout
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}
          </>
        )}
      </Stack>

      {/* DELETE CONFIRMATION */}
      <Modal
        opened={!!confirmId}
        onClose={() => setConfirmId(null)}
        title="Delete conversation?"
        centered
      >
        <Text size="sm" mb="md">
          This will permanently delete the conversation and its messages.
        </Text>

        <Group justify="flex-end">
          <Button variant="default" onClick={() => setConfirmId(null)}>
            Cancel
          </Button>
          <Button color="red" onClick={confirmDelete}>
            Delete
          </Button>
        </Group>
      </Modal>
    </>
  );
}
