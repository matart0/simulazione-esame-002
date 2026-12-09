import { Navigate, Route, Routes } from 'react-router-dom';
import LayoutPrincipale from './components/LayoutPrincipale';
import RottaProtetta from './components/RottaProtetta';
import CatalogoCorsi from './pages/CatalogoCorsi';
import Dashboard from './pages/Dashboard';
import DettaglioCorso from './pages/DettaglioCorso';
import GestioneAssegnazioni from './pages/GestioneAssegnazioni';
import Login from './pages/Login';
import MieiCorsi from './pages/MieiCorsi';
import Statistiche from './pages/Statistiche';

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
              <MieiCorsi />
            </RottaProtetta>
          }
        />
        <Route
          path="/miei-corsi/:id"
          element={
            <RottaProtetta ruoloRichiesto="dipendente">
              <DettaglioCorso />
            </RottaProtetta>
          }
        />

        <Route
          path="/corsi"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <CatalogoCorsi />
            </RottaProtetta>
          }
        />
        <Route
          path="/assegnazioni"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <GestioneAssegnazioni />
            </RottaProtetta>
          }
        />
        <Route
          path="/statistiche"
          element={
            <RottaProtetta ruoloRichiesto="referente">
              <Statistiche />
            </RottaProtetta>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
