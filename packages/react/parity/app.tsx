import { type ReactElement, useRef, useState } from 'react';
import {
  Button,
  ChatComposer,
  ChatThread,
  CheckboxTree,
  Combobox,
  DataTable,
  DateInput,
  DateRangeInput,
  Dialog,
  FileInput,
  FilterField,
  Heatmap,
  InfoTip,
  MarkdownEditor,
  Menu,
  MultiSelector,
  NetworkGraph,
  Notice,
  NumberInput,
  OtpField,
  ProposalCard,
  Radios,
  ReorderableChecklist,
  RichTextEditor,
  ScheduleCalendar,
  SegmentedControl,
  StatusOverlay,
  Switch,
  TabList,
  Textarea,
  TimeInput,
  Toast,
  ToastStack,
  Tree,
  useNotices,
} from '../src/index.ts';

/** The page the browser test drives: one of each component that has a behavior. */
export function App(): ReactElement {
  const [view, setView] = useState('Lista');
  const [state, setState] = useState<'ok' | undefined>(undefined);
  const [moved, setMoved] = useState('');
  const [source, setSource] = useState('');
  const [tags, setTags] = useState(['#tdd']);
  const [perms, setPerms] = useState<string[]>([]);
  const [columns, setColumns] = useState('');
  const [day, setDay] = useState('');
  const [range, setRange] = useState('');
  const [amount, setAmount] = useState('');
  const [code, setCode] = useState('');
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const [picked, setPicked] = useState('');
  const [opened, setOpened] = useState('');
  const [filter, setFilter] = useState('');
  const [cell, setCell] = useState('');
  const saved = useRef<HTMLDivElement>(null);
  const { show } = useNotices();
  const [selected, setSelected] = useState('none');
  const [alerts, setAlerts] = useState<number[]>([]);
  const [notes, setNotes] = useState('');
  const [sent, setSent] = useState('');
  const [decided, setDecided] = useState('');
  const [note, setNote] = useState('');
  const [pickedNode, setPickedNode] = useState('');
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
      <TabList
        label="Partes"
        items={[
          { text: 'Texto', href: '#t', current: true, count: 3, countLabel: '3 textos' },
          { text: 'Arte', href: '#a' },
        ]}
      />
      <DataTable
        id="posts"
        columns={[{ label: 'Post' }, { label: 'Etapa' }]}
        rows={[
          {
            key: 'p1',
            name: 'Um',
            cells: ['Um', 'Arte'],
            menu: [{ text: 'Apagar', danger: true }],
          },
          { key: 'p2', name: 'Dois', cells: ['Dois', 'Texto'] },
        ]}
        menus
        selectable
        total={9}
        selectedLabel="{n} posts"
        onSelectionChange={({ keys, all }) => setSelected(all ? 'all' : keys.join(',') || 'none')}
        filters="Filtros"
      />
      <p id="selected">{selected}</p>
      <Button id="alert" onClick={() => setAlerts((list) => [...list, list.length + 1])}>
        Alertar
      </Button>
      <ToastStack>
        {alerts.map((n) => (
          <Toast
            key={n}
            id={`toast-${n}`}
            title={`Alerta ${n}`}
            onClose={() => setAlerts((list) => list.filter((other) => other !== n))}
          />
        ))}
      </ToastStack>
      <Combobox
        id="source"
        label="Fonte"
        options={['Hacker News', 'Lobsters', 'Tecnoblog']}
        onChange={(value) => setSource(value)}
      />
      <p id="source-value">{source}</p>
      <Combobox
        id="find"
        label="Post"
        options={[]}
        onSearch={(query) => [{ value: 'p1', text: `Post sobre ${query}` }]}
      />
      <MultiSelector
        id="tags"
        label="Hashtags"
        options={['#tdd', '#testing', '#homelab']}
        value={tags}
        onChange={setTags}
      />
      <p id="tags-value">{tags.join(' ')}</p>
      <CheckboxTree
        id="perms"
        label="Permissões"
        groups={[
          {
            id: 'posts',
            text: 'Posts',
            open: true,
            items: [
              { value: 'ler', text: 'Ler' },
              { value: 'aprovar', text: 'Aprovar' },
            ],
          },
        ]}
        onChange={setPerms}
      />
      <p id="perms-value">{perms.join(' ')}</p>
      <ReorderableChecklist
        id="cols"
        label="Colunas"
        items={[
          { id: 'post', text: 'Post', checked: true },
          { id: 'etapa', text: 'Etapa' },
        ]}
        onChange={(change) => setColumns(change.order.join(' '))}
      />
      <p id="cols-value">{columns}</p>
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
      <FileInput
        id="pictures"
        accept=".png,.jpg"
        multiple
        maxSize={1024}
        onSelect={(files) => setChosen(files.map((file) => file.name))}
      />
      <p id="chosen">{chosen.join(', ')}</p>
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
      <RichTextEditor id="rte" label="Notas" defaultValue="Uma **nota** aqui" onChange={setNotes} />
      <p id="notes">{notes}</p>
      <ChatThread
        id="ct"
        label="Conversa"
        messages={[{ id: 'm1', from: 'them', who: 'MAID', text: 'Uma proposta:' }]}
        attachments={{
          m1: (
            <ProposalCard id="pc" title="Mover para terça" onAccept={() => setDecided('aceita')} />
          ),
        }}
      />
      <ChatComposer id="cc" label="Mensagem" onSend={async (text: string) => setSent(text)} />
      <p id="sent">{sent}</p>
      <p id="decided">{decided}</p>
      <h2>Perto no sentido</h2>
      <InfoTip id="tip-a" heading="Perto no sentido" text="Notas que falam das mesmas coisas." />
      <InfoTip id="tip-b" heading="Links" text="As notas que esta cita." />
      <button type="button" id="tree-filter" onClick={() => setFilter('cv')}>
        Filtrar
      </button>
      <Tree
        id="mem"
        label="Memória"
        current="fluxo"
        filter={filter}
        nodes={[
          {
            id: 'tasks',
            name: 'tasks/',
            children: [
              { id: 'done', name: 'done/', children: [{ id: 'old', name: 'old.md' }] },
              { id: 'fluxo', name: 'fluxo.md' },
            ],
          },
          { id: 'career', name: 'career/', children: [{ id: 'cv', name: 'cv.md' }] },
        ]}
        onSelect={setPicked}
        onToggle={(id, open) => setOpened(`${id} ${open}`)}
      />
      <p id="picked">{picked}</p>
      <p id="opened">{opened}</p>
      <Heatmap
        id="hm"
        caption="Links"
        values
        rows={['tasks']}
        columns={['career']}
        cells={[[{ level: 'mid', title: 'tasks → career', value: 6, action: 'see' }]]}
        levels={[{ id: 'mid', label: 'Vários', tone: 'mid' }]}
        onCell={(c) => setCell(String(c.value))}
      />
      <p id="cell">{cell}</p>
      <MarkdownEditor
        id="mde"
        label="Nota"
        value="# Nota"
        notes={[{ name: 'rules', path: 'career/rules.md' }]}
        path="tasks/a.md"
        onChange={setNote}
      />
      <p id="note">{JSON.stringify(note)}</p>
      <NetworkGraph
        id="ng"
        label="Notas"
        nodes={[
          { id: 'a', label: 'a.md', group: 'tasks' },
          { id: 'b', label: 'b.md', group: 'career' },
        ]}
        edges={[{ from: 'a', to: 'b' }]}
        onPick={(detail) => setPickedNode(detail.id)}
      />
      <p id="picked-node">{pickedNode}</p>
    </main>
  );
}
