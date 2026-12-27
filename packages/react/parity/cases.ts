/**
 * The parity cases: each one renders a component with the same props in Astro and in React, and the
 * two HTMLs must match. Slots are plain text: in React the default slot is children and a named slot
 * is the prop of the same name (logo, footer, do, dont).
 */
/** The parity cases whose HTML may carry a style attribute: the legacy Grid length, nothing else. */
export const INLINE_STYLE_ALLOWED = ['grid-length'];

export interface ParityCase {
  id: string;
  component: string;
  props: Record<string, unknown>;
  slots?: Record<string, string>;
  /** Props that only React takes in another shape (htmlFor for for). */
  react?: Record<string, unknown>;
}

function pageHref(page: number): string {
  return `?page=${page}`;
}

function perPageHref(n: number): string {
  return `?per=${n}`;
}

function pageLabel(page: number): string {
  return `Page ${page}`;
}

/**
 * Words that end in letters reaching past their width (the f of "Off"), in every bordered component
 * that wraps a short word. The docs test draws these renders and checks that no ink crosses a border.
 */
export const GLYPH_WORDS = ['Off', 'f', 'ff', 'y', 'j', '7'];

function glyphCases(word: string, n: number): ParityCase[] {
  return [
    { id: `glyph-${n}-tag`, component: 'Tag', props: {}, slots: { default: word } },
    {
      id: `glyph-${n}-tag-ok`,
      component: 'Tag',
      props: { status: 'ok' },
      slots: { default: word },
    },
    {
      id: `glyph-${n}-tag-plain`,
      component: 'Tag',
      props: { variant: 'plain' },
      slots: { default: word },
    },
    {
      id: `glyph-${n}-tag-small`,
      component: 'Tag',
      props: { size: 'small' },
      slots: { default: word },
    },
    { id: `glyph-${n}-button`, component: 'Button', props: {}, slots: { default: word } },
    {
      id: `glyph-${n}-button-small`,
      component: 'Button',
      props: { size: 'small' },
      slots: { default: word },
    },
    {
      id: `glyph-${n}-segmented`,
      component: 'SegmentedControl',
      props: { label: `Choose ${n}`, options: [word, `${word} ${word}`] },
    },
    { id: `glyph-${n}-kbd`, component: 'Kbd', props: {}, slots: { default: word } },
    {
      id: `glyph-${n}-kanban-card`,
      component: 'KanbanCard',
      props: { id: `g${n}`, name: `Card ${n}`, to: ['done'], moveLabel: word },
      slots: { default: word },
    },
  ];
}

const nav = [
  {
    title: 'Casa',
    items: [
      { text: 'Início', href: '#inicio', current: true, icon: 'check' },
      { text: 'Tarefas', href: '#tarefas' },
    ],
  },
  { items: [{ text: 'Ajustes', href: '#ajustes' }] },
];

