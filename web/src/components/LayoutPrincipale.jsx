import { Badge, Box, Button, Container, Group, Text } from '@mantine/core';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { usaAuth } from '../contestoAuth';

const VOCI_DIPENDENTE = [
  { percorso: '/dashboard', etichetta: 'Dashboard' },
  { percorso: '/miei-corsi', etichetta: 'I miei corsi' },
];

const VOCI_REFERENTE = [
  { percorso: '/dashboard', etichetta: 'Dashboard' },
  { percorso: '/corsi', etichetta: 'Catalogo corsi' },
  { percorso: '/assegnazioni', etichetta: 'Assegnazioni' },
  { percorso: '/statistiche', etichetta: 'Statistiche' },
];

export default function LayoutPrincipale() {
  const { utente, esci } = usaAuth();
  const posizione = useLocation();
  const navigazione = useNavigate();

  const vociMenu = utente?.ruolo === 'referente' ? VOCI_REFERENTE : VOCI_DIPENDENTE;

  function gestisciUscita() {
    esci();
    navigazione('/login');
  }

  return (
    <Box mih="100vh" bg="gray.0">
      <Box bg="white" style={{ borderBottom: '1px solid var(--mantine-color-gray-3)' }}>
        <Container size="lg" py="sm">
          <Group justify="space-between" wrap="wrap" gap="sm">
            <Group gap="md" wrap="wrap">
              <Text
                component={Link}
                to="/dashboard"
                fw={700}
                size="lg"
                c="blue.7"
                style={{ textDecoration: 'none' }}
              >
                Academy aziendale
              </Text>

              <Group gap="xs" wrap="wrap">
                {vociMenu.map((voce) => {
                  const attiva =
                    posizione.pathname === voce.percorso ||
                    posizione.pathname.startsWith(`${voce.percorso}/`);
                  return (
                    <Button
                      key={voce.percorso}
                      component={Link}
                      to={voce.percorso}
                      variant={attiva ? 'light' : 'subtle'}
                      size="sm"
                    >
                      {voce.etichetta}
                    </Button>
                  );
                })}
              </Group>
            </Group>

            <Group gap="sm">
              <Text size="sm" fw={500}>
                {utente?.nome} {utente?.cognome}
              </Text>
              <Badge color={utente?.ruolo === 'referente' ? 'violet' : 'teal'} variant="light">
                {utente?.ruolo === 'referente' ? 'Referente' : 'Dipendente'}
              </Badge>
              <Button variant="outline" color="red" size="xs" onClick={gestisciUscita}>
                Esci
              </Button>
            </Group>
          </Group>
        </Container>
      </Box>

      <Container size="lg" py="lg">
        <Outlet />
      </Container>
    </Box>
  );
}
