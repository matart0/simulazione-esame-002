import { Badge } from '@mantine/core';

const COLORI_STATO = {
  Assegnato: 'blue',
  Completato: 'green',
  Scaduto: 'red',
  Annullato: 'gray',
};

export default function BadgeStato({ stato }) {
  return (
    <Badge color={COLORI_STATO[stato] || 'gray'} variant="light">
      {stato}
    </Badge>
  );
}
