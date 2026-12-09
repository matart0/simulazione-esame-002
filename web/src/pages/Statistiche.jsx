import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Progress,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { richiestaApi } from '../api';

export default function Statistiche() {
  const [righe, setRighe] = useState([]);
  const [categorieDisponibili, setCategorieDisponibili] = useState([]);
  const [dipendenti, setDipendenti] = useState([]);
  const [caricamento, setCaricamento] = useState(true);
  const [errore, setErrore] = useState('');

  const [mese, setMese] = useState('');
  const [daMese, setDaMese] = useState('');
  const [aMese, setAMese] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState(null);
  const [filtroDipendente, setFiltroDipendente] = useState(null);

  useEffect(() => {
    async function caricaRiferimenti() {
      try {
        const [listaCorsi, listaDipendenti] = await Promise.all([
          richiestaApi('/corsi'),
          richiestaApi('/utenti/dipendenti'),
        ]);
        const categorie = Array.from(new Set(listaCorsi.map((c) => c.categoria))).sort();
        setCategorieDisponibili(categorie);
        setDipendenti(listaDipendenti);
      } catch (err) {
        setErrore(err.message || 'Errore nel caricamento dei filtri');
      }
    }

    caricaRiferimenti();
  }, []);

  const caricaStatistiche = useCallback(async () => {
    setCaricamento(true);
    setErrore('');
    try {
      const parametri = new URLSearchParams();
      if (mese) parametri.set('mese', mese);
      if (daMese) parametri.set('da_mese', daMese);
      if (aMese) parametri.set('a_mese', aMese);
      if (filtroCategoria) parametri.set('categoria', filtroCategoria);
      if (filtroDipendente) parametri.set('dipendente_id', filtroDipendente);

      const query = parametri.toString();
      const dati = await richiestaApi(`/statistiche/academy${query ? `?${query}` : ''}`);
      setRighe(dati);
    } catch (err) {
      setErrore(err.message || 'Errore nel caricamento delle statistiche');
    } finally {
      setCaricamento(false);
    }
  }, [mese, daMese, aMese, filtroCategoria, filtroDipendente]);

  useEffect(() => {
    caricaStatistiche();
  }, [caricaStatistiche]);

  function cambiaMeseSingolo(valore) {
    setMese(valore);
    if (valore) {
      setDaMese('');
      setAMese('');
    }
  }

  function cambiaDaMese(valore) {
    setDaMese(valore);
    if (valore) setMese('');
  }

  function cambiaAMese(valore) {
    setAMese(valore);
    if (valore) setMese('');
  }

  function azzeraFiltri() {
    setMese('');
    setDaMese('');
    setAMese('');
    setFiltroCategoria(null);
    setFiltroDipendente(null);
  }

  const filtriAttivi = Boolean(
    mese || daMese || aMese || filtroCategoria || filtroDipendente
  );

  const totaleAssegnati = righe.reduce((acc, r) => acc + r.numero_assegnazioni, 0);
  const totaleCompletati = righe.reduce((acc, r) => acc + r.numero_completamenti, 0);
  const percentualeComplessiva =
    totaleAssegnati > 0 ? Math.round((totaleCompletati / totaleAssegnati) * 100) : 0;

  const opzioniDipendenti = dipendenti.map((d) => ({
    value: String(d.id),
    label: `${d.nome} ${d.cognome}`,
  }));

  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Riepilogo e statistiche</Title>
        <Text c="dimmed" size="sm">
          Andamento della formazione interna aggregato per mese e categoria
        </Text>
      </div>

      <Card withBorder p="md" radius="md">
        <SimpleGrid cols={{ base: 1, sm: 3, md: 6 }} align="end">
          <TextInput
            label="Mese"
            type="month"
            value={mese}
            onChange={(e) => cambiaMeseSingolo(e.target.value)}
          />
          <TextInput
            label="Da mese"
            type="month"
            value={daMese}
            onChange={(e) => cambiaDaMese(e.target.value)}
          />
          <TextInput
            label="A mese"
            type="month"
            value={aMese}
            onChange={(e) => cambiaAMese(e.target.value)}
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
            label="Dipendente"
            placeholder="Tutti"
            clearable
            searchable
            data={opzioniDipendenti}
            value={filtroDipendente}
            onChange={setFiltroDipendente}
          />
          <Button variant="default" onClick={azzeraFiltri} disabled={!filtriAttivi}>
            Azzera filtri
          </Button>
        </SimpleGrid>
      </Card>

      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <Card withBorder p="md" radius="md">
          <Text size="xs" fw={600} c="dimmed">
            Corsi assegnati
          </Text>
          <Title order={2} mt={4}>
            {totaleAssegnati}
          </Title>
        </Card>
        <Card withBorder p="md" radius="md">
          <Text size="xs" fw={600} c="dimmed">
            Corsi completati
          </Text>
          <Title order={2} c="green.7" mt={4}>
            {totaleCompletati}
          </Title>
        </Card>
        <Card withBorder p="md" radius="md">
          <Text size="xs" fw={600} c="dimmed">
            Percentuale complessiva
          </Text>
          <Title order={2} c="blue.7" mt={4}>
            {percentualeComplessiva}%
          </Title>
        </Card>
      </SimpleGrid>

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
        ) : righe.length === 0 ? (
          <Text size="sm" c="dimmed" py="md" ta="center">
            Nessun dato disponibile per i filtri selezionati.
          </Text>
        ) : (
          <Table.ScrollContainer minWidth={650}>
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Mese</Table.Th>
                  <Table.Th>Categoria</Table.Th>
                  <Table.Th>Corsi assegnati</Table.Th>
                  <Table.Th>Corsi completati</Table.Th>
                  <Table.Th>Percentuale di completamento</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {righe.map((riga) => (
                  <Table.Tr key={`${riga.mese}-${riga.categoria}`}>
                    <Table.Td>{riga.mese}</Table.Td>
                    <Table.Td>{riga.categoria}</Table.Td>
                    <Table.Td>{riga.numero_assegnazioni}</Table.Td>
                    <Table.Td>{riga.numero_completamenti}</Table.Td>
                    <Table.Td w={240}>
                      <Group gap="sm" wrap="nowrap">
                        <Progress
                          value={riga.percentuale_completamento}
                          size="sm"
                          style={{ flex: 1 }}
                          color={riga.percentuale_completamento >= 50 ? 'green' : 'blue'}
                        />
                        <Text size="sm" fw={500} w={55} ta="right">
                          {Math.round(riga.percentuale_completamento)}%
                        </Text>
                      </Group>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        )}
      </Card>
    </Stack>
  );
}

