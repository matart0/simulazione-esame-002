import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Modal,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { Link } from 'react-router-dom';
import { richiestaApi } from '../api';
import BadgeStato from '../components/BadgeStato';

const OPZIONI_STATO = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];

const OPZIONI_SCADENZA = [
  { value: 'scaduti', label: 'Scaduti' },
  { value: 'in_scadenza', label: 'In scadenza (7 giorni)' },
  { value: 'futuri', label: 'Non scaduti' },
];

export default function MieiCorsi() {
  const [assegnazioni, setAssegnazioni] = useState([]);
  const [categorieDisponibili, setCategorieDisponibili] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');

  const [vista, setVista] = useState('tutti');
  const [filtroStato, setFiltroStato] = useState(null);
  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [filtroScadenza, setFiltroScadenza] = useState(null);

  const [corsoDaCompletare, setCorsoDaCompletare] = useState(null);
  const [invioInCorso, setInvioInCorso] = useState(false);

  const caricaAssegnazioni = useCallback(async () => {
    setCaricamento(true);
    setErrore('');
    try {
      const parametri = new URLSearchParams();
      if (filtroStato) parametri.set('stato', filtroStato);
      if (filtroCategoria) parametri.set('categoria', filtroCategoria);
      if (filtroScadenza) parametri.set('scadenza', filtroScadenza);

      const query = parametri.toString();
      const dati = await richiestaApi(`/assegnazioni-corsi${query ? `?${query}` : ''}`);
      setAssegnazioni(dati);
      setCategorieDisponibili((precedenti) => {
        const unite = new Set([...precedenti, ...dati.map((a) => a.corso_categoria)]);
        return Array.from(unite).sort();
      });
    } catch (err) {
      setErrore(err.message || 'Errore nel caricamento dei tuoi corsi');
    } finally {
      setCaricamento(false);
    }
  }, [filtroStato, filtroCategoria, filtroScadenza]);

  useEffect(() => {
    caricaAssegnazioni();
  }, [caricaAssegnazioni]);

  function cambiaVista(nuovaVista) {
    setVista(nuovaVista);
    setFiltroStato(null);
  }

  function cambiaFiltroStato(nuovoStato) {
    setFiltroStato(nuovoStato);
    if (nuovoStato) {
      setVista('tutti');
    }
  }

  function azzeraFiltri() {
    setVista('tutti');
    setFiltroStato(null);
    setFiltroCategoria(null);
    setFiltroScadenza(null);
  }

  async function confermaCompletamento() {
    if (!corsoDaCompletare) return;
    setInvioInCorso(true);
    try {
      await richiestaApi(`/assegnazioni-corsi/${corsoDaCompletare.id}/completa`, {
        method: 'PUT',
      });
      notifications.show({
        color: 'green',
        title: 'Corso completato',
        message: `"${corsoDaCompletare.corso_titolo}" è stato segnato come completato.`,
      });
      setCorsoDaCompletare(null);
      await caricaAssegnazioni();
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Operazione non riuscita',
        message: err.message || 'Impossibile completare il corso',
      });
    } finally {
      setInvioInCorso(false);
    }
  }

  const assegnazioniVisibili = assegnazioni.filter((item) => {
    if (vista === 'aperti') {
      return item.stato === 'Assegnato' || item.stato === 'Scaduto';
    }
    if (vista === 'completati') {
      return item.stato === 'Completato';
    }
    return true;
  });

  const filtriAttivi =
    vista !== 'tutti' || Boolean(filtroStato || filtroCategoria || filtroScadenza);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="wrap">
        <div>
          <Title order={2}>I miei corsi</Title>
          <Text c="dimmed" size="sm">
            Consulta i percorsi formativi assegnati, controlla le scadenze e registra i completamenti.
          </Text>
        </div>

        <SegmentedControl
          value={vista}
          onChange={cambiaVista}
          data={[
            { value: 'tutti', label: 'Tutti' },
            { value: 'aperti', label: 'Da completare / scaduti' },
            { value: 'completati', label: 'Completati' },
          ]}
        />
      </Group>

      <Card withBorder p="md" radius="md">
        <SimpleGrid cols={{ base: 1, sm: 4 }} align="end">
          <Select
            label="Stato"
            placeholder="Tutti gli stati"
            clearable
            data={OPZIONI_STATO}
            value={filtroStato}
            onChange={cambiaFiltroStato}
          />
          <Select
            label="Categoria"
            placeholder="Tutte le categorie"
            clearable
            data={categorieDisponibili}
            value={filtroCategoria}
            onChange={setFiltroCategoria}
          />
          <Select
            label="Scadenza"
            placeholder="Tutte le scadenze"
            clearable
            data={OPZIONI_SCADENZA}
            value={filtroScadenza}
            onChange={setFiltroScadenza}
          />
          <Button variant="default" onClick={azzeraFiltri} disabled={!filtriAttivi}>
            Azzera filtri
          </Button>
        </SimpleGrid>
      </Card>

      {errore && (
        <Alert color="red" title="Errore">
          {errore}
        </Alert>
      )}

      <Card withBorder p="md" radius="md">
        {caricamento ? (
          <Center py="xl">
            <Loader />
          </Center>
        ) : assegnazioniVisibili.length === 0 ? (
          <Text size="sm" c="dimmed" py="md" ta="center">
            Nessun corso trovato con i filtri selezionati.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={780}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Corso</Table.Th>
                  <Table.Th>Categoria</Table.Th>
                  <Table.Th>Durata</Table.Th>
                  <Table.Th>Assegnazione</Table.Th>
                  <Table.Th>Scadenza</Table.Th>
                  <Table.Th>Stato</Table.Th>
                  <Table.Th>Completamento</Table.Th>
                  <Table.Th>Azioni</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {assegnazioniVisibili.map((item) => {
                  const completabile = item.stato === 'Assegnato' || item.stato === 'Scaduto';
                  return (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Text size="sm" fw={500}>
                            {item.corso_titolo}
                          </Text>
                          {item.corso_obbligatorio && (
                            <Badge color="orange" size="xs" variant="light">
                              Obbligatorio
                            </Badge>
                          )}
                        </Group>
                      </Table.Td>
                      <Table.Td>{item.corso_categoria}</Table.Td>
                      <Table.Td>{item.corso_durata_ore} h</Table.Td>
                      <Table.Td>{item.data_assegnazione}</Table.Td>
                      <Table.Td>{item.data_scadenza}</Table.Td>
                      <Table.Td>
                        <BadgeStato stato={item.stato} />
                      </Table.Td>
                      <Table.Td>{item.data_completamento || '—'}</Table.Td>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Button
                            component={Link}
                            to={`/miei-corsi/${item.id}`}
                            size="xs"
                            variant="light"
                          >
                            Dettaglio
                          </Button>
                          {completabile && (
                            <Button
                              size="xs"
                              color="green"
                              variant="light"
                              onClick={() => setCorsoDaCompletare(item)}
                            >
                              Completa
                            </Button>
                          )}
                        </Group>
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>

      <Modal
        opened={Boolean(corsoDaCompletare)}
        onClose={() => !invioInCorso && setCorsoDaCompletare(null)}
        title="Conferma completamento corso"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Vuoi segnare il corso <strong>{corsoDaCompletare?.corso_titolo}</strong> come
            completato?
          </Text>
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setCorsoDaCompletare(null)}
              disabled={invioInCorso}
            >
              Annulla
            </Button>
            <Button color="green" onClick={confermaCompletamento} loading={invioInCorso}>
              Conferma completamento
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
