import { AppShell, Group, Text, ThemeIcon, Box, useMantineTheme } from "@mantine/core";
import { IconCar } from "@tabler/icons-react";
import { useState } from "react";
import Sidebar from "../sidebar/Sidebar";
import ChatWindow from "../chat/ChatWindow";
import { useChatStore } from "../../store/chat.store";

export default function AppShellLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const theme = useMantineTheme();
  const isLight = theme.colorScheme === "light";

  const { conversations, conversationId } = useChatStore();
  const activeConversation = conversations.find((c) => c.id === conversationId);

  return (
    <AppShell
  header={{ height: 56 }}
  navbar={{
    width: collapsed ? 80 : 300,
    breakpoint: "sm",
  }}
  style={{
    "--app-shell-navbar-bg": isLight
      ? theme.white
      : "linear-gradient(180deg, var(--mantine-color-dark-8), var(--mantine-color-dark-7))",

    "--app-shell-navbar-border-color": isLight
      ? theme.colors.gray[3]
      : "var(--mantine-color-dark-6)",
  } as React.CSSProperties}
>
      {/* 🔝 TOP BAR — UNCHANGED */}
      <AppShell.Header
        px="md"
        style={{
          background: "rgba(20, 20, 20, 0.65)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Box h="100%" style={{ position: "relative" }}>
          {/* Left: Branding */}
          <Group h="100%" gap="sm">
            <ThemeIcon size="md" radius="md" variant="filled">
              <IconCar size={18} />
            </ThemeIcon>
            <Text fw={600}>Taxibot</Text>
          </Group>

          {/* 🎯 CENTERED TITLE */}
          <Text
            size="sm"
            fw={500}
            c="dimmed"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: 360,
              pointerEvents: "none",
            }}
          >
            {activeConversation?.title || "New Conversation"}
          </Text>

          {/* Right placeholder */}
          <Box
            style={{
              position: "absolute",
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
        </Box>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </AppShell.Navbar>

      <AppShell.Main
        style={{
          height: "calc(100vh - 56px)",
          display: "flex",
        }}
      >
        <ChatWindow />
      </AppShell.Main>
    </AppShell>
  );
}
