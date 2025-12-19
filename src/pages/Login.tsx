import { useState } from 'react';
import {
  Box,
  Paper,
  TextInput,
  Button,
  Stack,
  PinInput,
  Title,
  Text,
  Group,
  useMantineColorScheme,
  useMantineTheme,
} from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { requestOtp, verifyOtp, fetchMe } from '../api/auth.api';
import { useAuth } from '../auth/AuthContext';
import { IconCar } from '@tabler/icons-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const theme = useMantineTheme();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Box
      h="100vh"
      w="100vw"
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #7f00ff 0%, #9f45ff 40%, #ff8bd7 100%)'
          : theme.colors.gray[0],
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      {/* Main container */}
      <Paper
        radius="xl"
        shadow="xl"
        style={{
          width: '100%',
          maxWidth: 980,
          minHeight: 520,
          display: 'grid',
          gridTemplateColumns: '1.1fr 1fr',
          overflow: 'hidden',
          background: isDark ? undefined : theme.white,
        }}
      >
        {/* LEFT – Branding */}
        <Box
          p="xl"
          style={{
            color: isDark ? 'white' : theme.black,
            background: isDark
              ? 'linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0))'
              : theme.colors.gray[1],
          }}
        >
          <Stack gap="lg" h="100%" justify="center">
            <Group gap="sm">
              <IconCar size={36} />
              <Title order={2}>Taxibot</Title>
            </Group>

            <Title order={1} fw={800} lh={1.2}>
              Design. Scale.
              <br />
              Optimize systems.
            </Title>

            <Text size="md" c={isDark ? undefined : 'dimmed'}>
              Taxibot helps engineers and architects with:
            </Text>

            <Stack gap={6}>
              <Text>• System design (LLD / HLD)</Text>
              <Text>• Backend & API architecture</Text>
              <Text>• Scalability & performance trade-offs</Text>
              <Text>• Real-world debugging & optimizations</Text>
            </Stack>

            <Text size="sm" c={isDark ? undefined : 'dimmed'}>
              Built for developers who care about correctness and scale.
            </Text>
          </Stack>
        </Box>

        {/* RIGHT – Login */}
        <Box p="xl" style={{ background: 'var(--mantine-color-body)' }}>
          <Stack gap="md" maw={360} mx="auto" justify="center" h="100%">
            <Title order={3}>Secure Login</Title>

            {!otpSent ? (
              <>
                <Text size="sm" c="dimmed">
                  Enter your email to receive a one-time login code
                </Text>

                <TextInput
                  label="Email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.currentTarget.value)}
                />

                <Button
                  fullWidth
                  size="md"
                  radius="md"
                  loading={loading}
                  onClick={async () => {
                    try {
                      setLoading(true);
                      await requestOtp(email);
                      setOtpSent(true);
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  Send OTP
                </Button>
              </>
            ) : (
              <>
                <Text size="sm" c="dimmed">
                  Enter the 6-digit code sent to your email
                </Text>

                <PinInput
                  length={6}
                  size="md"
                  value={otp}
                  onChange={setOtp}
                  mx="auto"
                />

                <TextInput
                  label="Username (first login only)"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.currentTarget.value)}
                />

                <Button
                  fullWidth
                  size="md"
                  radius="md"
                  loading={loading}
                  onClick={async () => {
                    try {
                      setLoading(true);

                      const res = await verifyOtp(
                        email,
                        otp,
                        username || undefined
                      );

                      localStorage.setItem('token', res.data.token);

                      const me = await fetchMe();
                      login(me.data);

                      navigate('/', { replace: true });
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  Verify & Login
                </Button>
              </>
            )}
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
