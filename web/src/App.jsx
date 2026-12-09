import { Card, Text, Title } from '@mantine/core';
import { Navigate, Route, Routes } from 'react-router-dom';
import LayoutPrincipale from './components/LayoutPrincipale';
import RottaProtetta from './components/RottaProtetta';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';

function SegnapostoSezione({ titolo, fase }) {
  return (
    <Card withBorder p="lg" radius="md">
      <Title order={3}>{titolo}</Title>
      <Text c="dimmed" size="sm" mt="xs">
        Sezione prevista nella {fase}.
      </Text>
    </Card>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RottaProtetta>
            <LayoutPrincipale />
          </RottaProtetta>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/miei-corsi"
          element={
            <RottaProtetta ruoloRichiesto="dipendente">
              <SegnapostoSezione titolo="I miei corsi" fase="Fase 4" />
            </RottaProtetta>
          }
        />
        <Route
          path="/miei-corsi/:id"
          element={
            <RottaProtetta ruoloRichiesto="dipendente">
              <SegnapostoSezione titolo="Dettaglio corso assegnato" fase="Fase 4" />
            </RottaProtetta>
          }
        />

        <Route
          path="/corsi"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <SegnapostoSezione titolo="Catalogo corsi" fase="Fase 5" />
            </RottaProtetta>
          }
        />
        <Route
          path="/assegnazioni"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <SegnapostoSezione titolo="Gestione assegnazioni" fase="Fase 5" />
            </RottaProtetta>
          }
        />
        <Route
          path="/statistiche"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <SegnapostoSezione titolo="Riepilogo e statistiche" fase="Fase 5" />
            </RottaProtetta>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
