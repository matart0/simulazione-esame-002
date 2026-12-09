import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { richiestaApi } from '../api';
import BadgeStato from '../components/BadgeStato';

const OPZIONI_STATO = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];

function dataOggi() {
  const oggi = new Date();
  const anno = oggi.getFullYear();
  const mese = String(oggi.getMonth() + 1).padStart(2, '0');
  const giorno = String(oggi.getDate()).padStart(2, '0');
  return `${anno}-${mese}-${giorno}`;
}

export default function GestioneAssegnazioni() {
  const [assegnazioni, setAssegnazioni] = useState([]);
  const [corsi, setCorsi] = useState([]);
  const [dipendenti, setDipendenti] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');

  const [filtroDipendente, setFiltroDipendente] = useState(null);
  const [filtroCorso, setFiltroCorso] = useState(null);
  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [filtroStato, setFiltroStato] = useState(null);

  const [modaleNuovaAperta, setModaleNuovaAperta] = useState(false);
  const [formNuova, setFormNuova] = useState({
    dipendente_id: null,
    corso_id: null,
    data_assegnazione: dataOggi(),
    data_scadenza: '',
  });
  const [erroreNuova, setErroreNuova] = useState('');
  const [salvataggioNuova, setSalvataggioNuova] = useState(false);

  const [assegnazioneInModifica, setAssegnazioneInModifica] = useState(null);
  const [formModifica, setFormModifica] = useState({
    data_assegnazione: '',
    data_scadenza: '',
    stato: 'Assegnato',
    data_completamento: '',
  });
  const [erroreModifica, setErroreModifica] = useState('');
  const [salvataggioModifica, setSalvataggioModifica] = useState(false);

  const [assegnazioneDaAnnullare, setAssegnazioneDaAnnullare] = useState(null);
  const [annullamentoInCorso, setAnnullamentoInCorso] = useState(false);

  // Carica dipendenti e catalogo corsi per popolare tendine e filtri
  useEffect(() => {
    async function caricaRiferimenti() {
      try {
        const [listaDipendenti, listaCorsi] = await Promise.all([
          richiestaApi('/utenti/dipendenti'),
          richiestaApi('/corsi'),
        ]);
        setDipendenti(listaDipendenti);
        setCorsi(listaCorsi);
      } catch (err) {
        setErrore(err.message || 'Errore nel caricamento dei dati di supporto');
      }
    }

    caricaRiferimenti();
  }, []);

  const caricaAssegnazioni = useCallback(async () => {
    setCaricamento(true);
    setErrore('');
    try {
      const parametri = new URLSearchParams();
      if (filtroDipendente) parametri.set('dipendente_id', filtroDipendente);
      if (filtroCorso) parametri.set('corso_id', filtroCorso);
      if (filtroCategoria) parametri.set('categoria', filtroCategoria);
      if (filtroStato) parametri.set('stato', filtroStato);

      const query = parametri.toString();
      const dati = await richiestaApi(`/assegnazioni-corsi${query ? `?${query}` : ''}`);
      setAssegnazioni(dati);
    } catch (err) {
      setErrore(err.message || 'Errore nel caricamento delle assegnazioni');
    } finally {
      setCaricamento(false);
    }
  }, [filtroDipendente, filtroCorso, filtroCategoria, filtroStato]);

  useEffect(() => {
    caricaAssegnazioni();
  }, [caricaAssegnazioni]);

  const opzioniDipendenti = dipendenti.map((d) => ({
    value: String(d.id),
    label: `${d.nome} ${d.cognome} (${d.email})`,
  }));

  const opzioniTuttiCorsi = corsi.map((c) => ({
    value: String(c.id),
    label: c.attivo ? c.titolo : `${c.titolo} (non attivo)`,
  }));

  // Solo i corsi attivi possono essere proposti per nuove assegnazioni
  const opzioniCorsiAttivi = corsi
    .filter((c) => c.attivo)
    .map((c) => ({
      value: String(c.id),
      label: `${c.titolo} (${c.categoria})`,
    }));

  const categorieDisponibili = Array.from(new Set(corsi.map((c) => c.categoria))).sort();

  function apriNuovaAssegnazione() {
    setFormNuova({
      dipendente_id: null,
      corso_id: null,
      data_assegnazione: dataOggi(),
      data_scadenza: '',
    });
    setErroreNuova('');
    setModaleNuovaAperta(true);
  }

  async function creaAssegnazione(evento) {
    evento.preventDefault();
    setErroreNuova('');

    if (!formNuova.dipendente_id) {
      setErroreNuova('Seleziona un dipendente');
      return;
    }
    if (!formNuova.corso_id) {
      setErroreNuova('Seleziona un corso attivo');
      return;
    }
    if (!formNuova.data_assegnazione || !formNuova.data_scadenza) {
      setErroreNuova('Inserisci sia la data di assegnazione sia la data di scadenza');
      return;
    }
    if (formNuova.data_scadenza < formNuova.data_assegnazione) {
      setErroreNuova('La data di scadenza non può essere precedente alla data di assegnazione');
      return;
    }

    setSalvataggioNuova(true);
    try {
      await richiestaApi('/assegnazioni-corsi', {
        method: 'POST',
        body: JSON.stringify({
          dipendente_id: Number(formNuova.dipendente_id),
          corso_id: Number(formNuova.corso_id),
          data_assegnazione: formNuova.data_assegnazione,
          data_scadenza: formNuova.data_scadenza,
        }),
      });
      notifications.show({
        color: 'green',
        title: 'Assegnazione creata',
        message: 'Il corso è stato assegnato al dipendente.',
      });
      setModaleNuovaAperta(false);
      await caricaAssegnazioni();
    } catch (err) {
      setErroreNuova(err.message || 'Errore nella creazione della assegnazione');
    } finally {
      setSalvataggioNuova(false);
    }
  }

  function apriModificaAssegnazione(item) {
    setAssegnazioneInModifica(item);
    setFormModifica({
      data_assegnazione: item.data_assegnazione,
      data_scadenza: item.data_scadenza,
      stato: item.stato,
      data_completamento: item.data_completamento || '',
    });
    setErroreModifica('');
  }

  async function salvaModifica(evento) {
    evento.preventDefault();
    if (!assegnazioneInModifica) return;
    setErroreModifica('');

    if (!formModifica.data_assegnazione || !formModifica.data_scadenza) {
      setErroreModifica('Data di assegnazione e data di scadenza sono obbligatorie');
      return;
    }
    if (formModifica.data_scadenza < formModifica.data_assegnazione) {
      setErroreModifica('La data di scadenza non può essere precedente alla data di assegnazione');
      return;
    }
    if (
      formModifica.stato === 'Completato' &&
      formModifica.data_completamento &&
      formModifica.data_completamento < formModifica.data_assegnazione
    ) {
      setErroreModifica(
        'La data di completamento non può essere precedente alla data di assegnazione'
      );
      return;
    }

    setSalvataggioModifica(true);
    try {
      await richiestaApi(`/assegnazioni-corsi/${assegnazioneInModifica.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          data_assegnazione: formModifica.data_assegnazione,
          data_scadenza: formModifica.data_scadenza,
          stato: formModifica.stato,
          data_completamento:
            formModifica.stato === 'Completato'
              ? formModifica.data_completamento || null
              : null,
        }),
      });
      notifications.show({
        color: 'green',
        title: 'Assegnazione aggiornata',
        message: 'Le modifiche sono state salvate correttamente.',
      });
      setAssegnazioneInModifica(null);
      await caricaAssegnazioni();
    } catch (err) {
      setErroreModifica(err.message || 'Errore durante la modifica');
    } finally {
      setSalvataggioModifica(false);
    }
  }

  async function confermaAnnullamento() {
    if (!assegnazioneDaAnnullare) return;
    setAnnullamentoInCorso(true);
    try {
      await richiestaApi(`/assegnazioni-corsi/${assegnazioneDaAnnullare.id}/annulla`, {
        method: 'PUT',
      });
      notifications.show({
        color: 'blue',
        title: 'Assegnazione annullata',
        message: 'L\'assegnazione è stata segnata come annullata.',
      });
      setAssegnazioneDaAnnullare(null);
      await caricaAssegnazioni();
    } catch (err) {
      notifications.show({
        color: 'red',
        title: 'Operazione non riuscita',
        message: err.message || 'Impossibile annullare la assegnazione',
      });
      setAssegnazioneDaAnnullare(null);
    } finally {
      setAnnullamentoInCorso(false);
    }
  }

  function azzeraFiltri() {
    setFiltroDipendente(null);
    setFiltroCorso(null);
    setFiltroCategoria(null);
    setFiltroStato(null);
  }

  const filtriAttivi = Boolean(
    filtroDipendente || filtroCorso || filtroCategoria || filtroStato
  );

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="center" wrap="wrap">
        <div>
          <Title order={2}>Gestione assegnazioni</Title>
          <Text c="dimmed" size="sm">
            Assegna corsi ai dipendenti e monitora scadenze, modifiche e annullamenti.
          </Text>
        </div>
        <Button onClick={apriNuovaAssegnazione}>Nuova assegnazione</Button>
      </Group>

      <Card withBorder p="md" radius="md">
        <SimpleGrid cols={{ base: 1, sm: 2, md: 5 }} align="end">
          <Select
            label="Dipendente"
            placeholder="Tutti"
            clearable
            searchable
            data={opzioniDipendenti}
            value={filtroDipendente}
            onChange={setFiltroDipendente}
          />
          <Select
            label="Corso"
            placeholder="Tutti"
            clearable
            searchable
            data={opzioniTuttiCorsi}
            value={filtroCorso}
            onChange={setFiltroCorso}
          />
          <Select
            label="Categoria"
            placeholder="Tutte"
            clearable
            data={categorieDisponibili}
            value={filtroCategoria}
            onChange={setFiltroCategoria}
          />
          <Select
            label="Stato"
            placeholder="Tutti"
            clearable
            data={OPZIONI_STATO}
            value={filtroStato}
            onChange={setFiltroStato}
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
        ) : assegnazioni.length === 0 ? (
          <Text size="sm" c="dimmed" py="md" ta="center">
            Nessuna assegnazione trovata con i filtri selezionati.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={880}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Dipendente</Table.Th>
                  <Table.Th>Corso</Table.Th>
                  <Table.Th>Assegnazione</Table.Th>
                  <Table.Th>Scadenza</Table.Th>
                  <Table.Th>Stato</Table.Th>
                  <Table.Th>Completamento</Table.Th>
                  <Table.Th>Azioni</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {assegnazioni.map((item) => {
                  const annullabile =
                    item.stato !== 'Completato' && item.stato !== 'Annullato';
                  return (
                    <Table.Tr key={item.id}>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {item.dipendente_nome} {item.dipendente_cognome}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {item.dipendente_email}
                        </Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" fw={500}>
                          {item.corso_titolo}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {item.corso_categoria}
                        </Text>
                      </Table.Td>
                      <Table.Td>{item.data_assegnazione}</Table.Td>
                      <Table.Td>{item.data_scadenza}</Table.Td>
                      <Table.Td>
                        <BadgeStato stato={item.stato} />
                      </Table.Td>
                      <Table.Td>{item.data_completamento || '—'}</Table.Td>
                      <Table.Td>
                        <Group gap="xs" wrap="nowrap">
                          <Button
                            size="xs"
                            variant="light"
                            onClick={() => apriModificaAssegnazione(item)}
                          >
                            Modifica
                          </Button>
                          {annullabile && (
                            <Button
                              size="xs"
                              color="red"
                              variant="light"
                              onClick={() => setAssegnazioneDaAnnullare(item)}
                            >
                              Annulla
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
        opened={modaleNuovaAperta}
        onClose={() => !salvataggioNuova && setModaleNuovaAperta(false)}
        title="Nuova assegnazione"
        centered
      >
        <form onSubmit={creaAssegnazione}>
          <Stack gap="sm">
            {erroreNuova && (
              <Alert color="red" title="Controlla i dati">
                {erroreNuova}
              </Alert>
            )}

            <Select
              label="Dipendente"
              placeholder="Seleziona un dipendente"
              searchable
              required
              data={opzioniDipendenti}
              value={formNuova.dipendente_id}
              onChange={(valore) => setFormNuova({ ...formNuova, dipendente_id: valore })}
            />

            <Select
              label="Corso (solo corsi attivi)"
              placeholder="Seleziona un corso"
              searchable
              required
              data={opzioniCorsiAttivi}
              value={formNuova.corso_id}
              onChange={(valore) => setFormNuova({ ...formNuova, corso_id: valore })}
              nothingFoundMessage="Nessun corso attivo disponibile"
            />

            {opzioniCorsiAttivi.length === 0 && (
              <Text size="xs" c="red">
                Nessun corso attivo disponibile per nuove assegnazioni.
              </Text>
            )}

            <TextInput
              label="Data di assegnazione"
              type="date"
              required
              value={formNuova.data_assegnazione}
              onChange={(e) =>
                setFormNuova({ ...formNuova, data_assegnazione: e.target.value })
              }
            />
            <TextInput
              label="Data di scadenza"
              type="date"
              required
              value={formNuova.data_scadenza}
              onChange={(e) => setFormNuova({ ...formNuova, data_scadenza: e.target.value })}
            />

            <Group justify="flex-end" mt="sm">
              <Button
                variant="default"
                onClick={() => setModaleNuovaAperta(false)}
                disabled={salvataggioNuova}
              >
                Annulla
              </Button>
              <Button
                type="submit"
                loading={salvataggioNuova}
                disabled={opzioniCorsiAttivi.length === 0}
              >
                Assegna corso
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <Modal
        opened={Boolean(assegnazioneInModifica)}
        onClose={() => !salvataggioModifica && setAssegnazioneInModifica(null)}
        title="Modifica assegnazione"
        centered
      >
        <form onSubmit={salvaModifica}>
          <Stack gap="sm">
            {assegnazioneInModifica && (
              <Text size="sm" c="dimmed">
                {assegnazioneInModifica.dipendente_nome}{' '}
                {assegnazioneInModifica.dipendente_cognome} —{' '}
                {assegnazioneInModifica.corso_titolo}
              </Text>
            )}

            {erroreModifica && (
              <Alert color="red" title="Controlla i dati">
                {erroreModifica}
              </Alert>
            )}

            <TextInput
              label="Data di assegnazione"
              type="date"
              required
              value={formModifica.data_assegnazione}
              onChange={(e) =>
                setFormModifica({ ...formModifica, data_assegnazione: e.target.value })
              }
            />
            <TextInput
              label="Data di scadenza"
              type="date"
              required
              value={formModifica.data_scadenza}
              onChange={(e) =>
                setFormModifica({ ...formModifica, data_scadenza: e.target.value })
              }
            />
            <Select
              label="Stato"
              data={OPZIONI_STATO}
              allowDeselect={false}
              value={formModifica.stato}
              onChange={(valore) =>
                setFormModifica({
                  ...formModifica,
                  stato: valore || 'Assegnato',
                })
              }
            />
            {formModifica.stato === 'Completato' && (
              <TextInput
                label="Data di completamento (lascia vuoto per data odierna)"
                type="date"
                value={formModifica.data_completamento}
                onChange={(e) =>
                  setFormModifica({ ...formModifica, data_completamento: e.target.value })
                }
              />
            )}

            <Group justify="flex-end" mt="sm">
              <Button
                variant="default"
                onClick={() => setAssegnazioneInModifica(null)}
                disabled={salvataggioModifica}
              >
                Chiudi
              </Button>
              <Button type="submit" loading={salvataggioModifica}>
                Salva modifiche
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>

      <Modal
        opened={Boolean(assegnazioneDaAnnullare)}
        onClose={() => !annullamentoInCorso && setAssegnazioneDaAnnullare(null)}
        title="Conferma annullamento assegnazione"
        centered
      >
        <Stack gap="md">
          <Text size="sm">
            Vuoi annullare il corso <strong>{assegnazioneDaAnnullare?.corso_titolo}</strong>{' '}
            assegnato a{' '}
            <strong>
              {assegnazioneDaAnnullare?.dipendente_nome}{' '}
              {assegnazioneDaAnnullare?.dipendente_cognome}
            </strong>
            ?
          </Text>
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={() => setAssegnazioneDaAnnullare(null)}
              disabled={annullamentoInCorso}
            >
              Indietro
            </Button>
            <Button
              color="red"
              onClick={confermaAnnullamento}
              loading={annullamentoInCorso}
            >
              Conferma annullamento
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

