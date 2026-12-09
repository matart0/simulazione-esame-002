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
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Table,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { richiestaApi } from '../api';

const STATO_INIZIALE_FORM = {
  titolo: '',
  descrizione: '',
  categoria: '',
  durata_ore: 2,
  obbligatorio: false,
  attivo: true,
};

export default function CatalogoCorsi() {
  const [corsi, setCorsi] = useState([]);
  const [categorieDisponibili, setCategorieDisponibili] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');

  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [filtroAttivo, setFiltroAttivo] = useState(null);

  const [modaleFormAperta, setModaleFormAperta] = useState(false);
  const [corsoInModifica, setCorsoInModifica] = useState(null);
  const [form, setForm] = useState(STATO_INIZIALE_FORM);
  const [erroreForm, setErroreForm] = useState('');
  const [salvataggioInCorso, setSalvataggioInCorso] = useState(false);

  const [corsoDaEliminare, setCorsoDaEliminare] = useState(null);
  const [eliminazioneInCorso, setEliminazioneInCorso] = useState(false);

  const caricaCorsi = useCallback(async () => {
    setCaricamento(true);
    setErrore('');
    try {
      const parametri = new URLSearchParams();
      if (filtroCategoria) parametri.set('categoria', filtroCategoria);
      if (filtroAttivo) parametri.set('attivo', filtroAttivo);

      const query = parametri.toString();
      const dati = await richiestaApi(`/corsi${query ? `?${query}` : ''}`);
      setCorsi(dati);
      setCategorieDisponibili((precedenti) => {
        const unite = new Set([...precedenti, ...dati.map((c) => c.categoria)]);
        return Array.from(unite).sort();
      });
    } catch (err) {
      setErrore(err.message || 'Errore nel caricamento del catalogo corsi');
    } finally {
      setCaricamento(false);
    }
  }, [filtroCategoria, filtroAttivo]);

  useEffect(() => {
    caricaCorsi();
  }, [caricaCorsi]);

  function apriNuovoCorso() {
    setCorsoInModifica(null);
    setForm(STATO_INIZIALE_FORM);
    setErroreForm('');
    setModaleFormAperta(true);
  }

  function apriModificaCorso(corso) {
    setCorsoInModifica(corso);
    setForm({
      titolo: corso.titolo,
      descrizione: corso.descrizione || '',
      categoria: corso.categoria,
      durata_ore: corso.durata_ore,
      obbligatorio: corso.obbligatorio,
      attivo: corso.attivo,
    });
    setErroreForm('');
    setModaleFormAperta(true);
  }

  async function salvaCorso(evento) {
    evento.preventDefault();
    setErroreForm('');

    if (!form.titolo.trim()) {
      setErroreForm('Il titolo del corso è obbligatorio');
      return;
    }
    if (!form.categoria.trim()) {
      setErroreForm('La categoria del corso è obbligatoria');
      return;
    }
    const durata = Number(form.durata_ore);
    if (!Number.isFinite(durata) || durata <= 0) {
      setErroreForm('La durata prevista deve essere maggiore di zero');
      return;
    }

    setSalvataggioInCorso(true);
    try {
      const corpo = {
        titolo: form.titolo.trim(),
        descrizione: form.descrizione.trim(),
        categoria: form.categoria.trim(),
        durata_ore: durata,
        obbligatorio: form.obbligatorio,
        attivo: form.attivo,
      };

      if (corsoInModifica) {
        await richiestaApi(`/corsi/${corsoInModifica.id}`, {
          method: 'PUT',
          body: JSON.stringify(corpo),
        });
        notifications.show({
          color: 'green',
          title: 'Corso aggiornato',
          message: `Le modifiche a "${corpo.titolo}" sono state salvate.`,
        });
      } else {
        await richiestaApi('/corsi', {
          method: 'POST',
          body: JSON.stringify(corpo),
        });
        notifications.show({
          color: 'green',
          title: 'Corso creato',
          message: `Il corso "${corpo.titolo}" è stato aggiunto al catalogo.`,
        });
      }

      setModaleFormAperta(false);
      await caricaCorsi();
    } catch (err) {
      setErroreForm(err.message || 'Errore durante il salvataggio del corso');
    } finally {
      setSalvataggioInCorso(false);
    }
  }

  async function disattivaCorso(corso) {
    try {
      await richiestaApi(`/corsi/${corso.id}/disattiva`, { method: 'PUT' });
      notifications.show({
        color: 'blue',
        title: 'Corso disattivato',
        message: `"${corso.titolo}" non sarà più proposto per nuove assegnazioni.`,
      });
      await caricaCorsi();
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Operazione non riuscita',
        message: err.message || 'Impossibile disattivare il corso',
      });
    }
  }

  async function confermaEliminazione() {
    if (!corsoDaEliminare) return;
    setEliminazioneInCorso(true);
    try {
      await richiestaApi(`/corsi/${corsoDaEliminare.id}`, { method: 'DELETE' });
      notifications.show({
        color: 'green',
        title: 'Corso eliminato',
        message: `"${corsoDaEliminare.titolo}" è stato eliminato dal catalogo.`,
      });
      setCorsoDaEliminare(null);
      await caricaCorsi();
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Eliminazione non consentita',
        message: err.message || 'Impossibile eliminare il corso',
      });
      setCorsoDaEliminare(null);
    } finally {
      setEliminazioneInCorso(false);
    }
  }

  function azzeraFiltri() {
    setFiltroCategoria(null);
    setFiltroAttivo(null);
  }

  const filtriAttivi = Boolean(filtroCategoria || filtroAttivo);

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="wrap">
        <div>
          <Title order={2}>Catalogo corsi</Title>
          <Text c="dimmed" size="sm">
            Gestisci i corsi interni disponibili per le assegnazioni formative.
          </Text>
        </div>
        <Button onClick={apriNuovoCorso}>Nuovo corso</Button>
      </Group>

      <Card withBorder p="md" radius="md">
        <SimpleGrid cols={{ base: 1, sm: 3 }} align="end">
          <Select
            label="Categoria"
            placeholder="Tutte le categorie"
            clearable
            data={categorieDisponibili}
            value={filtroCategoria}
            onChange={setFiltroCategoria}
          />
          <Select
            label="Stato del corso"
            placeholder="Tutti"
            clearable
            data={[
              { value: 'true', label: 'Attivo' },
              { value: 'false', label: 'Non attivo' },
            ]}
            value={filtroAttivo}
            onChange={setFiltroAttivo}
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
        ) : corsi.length === 0 ? (
          <Text size="sm" c="dimmed" py="md" ta="center">
            Nessun corso trovato con i filtri selezionati.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={850}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Titolo e descrizione</Table.Th>
                  <Table.Th>Categoria</Table.Th>
                  <Table.Th>Durata</Table.Th>
                  <Table.Th>Obbligatorietà</Table.Th>
                  <Table.Th>Stato</Table.Th>
                  <Table.Th>Assegnazioni</Table.Th>
                  <Table.Th>Azioni</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {corsi.map((corso) => (
                  <Table.Tr key={corso.id}>
                    <Table.Td maw={300}>
                      <Text size="sm" fw={500}>
                        {corso.titolo}
                      </Text>
                      {corso.descrizione && (
                        <Text size="xs" c="dimmed" lineClamp={2}>
                          {corso.descrizione}
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>{corso.categoria}</Table.Td>
                    <Table.Td>{corso.durata_ore} h</Table.Td>
                    <Table.Td>
                      <Badge
                        color={corso.obbligatorio ? 'orange' : 'gray'}
                        variant="light"
                      >
                        {corso.obbligatorio ? 'Obbligatorio' : 'Facoltativo'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Badge color={corso.attivo ? 'green' : 'gray'} variant="light">
                        {corso.attivo ? 'Attivo' : 'Non attivo'}
                      </Badge>
                    </Table.Td>
                    <Table.Td>{corso.numero_assegnazioni}</Table.Td>
                    <Table.Td>
                      <Group gap="xs" wrap="nowrap">
                        <Button
                          size="xs"
                          variant="light"
                          onClick={() => apriModificaCorso(corso)}
                        >
                          Modifica
                        </Button>
                        {corso.attivo && (
                          <Button
                            size="xs"
                            color="yellow"
                            variant="light"
                            onClick={() => disattivaCorso(corso)}
                          >
                            Disattiva
                          </Button>
                        )}
                        <Button
                          size="xs"
                          color="red"
                          variant="light"
                          onClick={() => setCorsoDaEliminare(corso)}
                        >
                          Elimina
                        </Button>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>

      <Modal
        opened={modaleFormAperta}
        onClose={() => !salvataggioInCorso && setModaleFormAperta(false)}
        title={corsoInModifica ? 'Modifica corso' : 'Nuovo corso'}
        centered
      >
        <form onSubmit={salvaCorso}>
          <Stack gap="sm">
            {erroreForm && (
              <Alert color="red" title="Controlla i dati">
                {erroreForm}
              </Alert>
            )}

            <TextInput
              label="Titolo"
              placeholder="Es. Sicurezza sul lavoro"
              required
              value={form.titolo}
              onChange={(e) => setForm({ ...form, titolo: e.target.value })}
            />
            <Textarea
              label="Descrizione"
              placeholder="Breve descrizione dei contenuti del corso"
              minRows={3}
              value={form.descrizione}
              onChange={(e) => setForm({ ...form, descrizione: e.target.value })}
            />
            <TextInput
              label="Categoria"
              placeholder="Es. Sicurezza, Tecnologia, Compliance, Soft skills"
              required
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            />
            <NumberInput
              label="Durata prevista (ore)"
              required
              min={0.5}
              step={0.5}
              value={form.durata_ore}
              onChange={(valore) => setForm({ ...form, durata_ore: valore })}
            />
            <Switch
              label="Corso obbligatorio"
              checked={form.obbligatorio}
              onChange={(e) => setForm({ ...form, obbligatorio: e.currentTarget.checked })}
            />
            <Switch
              label="Corso attivo (disponibile per nuove assegnazioni)"
              checked={form.attivo}
              onChange={(e) => setForm({ ...form, attivo: e.currentTarget.checked })}
            />

            <Group justify="flex-end" mt="sm">
              <Button
                variant="default"
                onClick={() => setModaleFormAperta(false)}
                disabled={salvataggioInCorso}
              >
                Annulla
              </Button>
              <Button type="submit" loading={salvataggioInCorso}>
                {corsoInModifica ? 'Salva modifiche' : 'Crea corso'}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <Modal
        opened={Boolean(corsoDaEliminare)}
        onClose={() => !eliminazioneInCorso && setCorsoDaEliminare(null)}
        title="Conferma eliminazione corso"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Vuoi eliminare il corso <strong>{corsoDaEliminare?.titolo}</strong>?
          </Text>
          {corsoDaEliminare?.numero_assegnazioni > 0 && (
            <Alert color="yellow" title="Corso con assegnazioni collegate">
              Questo corso ha {corsoDaEliminare.numero_assegnazioni} assegnazioni collegate:
              il server impedirà l&apos;eliminazione. Puoi invece disattivarlo.
            </Alert>
          )}
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setCorsoDaEliminare(null)}
              disabled={eliminazioneInCorso}
            >
              Annulla
            </Button>
            <Button
              color="red"
              onClick={confermaEliminazione}
              loading={eliminazioneInCorso}
            >
              Elimina
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
