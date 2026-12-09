import { Alert, Button, Center, Loader, Stack } from '@mantine/core';
import { Navigate, useNavigate } from 'react-router-dom';
import { usaAuth } from '../contestoAuth';

export default function RottaProtetta({ ruoloRichiesto, children }) {
  const { utente, caricamento } = usaAuth();
  const navigazione = useNavigate();

  if (caricamento) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (!utente) {
    return <Navigate to="/login" replace />;
  }

  if (ruoloRichiesto && utente.ruolo !== ruoloRichiesto) {
    return (
      <Stack align="flex-start" py="md">
        <Alert color="red" title="Accesso non consentito" w="100%">
          Non hai i permessi necessari per accedere a questa sezione.
        </Alert>
        <Button variant="light" onClick={() => navigazione('/dashboard')}>
          Torna alla dashboard
        </Button>
      </Stack>
    );
  }

  return children;
}
