import { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Divider,
  Group,
  Loader,
  Modal,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Link, useParams } from 'react-router-dom';
import { richiestaApi } from '../api';
import BadgeStato from '../components/BadgeStato';

function VoceDettaglio({ etichetta, valore }) {
  return (
    <div>
      <Text size="xs" fw={600} c="dimmed">
        {etichetta}
      </Text>
      <Text size="sm" fw={500} mt={2}>
        {valore}
      </Text>
    </div>
  );
}

export default function DettaglioCorso() {
  const { id } = useParams();
  const [assegnazione, setAssegnazione] = useState(null);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');

  const [modaleAperta, setModaleAperta] = useState(false);
  const [invioInCorso, setInvioInCorso] = useState(false);

  useEffect(() => {
    async function caricaDettaglio() {
      setCaricamento(true);
      setErrore('');
      try {
        const dati = await richiestaApi(`/assegnazioni-corsi/${id}`);
        setAssegnazione(dati);
      } catch (err) {
        setErrore(err.message || 'Impossibile caricare il dettaglio del corso');
      } finally {
        setCaricamento(false);
      }
    }

    caricaDettaglio();
  }, [id]);

  async function segnaCompletato() {
    setInvioInCorso(true);
    try {
      const aggiornata = await richiestaApi(`/assegnazioni-corsi/${id}/completa`, {
        method: 'PUT',
      });
      setAssegnazione(aggiornata);
      setModaleAperta(false);
      notifications.show({
        color: 'green',
        title: 'Corso completato',
        message: 'Il completamento del corso è stato registrato correttamente.',
      });
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Operazione non riuscita',
        message: err.message || 'Errore durante il completamento del corso',
      });
    } finally {
      setInvioInCorso(false);
    }
  }

  if (caricamento) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (errore) {
    return (
      <Stack align="flex-start" gap="md">
        <Alert color="red" title="Errore" w="100%">
          {errore}
        </Alert>
        <Button component={Link} to="/miei-corsi" variant="light">
          ← Torna ai miei corsi
        </Button>
      </Stack>
    );
  }

  const completabile =
    assegnazione.stato === 'Assegnato' || assegnazione.stato === 'Scaduto';

  return (
    <Stack gap="md">
      <Group justify="space-between" align="center">
        <Button component={Link} to="/miei-corsi" variant="subtle" size="sm">
          ← Torna ai miei corsi
        </Button>
      </Group>

      <Card withBorder p="xl" radius="md">
        <Stack gap="md">
          <Group justify="space-between" align="flex-start" wrap="wrap">
            <div>
              <Group gap="xs" mb="xs">
                <Badge variant="outline">{assegnazione.corso_categoria}</Badge>
                {assegnazione.corso_obbligatorio && (
                  <Badge color="orange" variant="light">
                    Obbligatorio
                  </Badge>
                )}
                <BadgeStato stato={assegnazione.stato} />
              </Group>
              <Title order={2}>{assegnazione.corso_titolo}</Title>
            </div>

            {completabile && (
              <Button color="green" onClick={() => setModaleAperta(true)}>
                Segna come completato
              </Button>
            )}
          </Group>

          <Divider />

          <div>
            <Text size="xs" fw={600} c="dimmed" mb={4}>
              Descrizione del corso
            </Text>
            <Text size="sm">
              {assegnazione.corso_descrizione || 'Nessuna descrizione disponibile.'}
            </Text>
          </div>

          <Divider />

          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
            <VoceDettaglio
              etichetta="Durata prevista"
              valore={`${assegnazione.corso_durata_ore} ore`}
            />
            <VoceDettaglio
              etichetta="Data di assegnazione"
              valore={assegnazione.data_assegnazione}
            />
            <VoceDettaglio
              etichetta="Data di scadenza"
              valore={assegnazione.data_scadenza}
            />
            <VoceDettaglio
              etichetta="Data di completamento"
              valore={assegnazione.data_completamento || 'Non ancora completato'}
            />
          </SimpleGrid>
        </Stack>
      </Card>

      <Modal
        opened={modaleAperta}
        onClose={() => !invioInCorso && setModaleAperta(false)}
        title="Conferma completamento"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Confermi di aver completato il corso{' '}
            <strong>{assegnazione.corso_titolo}</strong>?
          </Text>
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setModaleAperta(false)}
              disabled={invioInCorso}
            >
              Annulla
            </Button>
            <Button color="green" onClick={segnaCompletato} loading={invioInCorso}>
              Conferma
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
