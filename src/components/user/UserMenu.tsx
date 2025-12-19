import {
  Menu,
  Text,
  UnstyledButton,
  Modal,
  Stack,
  Button,
  SegmentedControl,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLogout } from '@tabler/icons-react';
import { useAuth } from '../../auth/AuthContext';
import { useMantineColorScheme } from '@mantine/core';

export default function UserMenu() {
  const { user, logout } = useAuth();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const [opened, { open, close }] = useDisclosure(false);

  if (!user) return null;

  return (
    <>
      <Menu shadow="md" width={220}>
        <Menu.Target>
          <UnstyledButton>
            <Stack gap={0} align="flex-end">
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
          <Menu.Item onClick={open}>Preferences</Menu.Item>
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

      {/* Preferences Modal */}
      <Modal opened={opened} onClose={close} title="Preferences" centered>
        <Stack>
          <Text size="sm" fw={500}>
            Theme
          </Text>

          <SegmentedControl
            value={colorScheme}
            onChange={(v) =>
              setColorScheme(v as 'light' | 'dark' | 'auto')
            }
            data={[
              { label: 'Light', value: 'light' },
              { label: 'Dark', value: 'dark' },
              { label: 'System', value: 'auto' },
            ]}
          />

          <Button
            color="red"
            variant="light"
            leftSection={<IconLogout size={16} />}
            onClick={logout}
          >
            Logout
          </Button>
        </Stack>
      </Modal>
    </>
  );
}