export const cases: ParityCase[] = [
  {
    id: 'anchor',
    component: 'Anchor',
    props: {
      title: 'Nesta página',
      items: [
        { id: 'a', text: 'Uso', current: true, children: [{ id: 'a1', text: 'Quando' }] },
        { id: 'b', text: 'Regras' },
      ],
    },
  },
  {
    id: 'anchor-sticky',
    component: 'Anchor',
    props: { title: 'Nesta página', sticky: true, items: [{ id: 'c', text: 'Cuidados' }] },
  },
  {
    id: 'anchor-label',
    component: 'Anchor',
    props: { label: 'Índice', items: [{ id: 'x', text: 'X' }] },
  },
  {
    id: 'app-shell',
    component: 'AppShell',
    props: { id: 'app', brand: 'Feitio', nav },
    slots: { default: 'Conteúdo' },
  },
  {
    id: 'app-shell-user',
    component: 'AppShell',
    props: {
      id: 'app2',
      brand: 'Feitio',
      nav,
      user: 'Ana',
      signOut: { text: 'Sair', href: '#sair' },
      menuLabel: 'Navegar',
      closeLabel: 'Close',
      topLabel: 'Top',
      sprite: '/s.svg',
    },
  },
  { id: 'back-to-top', component: 'BackToTop', props: {} },
  {
    id: 'back-to-top-props',
    component: 'BackToTop',
    props: { href: '#main', label: 'Top', sprite: '/s.svg' },
  },
  { id: 'block', component: 'Block', props: {}, slots: { default: 'Um bloco' } },
  {
    id: 'block-section',
    component: 'Block',
    props: { as: 'section' },
    slots: { default: 'Seção' },
  },
  {
    id: 'breadcrumbs',
    component: 'Breadcrumbs',
    props: {
      items: [
        { text: 'Início', href: '/' },
        { text: 'Componentes', href: '/c/' },
      ],
      current: 'Botão',
    },
  },
  {
    id: 'breadcrumbs-label',
    component: 'Breadcrumbs',
    props: { items: [], current: 'Home', label: 'You are here' },
  },
  { id: 'button', component: 'Button', props: {}, slots: { default: 'Salvar' } },
  {
    id: 'button-primary',
    component: 'Button',
    props: {
      variant: 'primary',
      size: 'large',
      type: 'submit',
      class: 'extra',
      id: 'b1',
      disabled: true,
    },
    slots: { default: 'Enviar' },
  },
  {
    id: 'button-link',
    component: 'Button',
    props: { href: '/x', variant: 'danger', size: 'small' },
    slots: { default: 'Ir' },
  },
  {
    id: 'button-data',
    component: 'Button',
    props: { 'data-open-dialog': 'd1', 'aria-label': 'Abrir' },
    slots: { default: 'Abrir' },
  },
  { id: 'chat-composer', component: 'ChatComposer', props: { id: 'cc', label: 'Mensagem' } },
  {
    id: 'chat-composer-all',
    component: 'ChatComposer',
    props: {
      id: 'cc2',
      label: 'Message to MAID',
      placeholder: 'Write to MAID',
      name: 'message',
      value: 'Make the art warmer.',
      words: { hint: 'Enter sends', send: 'Send', sending: 'Sending…' },
    },
    react: { defaultValue: 'Make the art warmer.' },
  },
  {
    id: 'chat-composer-off',
    component: 'ChatComposer',
    props: {
      id: 'cc3',
      label: 'Mensagem',
      off: {
        reason: 'Você pode escrever de novo quando entrar.',
        action: { text: 'Entrar', href: '/entrar/' },
      },
    },
  },
  {
    id: 'chat-composer-off-bare',
    component: 'ChatComposer',
    props: {
      id: 'cc4',
      label: 'Mensagem',
      off: { reason: 'O chat volta quando o teste terminar.' },
    },
  },
  {
    id: 'chat-thread',
    component: 'ChatThread',
    props: {
      id: 'ct',
      label: 'Conversa com a MAID',
      messages: [
        { id: 'e1', from: 'event', text: 'A MAID escreveu a rodada 1 · hoje, 02:14' },
        { id: 'm1', from: 'me', who: 'Você', text: 'Nenhum soa como eu.\nComece pela noite.' },
        {
          id: 'm2',
          from: 'them',
          who: 'MAID',
          time: '02:15',
          markdown: true,
          text: 'Certo: **dois textos** novos.\n\n- sem a conta da nuvem',
        },
        { id: 'm3', from: 'them', who: 'MAID', text: 'Escrevendo…', writing: true },
        {
          id: 'm4',
          from: 'me',
          time: '02:16',
          text: 'E abaixo de 250 palavras.',
          failed: 'Não enviada: a conexão caiu.',
        },
      ],
    },
  },
  {
    id: 'chat-thread-attachment',
    component: 'ChatThread',
    props: {
      id: 'ct2',
      label: 'Chat',
      messages: [{ id: 'm1', from: 'them', who: 'MAID', text: 'A proposal:' }],
      words: { retry: 'Send again', newMessages: 'New messages' },
    },
    slots: { m1: 'Anexo' },
    react: { attachments: { m1: 'Anexo' } },
  },
  {
    id: 'button-copy',
    component: 'Button',
    props: { copy: 'maid.bymaid.com/p/42', size: 'small', sprite: '/s.svg' },
    slots: { default: 'Copiar o link' },
  },
  {
    id: 'button-copy-from',
    component: 'Button',
    props: { copyFrom: 'link', copiedLabel: 'Copied' },
    slots: { default: 'Copy the link' },
  },
  {
    id: 'calendar',
    component: 'Calendar',
    props: { value: '2026-12-18', min: '2026-12-13', today: '2026-12-13' },
  },
  {
    id: 'calendar-range',
    component: 'Calendar',
    props: {
      range: true,
      start: '2026-12-18',
      end: '2026-12-23',
      today: '2026-12-13',
      locale: 'en',
      prevLabel: 'Previous month',
      nextLabel: 'Next month',
      sprite: '/s.svg',
    },
  },
  {
    id: 'calendar-month',
    component: 'Calendar',
    props: { month: '2027-02-10', max: '2027-02-20', today: '2026-12-13' },
  },
  { id: 'checkbox', component: 'Checkbox', props: { label: 'Lembrar' } },
  {
    id: 'checkbox-all',
    component: 'Checkbox',
    props: { label: 'Aceito', name: 'ok', value: 'sim', checked: true, disabled: true },
  },
  {
    id: 'checkbox-tree',
    component: 'CheckboxTree',
    props: {
      id: 'perm',
      label: 'Permissões',
      name: 'perm',
      value: ['ler', 'aprovar'],
      groups: [
        {
          id: 'posts',
          text: 'Posts',
          open: true,
          items: [
            { value: 'ler', text: 'Ler o mural' },
            { value: 'aprovar', text: 'Aprovar rodadas' },
            { value: 'publicar', text: 'Publicar sozinha' },
          ],
        },
        { id: 'agenda', text: 'Agendas', items: [{ value: 'ver', text: 'Ver' }] },
      ],
    },
  },
  {
    id: 'checkbox-tree-words',
    component: 'CheckboxTree',
    props: {
      id: 'perm2',
      label: 'Permissions',
      disabled: true,
      sprite: '/s.svg',
      words: { count: '{n} of {total}', toggle: '{group} items' },
      value: ['a'],
      groups: [{ id: 'g', text: 'All', items: [{ value: 'a', text: 'A' }] }],
    },
  },
  { id: 'code-block', component: 'CodeBlock', props: { code: '<p class="x">Olá & tchau</p>' } },
  {
    id: 'code-block-jsx',
    component: 'CodeBlock',
    props: {
      code: '<Button />',
      label: 'React',
      syntax: 'jsx',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
    },
  },
  {
    id: 'combobox',
    component: 'Combobox',
    props: {
      id: 'fonte',
      label: 'Fonte',
      options: ['Hacker News', 'Lobsters', { value: 'tb', text: 'The Hacker Bulletin' }],
    },
  },
  {
    id: 'combobox-all',
    component: 'Combobox',
    props: {
      id: 'fonte2',
      label: 'Fonte',
      options: ['Hacker News', 'Lobsters'],
      value: 'Lobsters',
      name: 'fonte',
      placeholder: 'Digite…',
      max: 5,
      disabled: true,
      invalid: true,
      describedBy: 'h',
      sprite: '/s.svg',
      words: { nothing: 'No “{query}”.' },
    },
  },
  {
    id: 'combobox-filter',
    component: 'Combobox',
    props: { id: 'fonte3', label: 'Fonte', look: 'filter', options: ['Hacker News', 'Lobsters'] },
  },
  {
    id: 'combobox-filter-on',
    component: 'Combobox',
    props: {
      id: 'fonte4',
      label: 'Source',
      look: 'filter',
      value: 'Lobsters',
      words: { all: 'All' },
      options: ['Hacker News', 'Lobsters'],
    },
  },
  { id: 'date-input', component: 'DateInput', props: { id: 'd1', today: '2026-12-13' } },
  {
    id: 'date-input-all',
    component: 'DateInput',
    props: {
      id: 'd2',
      name: 'publish',
      value: '2026-12-18',
      min: '2026-12-13',
      max: '2027-06-30',
      today: '2026-12-13',
      locale: 'en',
      placeholder: 'dd/mm/yyyy',
      pickLabel: 'Pick in the calendar',
      calendarLabel: 'Calendar',
      describedBy: 'd2-hint',
      required: true,
      sprite: '/s.svg',
    },
  },
  {
    id: 'date-input-off',
    component: 'DateInput',
    props: {
      id: 'd3',
      value: '2026-12-01',
      invalid: true,
      disabled: true,
      weekday: false,
      calendarId: 'shared',
      today: '2026-12-13',
    },
  },
  {
    id: 'date-range',
    component: 'DateRangeInput',
    props: { id: 'r1', from: '2026-12-18', to: '2026-12-23', today: '2026-12-13' },
  },
  {
    id: 'date-range-backwards',
    component: 'DateRangeInput',
    props: {
      id: 'r2',
      fromLabel: 'From',
      toLabel: 'To',
      fromName: 'from',
      toName: 'to',
      from: '2026-12-18',
      to: '2026-12-10',
      hint: 'From today on.',
      min: '2026-12-01',
      today: '2026-12-13',
      locale: 'en',
      orderError: '“To” ({to}) comes before “From” ({from}).',
      dayLabel: '1 day',
      daysLabel: '{n} days',
      calendarLabel: 'Calendar',
      sprite: '/s.svg',
    },
  },
  { id: 'details', component: 'Details', props: { summary: 'Mais' }, slots: { default: 'Texto' } },
  {
    id: 'details-open',
    component: 'Details',
    props: { summary: 'Mais', open: true, sprite: '/s.svg' },
  },
  {
    id: 'dialog',
    component: 'Dialog',
    props: { id: 'd1', title: 'Sair?', action: 'Sair' },
    slots: { default: 'Vai perder.' },
  },
  {
    id: 'dialog-word',
    component: 'Dialog',
    props: {
      id: 'd2',
      title: 'Apagar tudo?',
      action: 'Apagar',
      cancel: 'Voltar',
      danger: true,
      confirmWord: { word: 'APAGAR', label: 'Digite APAGAR' },
    },
  },
  {
    id: 'data-table',
    component: 'DataTable',
    props: {
      id: 'dt',
      label: 'Posts',
      columns: [{ label: 'Post' }, { label: 'Stage' }, { label: 'Since', align: 'end' }],
      rows: [
        {
          key: 'p1',
          name: 'Why I test first',
          cells: ['Why I test first', 'Scheduled', '11 Dec'],
          menu: [{ text: 'Duplicate' }, { text: 'Discard', danger: true }],
        },
        { key: 'p2', name: 'Pinned versions', cells: ['Pinned versions', 'Art', '9 Dec'] },
      ],
      menus: true,
      menuLabel: 'More for {name}',
      selectable: true,
      total: 48,
      selectedLabel: '{n} posts selected',
      selectAllLabel: 'Select all {n}',
      selectPageLabel: 'Select all on this page',
      selectRowLabel: 'Select {name}',
      clearLabel: 'Clear selection',
      sprite: '/s.svg',
    },
    slots: {
      filters: 'Filters',
      views: 'Table, Board',
      summary: '48 posts',
      actions: 'Discard',
      default: 'Pages',
    },
  },
  {
    id: 'data-table-loading',
    component: 'DataTable',
    props: {
      id: 'dt2',
      caption: 'Posts',
      columns: [{ label: 'Post' }, { label: 'Stage' }],
      rows: [],
      state: 'loading',
      loadingRows: 2,
      menus: true,
      selectable: true,
    },
  },
  {
    id: 'data-table-empty',
    component: 'DataTable',
    props: {
      id: 'dt3',
      columns: [{ label: 'Post' }],
      rows: [],
      state: 'empty',
      message: { title: 'No posts yet', text: 'Ideas land here every night.' },
    },
    slots: { next: 'Write the first idea' },
  },
  {
    id: 'data-table-failed',
    component: 'DataTable',
    props: {
      id: 'dt4',
      columns: [{ label: 'Post' }, { label: 'Stage' }],
      rows: [{ key: 'p1', name: 'A', cells: ['A', 'B'] }],
      state: 'failed',
      message: { title: 'The list did not load' },
      selectable: true,
    },
  },
  { id: 'divider', component: 'Divider', props: {} },
  { id: 'number', component: 'NumberInput', props: { id: 'n1' } },
  {
    id: 'number-money',
    component: 'NumberInput',
    props: { id: 'n2', name: 'limit', value: 1250, decimals: 2, min: 0, prefix: 'R$', width: 10 },
  },
  {
    id: 'number-all',
    component: 'NumberInput',
    props: {
      id: 'n3',
      value: 2,
      decimals: 1,
      max: 10,
      suffix: 'per 100 words',
      width: 2,
      invalid: true,
      describedBy: 'n3-error',
      disabled: true,
      required: true,
      placeholder: '0',
    },
  },
  { id: 'otp', component: 'OtpField', props: { id: 'o1' } },
  {
    id: 'otp-all',
    component: 'OtpField',
    props: {
      id: 'o2',
      name: 'code',
      value: '481902',
      length: 6,
      kind: 'text',
      autoSubmit: false,
      invalid: true,
      describedBy: 'o2-error',
      disabled: true,
      required: true,
    },
  },
  { id: 'otp-typing', component: 'OtpField', props: { id: 'o3', value: '481', length: 4 } },
  {
    id: 'page-dashboard',
    component: 'Page',
    props: { layout: 'dashboard', title: 'MAID', lede: 'Production on macOS' },
    slots: { default: 'Cards' },
  },
  {
    id: 'page-sections',
    component: 'Page',
    props: {
      title: 'Settings',
      lede: 'Where each value comes from',
      trail: [{ text: 'MAID', href: '/' }],
      trailLabel: 'Caminho',
    },
    slots: { default: 'Parts' },
  },
  {
    id: 'page-detail',
    component: 'Page',
    props: {
      layout: 'detail',
      width: 'full',
      title: 'Health',
      trail: [{ text: 'MAID', href: '/' }],
      asideLabel: 'Checks',
    },
    slots: { default: 'Checks', aside: 'Index' },
  },
  {
    id: 'page-back',
    component: 'Page',
    props: {
      title: 'Um post',
      back: { href: '/posts/', label: 'Posts' },
      trail: [{ text: 'MAID', href: '/' }],
    },
    slots: { default: 'The post' },
  },
  {
    id: 'page-detail-alone',
    component: 'Page',
    props: { layout: 'detail', title: 'A post' },
    slots: { default: 'The post' },
  },
  {
    id: 'page-board',
    component: 'Page',
    props: { layout: 'board', title: 'Posts' },
    slots: { default: 'Board' },
  },
  {
    id: 'page-header',
    component: 'PageHeader',
    props: { title: 'Posts', lede: 'Every LinkedIn post, from the idea to published.' },
    slots: { actions: 'New idea' },
  },
  {
    id: 'page-header-detail',
    component: 'PageHeader',
    props: {
      title: 'A Mac mini as a server',
      trail: [{ text: 'Posts board', href: '/posts/' }],
      trailLabel: 'You are here',
      status: { text: 'Waiting for you', status: 'warn' },
      facts: [
        { icon: 'calendar', text: 'Written tonight, 02:14' },
        { icon: 'task', text: 'Round 1 of texts' },
      ],
      level: 2,
      sprite: '/s.svg',
    },
  },
  {
    id: 'page-header-back',
    component: 'PageHeader',
    props: {
      title: 'Pinned versions',
      back: { href: '/posts/', label: 'Posts' },
      status: { text: 'Art in progress' },
    },
  },
  {
    id: 'page-status',
    component: 'Page',
    props: {
      layout: 'detail',
      title: 'A post',
      status: { text: 'Scheduled', status: 'ok' },
      facts: [{ icon: 'clock', text: '09:00' }],
    },
    slots: { default: 'The post', actions: 'See the idea' },
  },
  { id: 'skeleton', component: 'Skeleton', props: {} },
  {
    id: 'skeleton-lines',
    component: 'Skeleton',
    props: { lines: 5, label: 'Carregando os posts…' },
  },
  { id: 'skeleton-block', component: 'Skeleton', props: { shape: 'block', size: 'large' } },
  { id: 'skeleton-circle', component: 'Skeleton', props: { shape: 'circle', size: 'small' } },
  { id: 'skeleton-silent', component: 'Skeleton', props: { lines: 2, label: '' } },
  { id: 'skeleton-one-silent', component: 'Skeleton', props: { lines: '1', label: '' } },
  { id: 'divider-vertical', component: 'Divider', props: { tone: 'ink', orientation: 'vertical' } },
  {
    id: 'diff-view',
    component: 'DiffView',
    props: {
      label: 'Mudanças no texto',
      before: 'a\nb\nc\nd\ne\nRestarts in forty.\ng\nh\ni\nj',
      after: 'a\nb\nc\nd\ne\nRestarts in two.\ng\nh\ni\nj\nk',
    },
  },
  {
    id: 'diff-view-words',
    component: 'DiffView',
    props: {
      label: 'Changes',
      before: 'one\ntwo',
      after: 'one\n2',
      context: 0,
      words: { removed: 'Removed', added: 'Added', fold: '{n} unchanged lines', same: 'Same.' },
    },
  },
  {
    id: 'diff-view-same',
    component: 'DiffView',
    props: { label: 'Mudanças', before: 'igual', after: 'igual' },
  },
  {
    id: 'do-dont',
    component: 'DoDont',
    props: { doWhy: 'Claro.', dontWhy: 'Confuso.' },
    slots: { do: 'Salvar', dont: 'OK' },
  },
  {
    id: 'do-dont-labels',
    component: 'DoDont',
    props: { doWhy: 'a', dontWhy: 'b', doLabel: 'Do', dontLabel: "Don't", sprite: '/s.svg' },
  },
  {
    id: 'drawer',
    component: 'Drawer',
    props: { id: 'dr', title: 'Filtros' },
    slots: { default: 'Corpo' },
  },
  {
    id: 'drawer-footer',
    component: 'Drawer',
    props: { id: 'dr2', side: 'start', label: 'Menu', closeLabel: 'Close' },
    slots: { default: 'Corpo', footer: 'Rodapé' },
  },
  { id: 'empty', component: 'EmptyState', props: { title: 'Nada aqui' } },
  {
    id: 'empty-torn',
    component: 'EmptyState',
    props: { title: 'Deu errado', text: 'Tente de novo.', illustration: 'torn', size: 'compact' },
    slots: { default: 'Ação' },
  },
  { id: 'empty-none', component: 'EmptyState', props: { title: 'Vazio', illustration: 'none' } },
  {
    id: 'error-message',
    component: 'ErrorMessage',
    props: { id: 'e1' },
    slots: { default: 'Diga o nome' },
  },
  {
    id: 'error-summary',
    component: 'ErrorSummary',
    props: {
      title: 'Corrija',
      errors: [
        { text: 'Nome', href: '#nome' },
        { text: 'Hora', href: '#hora' },
      ],
    },
  },
  {
    id: 'example',
    component: 'Example',
    props: { id: 'ex', title: 'Botão', description: 'Um botão.', code: '<button>' },
    slots: { default: 'Ao vivo' },
  },
  {
    id: 'example-labels',
    component: 'Example',
    props: {
      id: 'ex2',
      title: 'B',
      description: 'd',
      code: 'x',
      showLabel: 'Show code',
      copyLabel: 'Copy',
      copiedLabel: 'Copied',
    },
  },
  {
    id: 'field',
    component: 'Field',
    props: { label: 'Nome', for: 'nome' },
    slots: { default: 'campo' },
  },
  {
    id: 'field-all',
    component: 'Field',
    props: { label: 'Nome', for: 'n', hint: 'Como aparece', error: 'Diga o nome' },
  },
  {
    id: 'fieldset',
    component: 'Fieldset',
    props: { legend: 'Quando' },
    slots: { default: 'escolhas' },
  },
  { id: 'fieldset-hint', component: 'Fieldset', props: { legend: 'Quando', hint: 'Escolha um' } },
  {
    id: 'kanban',
    component: 'Kanban',
    props: {
      id: 'k',
      label: 'Posts',
      columns: [
        {
          id: 'ideia',
          title: 'Ideia',
          create: { label: 'Nova ideia', field: 'Título da ideia' },
        },
        { id: 'rascunho', title: 'Rascunho', empty: 'Nenhum texto em andamento.' },
        { id: 'publicado', title: 'Publicado' },
      ],
    },
  },
  {
    id: 'kanban-current',
    component: 'Kanban',
    props: {
      id: 'k2',
      label: 'Board',
      current: 'b',
      moveLabel: 'Move to',
      columns: [
        {
          id: 'a',
          title: 'A',
          create: { label: 'New', field: 'Title', save: 'Save', cancel: 'Cancel' },
        },
        { id: 'b', title: 'B' },
      ],
    },
  },
  {
    id: 'kanban-card',
    component: 'KanbanCard',
    props: { id: 'c1', name: 'O goleiro', to: ['agendado', 'recusado'] },
    slots: { default: 'Conteúdo' },
  },
  {
    id: 'kanban-card-fixed',
    component: 'KanbanCard',
    props: { id: 'c2', name: 'Feitio', fixedLabel: 'fixed', moveLabel: 'Move' },
    slots: { default: 'Conteúdo' },
  },
  { id: 'filter', component: 'FilterField', props: { id: 'f', list: 'l', label: 'Filtrar' } },
  {
    id: 'filter-async',
    component: 'FilterField',
    props: {
      id: 'f2',
      list: 'l2',
      label: 'Filtrar',
      placeholder: 'Nome',
      debounce: 300,
      async: true,
      busyLabel: 'Wait',
    },
  },
  {
    id: 'filter-debounce',
    component: 'FilterField',
    props: { id: 'f3', list: 'l3', label: 'F', debounce: 200 },
  },
  {
    id: 'footer',
    component: 'Footer',
    props: { name: 'Feitio', since: 2024, links: [{ text: 'GitHub', href: 'https://github.com' }] },
  },
  {
    id: 'footer-note',
    component: 'Footer',
    props: {
      name: 'F',
      since: new Date().getFullYear(),
      links: [],
      note: 'Feito <a href="#">à mão</a>',
    },
    slots: { logo: 'Logo' },
  },
  { id: 'grid', component: 'Grid', props: {}, slots: { default: 'peças' } },
  { id: 'grid-min', component: 'Grid', props: { gap: 2, min: 'narrow', as: 'ul' } },
  { id: 'grid-wide', component: 'Grid', props: { min: 'wide' } },
  { id: 'grid-regular', component: 'Grid', props: { min: 'regular' } },
  // The one inline style left, kept for compatibility: a Grid min that is not a step. The docs test
  // allows it here only (INLINE_STYLE_ALLOWED); a strict CSP blocks it.
  { id: 'grid-length', component: 'Grid', props: { min: '9rem' } },
  {
    id: 'heatmap',
    component: 'Heatmap',
    props: {
      caption: 'Últimas 3 semanas',
      rows: ['Seg', '', 'Qua'],
      columns: ['', 'Nov', '', 'Dez'],
      cells: [
        [
          { level: 'up', title: '2026-11-02' },
          { level: 'down', title: '2026-11-09' },
          { level: 'gone', title: '2026-11-16' },
          { level: 'up', title: '2026-11-23' },
        ],
        [{ level: 'some', title: '2026-11-03' }],
        [],
      ],
      levels: [
        { id: 'up', label: 'No ar', tone: 'ok' },
        { id: 'some', label: 'Algumas falhas', tone: 'warn' },
        { id: 'down', label: 'Fora do ar', tone: 'error' },
      ],
    },
  },
  {
    id: 'heatmap-count',
    component: 'Heatmap',
    props: {
      id: 'hm2',
      caption: 'Notas',
      rows: ['00h', '06h'],
      columns: ['Seg', 'Ter'],
      cells: [
        [
          { level: '1', title: 'a' },
          { level: '2', title: 'b' },
        ],
        [
          { level: '3', title: 'c' },
          { level: '0', title: 'd' },
        ],
      ],
      levels: [
        { id: '0', label: 'Nenhuma', tone: 'empty' },
        { id: '1', label: 'Poucas', tone: 'low' },
        { id: '2', label: 'Algumas', tone: 'mid' },
        { id: '3', label: 'Muitas', tone: 'high' },
      ],
    },
  },
  {
    id: 'schedule-weeks',
    component: 'ScheduleCalendar',
    props: {
      id: 'sc',
      label: 'Posts',
      today: '2026-12-16',
      emptyText: 'Sem posts',
      kinds: [
        { id: 'new', label: 'Novo', tone: 'ok' },
        { id: 'sched', label: 'Agendado' },
        { id: 'moves', label: 'Mudanças', tone: 'warn' },
        { id: 'pub', label: 'Publicado', tone: 'faded' },
      ],
      slots: [
        { weekday: 1, time: '13:00' },
        { weekday: 1, time: '11:00' },
        { date: '2026-12-16', time: '12:00' },
        { time: '09:00', weekday: 3 },
      ],
      items: [
        { date: '2026-12-14', time: '13:00', title: 'Ninguém lê o README', kind: 'pub' },
        { date: '2026-12-16', time: '12:00', title: 'O teste primeiro', kind: 'new' },
        { date: '2026-12-18', time: '14:00', title: 'Noites', kind: 'moves', note: 'era 22 dez.' },
        { date: '2026-12-21', title: 'Sem hora', href: '/posts/1/' },
      ],
    },
  },
  {
    id: 'schedule-month',
    component: 'ScheduleCalendar',
    props: {
      id: 'sc2',
      label: 'Agenda',
      view: 'month',
      date: '2026-11-20',
      today: '2026-12-16',
      locale: 'en-GB',
      labels: { today: 'Back to today', later: 'Later' },
      kinds: [{ id: 'new', label: 'New', tone: 'ok' }],
      items: [
        { date: '2026-11-03', time: '11:00', title: 'Why I write the test first', kind: 'new' },
        { date: '2026-11-03', time: '16:00', title: 'A link', href: '/posts/2/' },
        { date: '2026-12-01', title: 'Next month' },
      ],
    },
  },
  {
    id: 'header',
    component: 'Header',
    props: {
      brand: 'Feitio',
      brandHref: '/',
      areas: [
        { text: 'Design', href: '/d/', current: true },
        { text: 'Dev', href: '/v/' },
      ],
    },
  },
  {
    id: 'header-menu',
    component: 'Header',
    props: {
      brand: 'F',
      brandHref: '/',
      areas: [],
      label: 'Áreas',
      menu: { label: 'Menu', target: 'nav' },
      sprite: '/s.svg',
    },
    slots: { default: 'busca', logo: 'L' },
  },
  { id: 'heading', component: 'Heading', props: {}, slots: { default: 'Título' } },
  {
    id: 'heading-1',
    component: 'Heading',
    props: { level: 1, id: 't' },
    slots: { default: 'Topo' },
  },
  {
    id: 'hint',
    component: 'Hint',
    props: { id: 'nome-dica' },
    slots: { default: 'Aparece na notificação' },
  },
  { id: 'hint-bare', component: 'Hint', props: {}, slots: { default: 'Opcional' } },
  { id: 'icon', component: 'Icon', props: { name: 'check' } },
  { id: 'icon-sprite', component: 'Icon', props: { name: 'search', sprite: '/a/b.svg' } },
  { id: 'inline', component: 'Inline', props: {}, slots: { default: 'x' } },
  { id: 'inline-props', component: 'Inline', props: { gap: 1, justify: 'between', as: 'ul' } },
  { id: 'kbd', component: 'Kbd', props: {}, slots: { default: 'Esc' } },
  { id: 'masonry', component: 'Masonry', props: {}, slots: { default: 'blocos' } },
  { id: 'masonry-min', component: 'Masonry', props: { gap: 3, min: 'wide', as: 'ul' } },
  { id: 'masonry-narrow', component: 'Masonry', props: { min: 'narrow' } },
  { id: 'masonry-regular', component: 'Masonry', props: { min: 'regular' } },
  {
    id: 'masonry-max',
    component: 'Masonry',
    props: { min: 'narrow', max: 3 },
    slots: { default: 'blocos' },
  },
  {
    id: 'masonry-uncapped',
    component: 'Masonry',
    props: { min: 'narrow' },
    slots: { default: 'blocos' },
  },
  {
    id: 'label',
    component: 'Label',
    props: { for: 'nome' },
    react: { for: undefined, htmlFor: 'nome' },
    slots: { default: 'Nome do lembrete' },
  },
  { id: 'link', component: 'Link', props: { href: '/x' }, slots: { default: 'Ver' } },
  {
    id: 'link-new-tab',
    component: 'Link',
    props: { href: 'https://x.dev', newTab: true },
    slots: { default: 'Site' },
  },
  {
    id: 'link-new-tab-label',
    component: 'Link',
    props: { href: 'https://x.dev', newTab: true, newTabLabel: '(new tab)', sprite: '/s.svg' },
    slots: { default: 'Site' },
  },
  {
    id: 'link-card',
    component: 'LinkCard',
    props: { href: '/c/', title: 'Componentes' },
    slots: { default: 'Todos' },
  },
  {
    id: 'menu',
    component: 'Menu',
    props: {
      id: 'lang',
      label: 'PT',
      hint: ', idioma: Português',
      size: 'small',
      items: [
        { text: 'Português', href: '/pt/', current: true, lang: 'pt', hreflang: 'pt' },
        { text: 'English', href: '/en/', lang: 'en', hreflang: 'en' },
      ],
    },
  },
  {
    id: 'menu-actions',
    component: 'Menu',
    props: { id: 'm', label: 'Ações', items: [{ text: 'Duplicar' }, { text: 'Apagar' }] },
  },
  {
    id: 'menu-actions-long',
    component: 'Menu',
    props: {
      id: 'm2',
      label: '⋯',
      size: 'small',
      items: [
        { text: 'Duplicar este agendamento', icon: 'copy' },
        { text: 'Mover para amanhã', icon: 'clock' },
        { text: 'Apagar', icon: 'trash', danger: true },
      ],
    },
  },
  {
    id: 'menu-links-icons',
    component: 'Menu',
    props: {
      id: 'm3',
      label: 'Conta',
      items: [
        { text: 'Perfil', href: '/perfil/', icon: 'person', current: true },
        { text: 'Ajustes', href: '/ajustes/', icon: 'sliders' },
        { text: 'Sair', href: '/sair/', icon: 'logout', danger: true },
      ],
    },
  },
  {
    id: 'multi-selector',
    component: 'MultiSelector',
    props: { id: 'tags', label: 'Hashtags', options: ['#tdd', '#testing', '#homelab'] },
  },
  {
    id: 'multi-selector-all',
    component: 'MultiSelector',
    props: {
      id: 'tags2',
      label: 'Hashtags',
      options: ['#tdd', '#testing', { value: 'hl', text: '#homelab' }],
      value: ['#testing', 'hl'],
      name: 'tags',
      limit: 2,
      placeholder: 'Digite…',
      max: 4,
      describedBy: 'h',
      invalid: true,
      disabled: true,
      sprite: '/s.svg',
      words: { remove: 'Remove {item}' },
    },
  },
  { id: 'nav', component: 'Nav', props: { groups: nav } },
  { id: 'nav-label', component: 'Nav', props: { groups: nav, label: 'Produto', sprite: '/s.svg' } },
  {
    id: 'nav-count',
    component: 'Nav',
    props: {
      label: 'MAID',
      groups: [
        {
          title: 'Posts',
          items: [
            {
              text: 'Revisar',
              href: '#revisar',
              icon: 'list',
              count: 4,
              countLabel: '4 a revisar',
            },
            { text: 'Agenda', href: '#agenda', icon: 'calendar', count: 0, current: true },
            { text: 'Ideias', href: '#ideias', icon: 'idea' },
          ],
        },
      ],
    },
  },
  {
    id: 'nav-rail',
    component: 'Nav',
    props: {
      label: 'MAID',
      collapsed: true,
      groups: [
        {
          title: 'Posts',
          items: [
            { text: 'Início', href: '#inicio', icon: 'home', current: true },
            {
              text: 'Revisar',
              href: '#revisar',
              icon: 'list',
              count: 12,
              countLabel: '12 a revisar',
            },
            { text: 'Agenda', href: '#agenda', icon: 'calendar' },
          ],
        },
      ],
    },
  },
  {
    id: 'menu-icon',
    component: 'Menu',
    props: {
      id: 'm3',
      label: 'More for Pinned versions',
      icon: 'more',
      size: 'small',
      items: [
        { text: 'See the post', href: '#p' },
        { text: 'Discard', danger: true },
      ],
    },
  },
  { id: 'notice', component: 'Notice', props: { title: 'Atenção' } },
  {
    id: 'notice-text',
    component: 'Notice',
    props: { title: 'Salvo', status: 'ok', role: 'status' },
    slots: { default: 'Tudo certo.' },
  },
  {
    id: 'notice-timed',
    component: 'Notice',
    props: {
      title: 'Salvo',
      status: 'ok',
      timeout: 5000,
      id: 'n1',
      hidden: true,
      closeLabel: 'Close',
    },
  },
  {
    id: 'notice-close',
    component: 'Notice',
    props: { title: 'Erro', status: 'error', close: true, role: 'alert' },
  },
  {
    id: 'notice-warn',
    component: 'Notice',
    props: { title: 'Cuidado', status: 'warn', sprite: '/s.svg' },
  },
  {
    id: 'pagination',
    component: 'Pagination',
    props: { label: 'Páginas', current: 5, total: 12, href: pageHref },
  },
  {
    id: 'pagination-first',
    component: 'Pagination',
    props: { label: 'Páginas', current: 1, total: 3, href: pageHref },
  },
  {
    id: 'pagination-last',
    component: 'Pagination',
    props: { label: 'P', current: 9, total: 9, href: pageHref, count: '81 itens' },
  },
  {
    id: 'pagination-per-page',
    component: 'Pagination',
    props: {
      label: 'Pages',
      current: 2,
      total: 4,
      href: pageHref,
      pageLabel,
      perPage: { label: 'Per page', options: [10, 25, 50], current: 25, href: perPageHref },
      previousLabel: 'Previous',
      nextLabel: 'Next',
    },
  },
  {
    id: 'proposal-card',
    component: 'ProposalCard',
    props: {
      id: 'pc',
      title: 'Mover “Versões fixas” para terça',
      changes: ['De qui 17 dez, 09:00', 'Para ter 22 dez, 09:00'],
      diff: { href: '#diff', text: 'Ver a diferença' },
      askReason: true,
    },
    slots: { default: 'Detalhe' },
  },
  {
    id: 'proposal-card-accepted',
    component: 'ProposalCard',
    props: {
      id: 'pc2',
      title: 'Move “Pinned versions” to Tuesday',
      status: 'accepted',
      record: 'You accepted · today, 09:20',
      words: { accepted: 'Accepted' },
    },
  },
  {
    id: 'proposal-card-refused',
    component: 'ProposalCard',
    props: { id: 'pc3', title: 'Encurtar para 150 palavras', status: 'refused', askReason: true },
  },
  {
    id: 'radios',
    component: 'Radios',
    props: { legend: 'Quando', name: 'q', options: ['Hoje', 'Amanhã'] },
  },
  {
    id: 'radios-inline',
    component: 'Radios',
    props: {
      legend: 'Quando',
      name: 'q2',
      options: ['Sim', 'Não'],
      value: 'Não',
      disabled: true,
      layout: 'inline',
    },
  },
  {
    id: 'rich-text-editor',
    component: 'RichTextEditor',
    props: { id: 'rte', label: 'Notas' },
  },
  {
    id: 'rich-text-editor-all',
    component: 'RichTextEditor',
    props: {
      id: 'rte2',
      value: 'Notas para a arte de **Versões fixas**:\n\n- um cadeado\n- [o plano](https://x.dev/)',
      name: 'notes',
      labelledBy: 'rte2-label',
      describedBy: 'rte2-hint',
      placeholder: 'Escreva as notas',
      invalid: true,
      words: { tools: 'Text tools', bold: 'Bold', italic: 'Italic', list: 'List', link: 'Link' },
    },
    react: {
      defaultValue:
        'Notas para a arte de **Versões fixas**:\n\n- um cadeado\n- [o plano](https://x.dev/)',
    },
  },
  {
    id: 'rich-text-view',
    component: 'RichTextView',
    props: { value: 'Um *pouco* de **forma**, e <b>HTML</b> como texto.\n\n1. um\n2. dois' },
  },
  {
    id: 'rich-text-view-plain',
    component: 'RichTextView',
    props: { value: '[x](javascript:alert(1))', variant: 'plain' },
  },
  {
    id: 'reorderable-checklist',
    component: 'ReorderableChecklist',
    props: {
      id: 'cols',
      label: 'Colunas',
      name: 'cols',
      items: [
        { id: 'post', text: 'Post', checked: true },
        { id: 'etapa', text: 'Etapa', checked: true },
        { id: 'palavras', text: 'Palavras' },
      ],
    },
  },
  {
    id: 'reorderable-checklist-words',
    component: 'ReorderableChecklist',
    props: {
      id: 'cols2',
      label: 'Columns',
      sprite: '/s.svg',
      words: { handle: 'Move {item}', moved: '{item}, {n} of {total}' },
      items: [{ id: 'a', text: 'A' }],
    },
  },
  {
    id: 'reorderable-tiles',
    component: 'ReorderableTiles',
    props: {
      id: 'filtros',
      label: 'Filtros',
      items: [
        { id: 'etapa', text: 'Etapa' },
        { id: 'mes', text: 'Mês' },
        { id: 'fonte', text: 'Fonte', hidden: true },
      ],
    },
  },
  {
    id: 'reorderable-tiles-words',
    component: 'ReorderableTiles',
    props: {
      id: 'filtros2',
      label: 'Filters',
      sprite: '/s.svg',
      words: { hide: 'Hide', show: 'Show' },
      items: [{ id: 'a', text: 'A', hidden: true }],
    },
  },
  {
    id: 'radios-card',
    component: 'Radios',
    props: {
      legend: 'Qual texto?',
      name: 'texto',
      appearance: 'card',
      layout: 'inline',
      value: 'a',
      sprite: '/s.svg',
      options: [
        {
          value: 'a',
          label: 'Texto A',
          description: 'O que custa',
          meta: '192 palavras',
          tags: [{ text: 'Sem sinais de IA', status: 'ok' }],
          text: 'Por oito meses meu agente viveu numa VM.\n\nA conta subia todo mês.',
          more: { summary: 'Ler o texto todo', text: 'O texto todo.' },
          followUp: {
            legend: 'O título',
            name: 'titulo-a',
            options: ['Um', 'Dois'],
            value: 'Dois',
          },
        },
        {
          value: 'b',
          label: 'Texto B',
          disabled: true,
          tags: [{ text: 'Descartado', variant: 'plain' }],
        },
        'Nenhum',
      ],
    },
  },
  {
    id: 'radios-card-row',
    component: 'Radios',
    props: {
      legend: 'Which text?',
      name: 'text',
      appearance: 'card',
      layout: 'row',
      options: [
        {
          value: 'b',
          label: 'Text B',
          description: 'The fence I had to build · 191 words',
          tags: [{ text: '1 phrase to check', status: 'warn' }],
          text: 'When my agent lived on a VM, the VM was the fence.',
          followUp: {
            legend: 'Its titles',
            name: 'title-b',
            options: ['Giving an AI agent a computer of its own', 'The fence moved'],
            pickLabel: 'Pick text B',
          },
        },
        {
          value: 'c',
          label: 'Text C',
          disabled: true,
          followUp: {
            legend: 'Its titles',
            name: 'title-c',
            options: ['x'],
            pickLabel: 'Pick text C',
          },
        },
      ],
    },
  },
  { id: 'scroll-fade', component: 'ScrollFade', props: {} },
  {
    id: 'search',
    component: 'Search',
    props: { id: 's', title: 'Buscar' },
    slots: { default: 'resultados' },
  },
  {
    id: 'search-keys',
    component: 'Search',
    props: {
      id: 's2',
      title: 'Search',
      placeholder: 'Type',
      closeLabel: 'Close',
      keys: { open: 'open', choose: 'choose', close: 'close' },
    },
  },
  {
    id: 'segmented',
    component: 'SegmentedControl',
    props: { label: 'Vista', options: ['Lista', 'Grade'] },
  },
  {
    id: 'segmented-value',
    component: 'SegmentedControl',
    props: { label: 'Vista', options: ['Lista', 'Grade'], value: 'Grade' },
  },
  { id: 'select', component: 'Select', props: { id: 'sel', options: ['Um', 'Dois'] } },
  {
    id: 'select-all',
    component: 'Select',
    props: {
      id: 'sel2',
      options: ['Um', 'Dois'],
      value: 'Dois',
      empty: 'Escolha…',
      disabled: true,
      invalid: true,
      describedBy: 'h',
    },
  },
  {
    id: 'select-filter',
    component: 'Select',
    props: { id: 'sel3', filter: 'Etapa', options: ['Ideia', 'Rascunho'] },
  },
  {
    id: 'select-filter-counts',
    component: 'Select',
    props: {
      id: 'sel4',
      filter: 'Stage',
      empty: 'All',
      value: 'Draft',
      options: ['Idea', 'Draft'],
      counts: { '': 48, Idea: 4, Draft: 2 },
    },
  },
  { id: 'skip-link', component: 'SkipLink', props: {}, slots: { default: 'Pular' } },
  {
    id: 'skip-link-href',
    component: 'SkipLink',
    props: { href: '#main' },
    slots: { default: 'Skip' },
  },
  { id: 'stack', component: 'Stack', props: {}, slots: { default: 'x' } },
  { id: 'stack-props', component: 'Stack', props: { gap: 7, align: 'center', as: 'ol' } },
  { id: 'status', component: 'StatusOverlay', props: {}, slots: { default: 'Conteúdo' } },
  {
    id: 'status-loading',
    component: 'StatusOverlay',
    props: { state: 'loading', label: 'Salvando', as: 'form' },
  },
  {
    id: 'summary-list',
    component: 'SummaryList',
    props: {
      rows: [
        { key: 'Nome', value: 'Ana', change: { href: '#n', label: 'Mudar' } },
        { key: 'Hora', value: '9h' },
      ],
    },
  },
  { id: 'swatch', component: 'Swatch', props: { role: 'accent' } },
  { id: 'swatch-ok-surface', component: 'Swatch', props: { role: 'ok-surface' } },
  { id: 'switch', component: 'Switch', props: { label: 'Avisos' } },
  {
    id: 'switch-on',
    component: 'Switch',
    props: { label: 'Avisos', on: true, disabled: true, onLabel: 'On', offLabel: 'Off' },
  },
  {
    id: 'table',
    component: 'Table',
    props: {
      id: 't',
      caption: 'Tarefas',
      columns: [
        { label: 'Nome' },
        { label: 'Horas', align: 'end' },
        { label: 'Ações', hidden: true },
      ],
      rows: [
        ['Lavar', '2', 'Editar'],
        ['Passar', '1', 'Editar'],
      ],
    },
  },
  {
    id: 'table-compact',
    component: 'Table',
    props: {
      id: 't2',
      columns: [{ label: 'Nome' }, { label: 'Estado' }],
      rows: [['A', 'ok']],
      compact: true,
    },
  },
  {
    id: 'tab-list',
    component: 'TabList',
    props: {
      label: 'Parts of this post',
      items: [
        { text: 'Text', href: '#t', current: true },
        { text: 'Art', href: '#a' },
        { text: 'History', href: '#h' },
      ],
    },
  },
  {
    id: 'tab-list-count',
    component: 'TabList',
    props: {
      label: 'Parts',
      items: [
        { text: 'Text', href: '#t', count: 3, countLabel: '3 texts' },
        { text: 'Art', href: '#a', current: true },
        { text: 'History', href: '#h', count: 4 },
      ],
    },
  },
  { id: 'tag', component: 'Tag', props: {}, slots: { default: 'Novo' } },
  {
    id: 'tag-ok',
    component: 'Tag',
    props: { status: 'ok', sprite: '/s.svg' },
    slots: { default: 'Pronto' },
  },
  {
    id: 'tag-small',
    component: 'Tag',
    props: { status: 'error', size: 'small' },
    slots: { default: 'Falhou' },
  },
  {
    id: 'tag-plain',
    component: 'Tag',
    props: { variant: 'plain', status: 'ok' },
    slots: { default: 'Agendado' },
  },
  {
    id: 'tag-plain-small',
    component: 'Tag',
    props: { variant: 'plain', size: 'small' },
    slots: { default: 'Novo' },
  },
  {
    id: 'task-list',
    component: 'TaskList',
    props: {
      items: [
        { name: 'Dados', href: '#d', detail: 'Nome e hora', status: 'ok', word: 'Feito' },
        { name: 'Revisar', href: '#r', word: 'A fazer' },
      ],
    },
  },
  { id: 'text', component: 'Text', props: {}, slots: { default: 'Um parágrafo.' } },
  { id: 'text-input', component: 'TextInput', props: { id: 'ti' } },
  {
    id: 'text-input-all',
    component: 'TextInput',
    props: {
      id: 'ti2',
      invalid: true,
      describedBy: 'ti2-hint',
      width: 10,
      class: 'x',
      name: 'n',
      placeholder: 'p',
      required: true,
    },
  },
  { id: 'textarea', component: 'Textarea', props: { id: 'ta' } },
  {
    id: 'textarea-all',
    component: 'Textarea',
    props: { id: 'ta2', invalid: true, describedBy: 'h', rows: 4, class: 'x' },
  },
  {
    id: 'textarea-limit',
    component: 'Textarea',
    props: { id: 'ta3', limit: 280, describedBy: 'ta3-hint', rows: 3 },
  },
  {
    id: 'textarea-limit-invalid',
    component: 'Textarea',
    props: { id: 'ta4', limit: 10, invalid: true, overLabel: 'too many' },
  },
  { id: 'time', component: 'TimeInput', props: {} },
  {
    id: 'time-12',
    component: 'TimeInput',
    props: {
      hour: '07',
      minute: '30',
      cycle: '12',
      period: 'PM',
      hourLabel: 'Hour',
      minuteLabel: 'Minute',
      periodLabel: 'AM or PM',
      invalid: true,
      disabled: true,
    },
  },
  {
    id: 'visually-hidden',
    component: 'VisuallyHidden',
    props: {},
    slots: { default: 'Só ouvido' },
  },
  {
    id: 'toast',
    component: 'Toast',
    props: {
      title: 'Drafts are ready',
      link: { href: '#round', text: 'Open the round' },
      closeLabel: 'Close the alert',
    },
    slots: { default: 'A Mac mini as a server · 3 texts · now' },
  },
  {
    id: 'toast-ok',
    component: 'Toast',
    props: { status: 'ok', title: 'Post published', timeout: 5000, id: 't1', hidden: true },
  },
  {
    id: 'toast-warn',
    component: 'Toast',
    props: { status: 'warn', title: 'The session ends in 2 days', timeout: 0, sprite: '/s.svg' },
  },
  {
    id: 'toast-error',
    component: 'Toast',
    props: { status: 'error', title: 'The post was not published' },
    slots: { default: 'LinkedIn did not answer' },
  },
  { id: 'toast-stack', component: 'ToastStack', props: {} },
  {
    id: 'toast-stack-label',
    component: 'ToastStack',
    props: { label: 'Alerts' },
    slots: { default: 'Alerts' },
  },
  ...GLYPH_WORDS.flatMap(glyphCases),
];
