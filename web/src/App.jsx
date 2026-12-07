import { Container, Title, Text, Paper } from '@mantine/core';

export default function App() {
  return (
    <Container size="sm" py="xl">
      <Paper withBorder p="xl" radius="md">
        <Title order={2}>Academy Aziendale</Title>
        <Text c="dimmed" mt="xs">
          Piattaforma per la gestione dei percorsi formativi interni.
        </Text>
      </Paper>
    </Container>
  );
}
