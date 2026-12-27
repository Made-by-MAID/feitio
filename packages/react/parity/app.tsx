import { type ReactElement, useRef, useState } from 'react';
import {
  Button,
  DateInput,
  DateRangeInput,
  Dialog,
  FilterField,
  Menu,
  Notice,
  NumberInput,
  OtpField,
  Radios,
  ScheduleCalendar,
  SegmentedControl,
  StatusOverlay,
  Switch,
  Textarea,
  TimeInput,
  useNotices,
} from '../src/index.ts';

/** The page the browser test drives: one of each component that has a behavior. */
export function App(): ReactElement {
  const [view, setView] = useState('Lista');
  const [state, setState] = useState<'ok' | undefined>(undefined);
  const [moved, setMoved] = useState('');
  const [day, setDay] = useState('');
  const [range, setRange] = useState('');
  const [amount, setAmount] = useState('');
  const [code, setCode] = useState('');
  const [text, setText] = useState('');
  const saved = useRef<HTMLDivElement>(null);
  const { show } = useNotices();
  return (
    <main id="content">
      <h1>Feitio React</h1>
      <Menu
        id="lang"
        label="PT"
        items={[
          { text: 'Português', href: '#pt', current: true },
          { text: 'English', href: '#en' },
          { text: 'Español', href: '#es' },
        ]}
      />
      <Switch label="Avisos" />
      <SegmentedControl
        label="Vista"
        options={['Lista', 'Grade']}
        value={view}
        onChange={setView}
      />
      <p id="view">{view}</p>
      <TimeInput cycle="12" />
      <Notice title="Fechável" close id="closable" />
      <Notice title="Salvo" status="ok" timeout={60000} hidden id="saved" ref={saved} />
      <Button id="show" onClick={() => saved.current && show(saved.current)}>
        Mostrar aviso
      </Button>
      <Button data-open-dialog="erase">Apagar tudo</Button>
      <Dialog
        id="erase"
        title="Apagar tudo?"
        action="Apagar"
        danger
        confirmWord={{ word: 'APAGAR', label: 'Digite APAGAR' }}
      >
        Não tem volta.
      </Dialog>
      <Textarea id="post" limit={5} aria-label="Post" />
      <FilterField id="filter" list="fruits" label="Filtrar" />
      <ul id="fruits">
        <li data-search="maçã">Maçã</li>
        <li data-search="banana">Banana</li>
        <li data-search="manga">Manga</li>
      </ul>
      <DateInput id="publish" min="2026-12-13" today="2026-12-13" onChange={setDay} />
      <p id="day">{day}</p>
      <DateRangeInput
        id="period"
        today="2026-12-13"
        onChange={(r) => setRange(`${r.from}..${r.to}`)}
      />
      <p id="range">{range}</p>
      <NumberInput id="amount" decimals={2} prefix="R$" onChange={(v) => setAmount(String(v))} />
      <p id="amount-value">{amount}</p>
      <OtpField id="code" autoSubmit={false} onComplete={setCode} />
      <p id="code-value">{code}</p>
      <Radios
        legend="Texto"
        name="texto"
        appearance="card"
        layout="row"
        onChange={setText}
        options={[
          {
            value: 'b',
            label: 'Texto B',
            text: 'Quando meu agente vivia numa VM.',
            followUp: {
              legend: 'Os títulos',
              name: 'titulo-b',
              options: ['Um', 'Dois'],
              pickLabel: 'Escolher o texto B',
            },
          },
        ]}
      />
      <p id="text-value">{text}</p>
      <code id="link">maid.bymaid.com/p/42</code>
      <Button copyFrom="link" size="small">
        Copiar o link
      </Button>
      <StatusOverlay state={state} label={state ? 'Salvo' : ''}>
        <Button id="save" onClick={() => setState('ok')}>
          Salvar
        </Button>
      </StatusOverlay>
      <ScheduleCalendar
        id="agenda"
        label="Agenda"
        today="2026-12-16"
        kinds={[{ id: 'new', label: 'Novo', tone: 'ok' }]}
        slots={[{ weekday: 3, time: '12:00' }]}
        items={[{ date: '2026-12-16', time: '12:00', title: 'O teste primeiro', kind: 'new' }]}
        onNavigate={(detail) => {
          setMoved(`${detail.go} ${detail.date}`);
          return undefined;
        }}
      />
      <p id="moved">{moved}</p>
    </main>
  );
}
