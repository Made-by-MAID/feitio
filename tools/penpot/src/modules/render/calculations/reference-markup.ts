/**
 * The HTML Feitio's React components render for each variant the pilot draws, with Feitio's own classes,
 * so its CSS draws the reference. States a page reaches by pointer or keyboard (hover, focus) are written
 * as the CSS they turn on. Returns undefined for a set or variant it does not know.
 */
function icon(name: string, style = ''): string {
  return `<svg class="feitio-icon" aria-hidden="true"${style ? ` style="${style}"` : ''}><use href="#feitio-${name}"/></svg>`;
}

const lift = 'box-shadow: var(--feitio-shadow-lift)';
const statusIcons: Record<string, string> = {
  info: 'info',
  ok: 'check',
  warn: 'warn',
  error: 'close',
};
const tagWords: Record<string, string> = {
  info: 'Rascunho',
  ok: 'Publicado',
  warn: 'Pendente',
  error: 'Falhou',
  plain: 'Novo',
};
const notices: Record<string, [string, string]> = {
  info: ['Rascunho salvo', 'Ninguém vê este texto até você publicar.'],
  ok: ['Publicado', 'O post já aparece no mural e no LinkedIn.'],
  warn: ['Falta a imagem', 'O post sai sem arte se você publicar agora.'],
  error: ['Não deu para salvar', 'A conexão caiu. Suas mudanças estão aqui, tente de novo.'],
};

function button([variant, size, withIcon, state]: readonly string[]): string {
  const attrs = [
    variant === 'default' ? '' : ` data-variant="${variant}"`,
    size === 'small' ? ' data-size="small"' : '',
    state === 'disabled' ? ' disabled' : '',
    state === 'hover' ? ` style="${lift}"` : '',
  ].join('');
  return `<button class="feitio-button" data-ref${attrs}>${withIcon === 'yes' ? icon('check') : ''}Salvar</button>`;
}

function input([state]: readonly string[]): string {
  const attrs = [
    state === 'error' ? ' aria-invalid="true"' : '',
    state === 'disabled' ? ' disabled' : '',
    state === 'focus'
      ? ' style="outline: var(--feitio-focus-width) solid var(--feitio-color-accent); outline-offset: var(--feitio-focus-offset)"'
      : '',
  ].join('');
  const error =
    state === 'error'
      ? `<span class="feitio-error-message">${icon('close')}Informe um e-mail válido</span>`
      : '';
  return `<div class="feitio-field" data-ref style="width: 320px"><label class="feitio-label">E-mail</label><input class="feitio-input" placeholder="voce@exemplo.com"${attrs}>${error}</div>`;
}

function checkbox([checked, state]: readonly string[]): string {
  const attrs = `${checked === 'yes' ? ' checked' : ''}${state === 'disabled' ? ' disabled' : ''}`;
  return `<label class="feitio-choice" data-ref><input type="checkbox"${attrs}>Avisar por e-mail</label>`;
}

function tag([kind = '', size, link]: readonly string[]): string {
  const dot = kind.startsWith('dot-') ? kind.slice(4) : undefined;
  const plain = kind === 'plain';
  const status = !plain && dot === undefined && kind !== 'info' ? kind : undefined;
  const element = link === 'yes' ? 'a href="#"' : 'span';
  const attrs = [
    plain ? ' data-variant="plain"' : '',
    status ? ` data-status="${status}"` : '',
    size === 'small' ? ' data-size="small"' : '',
    dot ? ` data-dot="${dot}"` : '',
  ].join('');
  const lead = dot
    ? '<span class="dot" aria-hidden="true"></span>'
    : !plain && size !== 'small'
      ? icon(statusIcons[kind] ?? 'info')
      : '';
  return `<${element} class="feitio-tag" data-ref${attrs}>${lead}${dot ? 'Pasta' : (tagWords[kind] ?? kind)}</${element.split(' ')[0]}>`;
}

function notice([status = 'info']: readonly string[]): string {
  const [title, body] = notices[status] ?? ['', ''];
  const attr = status === 'info' ? '' : ` data-status="${status}"`;
  return `<div class="feitio-notice" data-ref${attr} style="width: 400px">${icon(statusIcons[status] ?? 'info')}<strong>${title}</strong><p>${body}</p></div>`;
}

function linkCard([state]: readonly string[]): string {
  return `<a class="feitio-link-card" href="#" data-ref style="width: 320px${state === 'hover' ? `; ${lift}` : ''}"><strong>Agenda${icon('chevron-right')}</strong><span>O que vem nesta semana: reuniões, prazos e lembretes.</span></a>`;
}

function tabList([counts]: readonly string[]): string {
  const tabs = [
    ['Resumo', undefined],
    ['Posts', '12'],
    ['Rascunhos', '3'],
  ] as const;
  const items = tabs
    .map(([word, count], i) => {
      const badge =
        counts === 'yes' && count
          ? `<span class="count"><span aria-hidden="true">${count}</span></span>`
          : '';
      return `<li><a href="#"${i === 0 ? ' aria-current="page"' : ''}><span class="text">${word}</span>${badge}</a></li>`;
    })
    .join('');
  return `<nav class="feitio-tabs" data-ref style="width: 480px"><ul>${items}</ul></nav>`;
}

function segmented([pressed]: readonly string[]): string {
  const buttons = ['Dia', 'Semana', 'Mês']
    .map(
      (word, i) =>
        `<button type="button" aria-pressed="${String(i + 1) === pressed}">${word}</button>`,
    )
    .join('');
  return `<div class="feitio-segmented" data-ref role="group">${buttons}</div>`;
}

function breadcrumbs([levels]: readonly string[]): string {
  const [links, current] =
    levels === '3' ? [['Início', 'Projetos'], 'Feitio'] : [['Início'], 'Projetos'];
  const sep = `<span class="sep" aria-hidden="true">${icon('chevron-right')}</span>`;
  const items = links
    .map((word, i) => `<li>${i > 0 ? sep : ''}<a href="#">${word}</a></li>`)
    .join('');
  return `<nav class="feitio-breadcrumbs" data-ref style="display: inline-block"><ol>${items}<li>${sep}<span aria-current="page">${current}</span></li></ol></nav>`;
}

function iconSample([name = '']: readonly string[]): string {
  return `<span data-ref style="display: inline-block; width: 24px; height: 24px; line-height: 0; color: var(--feitio-color-text)">${icon(name, 'width: 24px; height: 24px; vertical-align: top')}</span>`;
}

const markups: Record<string, (props: readonly string[]) => string> = {
  button,
  input,
  checkbox,
  tag,
  notice,
  'link-card': linkCard,
  'tab-list': tabList,
  'segmented-control': segmented,
  breadcrumbs,
  icon: iconSample,
};

export function referenceMarkup(setKey: string, props: readonly string[]): string | undefined {
  return markups[setKey]?.(props);
}
