import { useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Center,
  Container,
  Loader,
  PasswordInput,
  Select,
  Stack,
  Tabs,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { Navigate, useNavigate } from 'react-router-dom';
import { usaAuth } from '../contestoAuth';

export default function Login() {
  const { utente, caricamento, accedi, registrati } = usaAuth();
  const navigazione = useNavigate();

  const [schedaAttiva, setSchedaAttiva] = useState('accedi');
  const [errore, setErrore] = useState('');
  const [invioInCorso, setInvioInCorso] = useState(false);

  // Campi form accesso
  const [emailAccesso, setEmailAccesso] = useState('');
  const [passwordAccesso, setPasswordAccesso] = useState('');

  // Campi form registrazione
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [emailReg, setEmailReg] = useState('');
  const [passwordReg, setPasswordReg] = useState('');
  const [ruolo, setRuolo] = useState('dipendente');

  if (caricamento) {
    return (
      <Center h="100vh">
        <Loader />
      </Center>
    );
  }

  if (utente) {
    return <Navigate to="/dashboard" replace />;
  }

  function cambiaScheda(nuovaScheda) {
    setSchedaAttiva(nuovaScheda);
    setErrore('');
  }

  async function gestisciAccesso(evento) {
    evento.preventDefault();
    setErrore('');

    if (!emailAccesso.trim() || !passwordAccesso) {
      setErrore('Inserisci email e password');
      return;
    }

    setInvioInCorso(true);
    try {
      await accedi(emailAccesso.trim(), passwordAccesso);
      navigazione('/dashboard');
    } catch (err) {
      setErrore(err.message || 'Credenziali non valide');
    } finally {
      setInvioInCorso(false);
    }
  }

  async function gestisciRegistrazione(evento) {
    evento.preventDefault();
    setErrore('');

    if (!nome.trim() || !cognome.trim()) {
      setErrore('Nome e cognome sono obbligatori');
      return;
    }
    if (!emailReg.trim() || !emailReg.includes('@')) {
      setErrore('Inserisci un indirizzo email valido');
      return;
    }
    if (passwordReg.length < 6) {
      setErrore('La password deve avere almeno 6 caratteri');
      return;
    }

    setInvioInCorso(true);
    try {
      await registrati({
        nome: nome.trim(),
        cognome: cognome.trim(),
        email: emailReg.trim(),
        password: passwordReg,
        ruolo,
      });
      navigazione('/dashboard');
    } catch (err) {
      setErrore(err.message || 'Errore durante la registrazione');
    } finally {
      setInvioInCorso(false);
    }
  }

  return (
    <Container size="xs" py={60}>
      <Card withBorder shadow="sm" p="xl" radius="md">
        <Stack gap="md">
          <div>
            <Title order={2}>Academy Aziendale</Title>
            <Text size="sm" c="dimmed" mt={4}>
              Accedi per consultare e gestire i percorsi formativi interni.
            </Text>
          </div>

          {errore && (
            <Alert color="red" title="Attenzione">
              {errore}
            </Alert>
          )}

          <Tabs value={schedaAttiva} onChange={cambiaScheda}>
            <Tabs.List grow mb="md">
              <Tabs.Tab value="accedi">Accedi</Tabs.Tab>
              <Tabs.Tab value="registrati">Registrati</Tabs.Tab>
            </Tabs.List>

            <Tabs.Panel value="accedi">
              <form onSubmit={gestisciAccesso}>
                <Stack gap="sm">
                  <TextInput
                    label="Email"
                    placeholder="nome@academy.it"
                    type="email"
                    required
                    value={emailAccesso}
                    onChange={(e) => setEmailAccesso(e.target.value)}
                  />
                  <PasswordInput
                    label="Password"
                    placeholder="Inserisci la password"
                    required
                    value={passwordAccesso}
                    onChange={(e) => setPasswordAccesso(e.target.value)}
                  />
                  <Button type="submit" fullWidth mt="xs" loading={invioInCorso}>
                    Accedi
                  </Button>
                </Stack>
              </form>
            </Tabs.Panel>

            <Tabs.Panel value="registrati">
              <form onSubmit={gestisciRegistrazione}>
                <Stack gap="sm">
                  <TextInput
                    label="Nome"
                    placeholder="Mario"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                  <TextInput
                    label="Cognome"
                    placeholder="Rossi"
                    required
                    value={cognome}
                    onChange={(e) => setCognome(e.target.value)}
                  />
                  <TextInput
                    label="Email"
                    placeholder="mario.rossi@academy.it"
                    type="email"
                    required
                    value={emailReg}
                    onChange={(e) => setEmailReg(e.target.value)}
                  />
                  <PasswordInput
                    label="Password"
                    placeholder="Almeno 6 caratteri"
                    required
                    value={passwordReg}
                    onChange={(e) => setPasswordReg(e.target.value)}
                  />
                  <Select
                    label="Ruolo"
                    data={[
                      { value: 'dipendente', label: 'Dipendente' },
                      { value: 'referente', label: 'Referente Academy' },
                    ]}
                    value={ruolo}
                    onChange={(valore) => setRuolo(valore || 'dipendente')}
                    allowDeselect={false}
                  />
                  <Button type="submit" fullWidth mt="xs" loading={invioInCorso}>
                    Crea account
                  </Button>
                </Stack>
              </form>
            </Tabs.Panel>
          </Tabs>
        </Stack>
      </Card>
    </Container>
  );
}
