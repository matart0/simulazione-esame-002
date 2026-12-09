import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Group,
  Loader,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { Link } from 'react-router-dom';
import { richiestaApi } from '../api';
import { usaAuth } from '../contestoAuth';
import BadgeStato from '../components/BadgeStato';

function CardRiepilogo({ etichetta, valore, dettaglio, colore }) {
  return (
    <Card withBorder p="md" radius="md">
      <Text size="xs" tt="uppercase" fw={600} c="dimmed">
        {etichetta}
      </Text>
      <Title order={2} c={colore} mt={4}>
        {valore}
      </Title>
      {dettaglio && (
        <Text size="xs" c="dimmed" mt={4}>
          {dettaglio}
        </Text>
      )}
    </Card>
  );
}

export default function Dashboard() {
  const { utente } = usaAuth();
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');
  const [assegnazioni, setAssegnazioni] = useState([]);
  const [corsi, setCorsi] = useState([]);
  const [dipendenti, setDipendenti] = useState([]);

  const eReferente = utente?.ruolo === 'referente';

  useEffect(() => {
    async function caricaDati() {
      setCaricamento(true);
      setErrore('');
      try {
        if (eReferente) {
          const [listaCorsi, listaAssegnazioni, listaDipendenti] = await Promise.all([
            richiestaApi('/corsi'),
            richiestaApi('/assegnazioni-corsi'),
            richiestaApi('/utenti/dipendenti'),
          ]);
          setCorsi(listaCorsi);
          setAssegnazioni(listaAssegnazioni);
          setDipendenti(listaDipendenti);
        } else {
          const listaAssegnazioni = await richiestaApi('/assegnazioni-corsi');
          setAssegnazioni(listaAssegnazioni);
        }
      } catch (err) {
        setErrore(err.message || 'Impossibile caricare i dati della dashboard');
      } finally {
        setCaricamento(false);
      }
    }

    caricaDati();
  }, [eReferente]);

  if (caricamento) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (errore) {
    return (
      <Alert color="red" title="Errore">
        {errore}
      </Alert>
    );
  }

  if (eReferente) {
    const corsiAttivi = corsi.filter((c) => c.attivo).length;
    const completate = assegnazioni.filter((a) => a.stato === 'Completato').length;
    const percentuale =
      assegnazioni.length > 0 ? ((completate / assegnazioni.length) * 100).toFixed(1) : '0.0';

    return (
      <Stack gap="lg">
        <div>
          <Title order={2}>Bentornato, {utente.nome}</Title>
          <Text c="dimmed" size="sm">
            Panoramica generale dell&apos;Academy aziendale.
          </Text>
        </div>

        <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
          <CardRiepilogo
            etichetta="Corsi in catalogo"
            valore={corsi.length}
            dettaglio={`${corsiAttivi} attivi`}
          />
          <CardRiepilogo
            etichetta="Dipendenti"
            valore={dipendenti.length}
            dettaglio="Utenti attivi in formazione"
          />
          <CardRiepilogo
            etichetta="Assegnazioni totali"
            valore={assegnazioni.length}
            dettaglio="In tutti gli stati"
          />
          <CardRiepilogo
            etichetta="Corsi completati"
            valore={completate}
            dettaglio={`${percentuale}% sul totale`}
            colore="green.7"
          />
        </SimpleGrid>

        <Card withBorder p="lg" radius="md">
          <Title order={4} mb="sm">
            Accesso rapido
          </Title>
          <SimpleGrid cols={{ base: 1, sm: 3 }}>
            <Card withBorder p="md" radius="md">
              <Stack gap="xs">
                <Text fw={600}>Catalogo corsi</Text>
                <Text size="sm" c="dimmed">
                  Crea, modifica, disattiva o elimina i corsi interni.
                </Text>
                <Button component={Link} to="/corsi" variant="light" mt="xs">
                  Apri catalogo
                </Button>
              </Stack>
            </Card>

            <Card withBorder p="md" radius="md">
              <Stack gap="xs">
                <Text fw={600}>Gestione assegnazioni</Text>
                <Text size="sm" c="dimmed">
                  Assegna corsi ai dipendenti, modifica scadenze o annulla.
                </Text>
                <Button component={Link} to="/assegnazioni" variant="light" mt="xs">
                  Gestisci assegnazioni
                </Button>
              </Stack>
            </Card>

            <Card withBorder p="md" radius="md">
              <Stack gap="xs">
                <Text fw={600}>Riepilogo e statistiche</Text>
                <Text size="sm" c="dimmed">
                  Consulta assegnazioni e completamenti per mese e categoria.
                </Text>
                <Button component={Link} to="/statistiche" variant="light" mt="xs">
                  Vedi statistiche
                </Button>
              </Stack>
            </Card>
          </SimpleGrid>
        </Card>
      </Stack>
    );
  }

  const daCompletare = assegnazioni.filter((a) => a.stato === 'Assegnato');
  const completati = assegnazioni.filter((a) => a.stato === 'Completato');
  const scaduti = assegnazioni.filter((a) => a.stato === 'Scaduto');
  const inSospeso = assegnazioni.filter((a) => a.stato === 'Assegnato' || a.stato === 'Scaduto');

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="wrap">
        <div>
          <Title order={2}>Ciao, {utente.nome}</Title>
          <Text c="dimmed" size="sm">
            Riepilogo dei tuoi percorsi formativi assegnati.
          </Text>
        </div>
        <Button component={Link} to="/miei-corsi">
          Vai a I miei corsi
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>
        <CardRiepilogo etichetta="Totale assegnati" valore={assegnazioni.length} />
        <CardRiepilogo etichetta="Da completare" valore={daCompletare.length} colore="blue.7" />
        <CardRiepilogo etichetta="Completati" valore={completati.length} colore="green.7" />
        <CardRiepilogo etichetta="Scaduti" valore={scaduti.length} colore="red.7" />
      </SimpleGrid>

      <Card withBorder p="lg" radius="md">
        <Group justify="space-between" mb="sm">
          <Title order={4}>Corsi da completare o scaduti</Title>
          <Button component={Link} to="/miei-corsi" variant="subtle" size="xs">
            Vedi tutti
          </Button>
        </Group>

        {inSospeso.length === 0 ? (
          <Text size="sm" c="dimmed">
            Non hai corsi in sospeso o scaduti al momento.
          </Text>
        ) : (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Corso</Table.Th>
                <Table.Th>Categoria</Table.Th>
                <Table.Th>Scadenza</Table.Th>
                <Table.Th>Stato</Table.Th>
                <Table.Th></Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {inSospeso.map((item) => (
                <Table.Tr key={item.id}>
                  <Table.Td>{item.corso_titolo}</Table.Td>
                  <Table.Td>{item.corso_categoria}</Table.Td>
                  <Table.Td>{item.data_scadenza}</Table.Td>
                  <Table.Td>
                    <BadgeStato stato={item.stato} />
                  </Table.Td>
                  <Table.Td>
                    <Button
                      component={Link}
                      to={`/miei-corsi/${item.id}`}
                      size="xs"
                      variant="light"
                    >
                      Dettaglio
                    </Button>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </Stack>
  );
}
