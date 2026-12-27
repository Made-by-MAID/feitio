import { expect, test } from 'bun:test';
import { Window as HappyWindow } from 'happy-dom';
import { INFOTIP_LINGER, INFOTIP_REST, infoTips } from '../index.ts';

const markup = `<h2>Close in meaning</h2>
<span class="feitio-infotip"><button type="button" aria-label="About Close in meaning" aria-describedby="tip-a">i</button><span class="feitio-infotip-bubble" id="tip-a" role="tooltip" popover="manual">Notes that talk about the same things.</span></span>
<span class="feitio-infotip"><button type="button" aria-label="About Links" aria-describedby="tip-b">i</button><span class="feitio-infotip-bubble" id="tip-b" role="tooltip" popover="manual">Links between notes.</span></span>
<button type="button" id="elsewhere">Elsewhere</button>`;

function page() {
  const window = new HappyWindow({ width: 1000, height: 800 });
  window.document.body.innerHTML = markup;
  infoTips(window as unknown as Window);
  const doc = window.document as unknown as Document;
  const mark = (id: string) => doc.querySelector(`[aria-describedby="${id}"]`) as HTMLElement;
  const bubble = (id: string) => doc.getElementById(id) as HTMLElement;
  const open = (id: string) => mark(id).hasAttribute('data-open') && !bubble(id).hidden;
  function pointer(target: Element, type: string, pointerType = 'mouse') {
    target.dispatchEvent(
      new window.PointerEvent(type, {
        bubbles: type !== 'pointerenter' && type !== 'pointerleave',
        pointerType,
      }) as unknown as Event,
    );
  }
  async function wait(ms: number) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  function key(name: string) {
    doc.dispatchEvent(
      new window.KeyboardEvent('keydown', { key: name, bubbles: true }) as unknown as Event,
    );
  }
  function click(target: HTMLElement, detail = 1) {
    target.dispatchEvent(
      new window.MouseEvent('click', { bubbles: true, detail }) as unknown as Event,
    );
  }
  return { window, doc, mark, bubble, open, pointer, wait, key, click };
}

test('the pointer resting on the "i" opens it, placed against it; passing by opens nothing', async () => {
  const { mark, bubble, open, pointer, wait } = page();
  pointer(mark('tip-a'), 'pointerenter');
  pointer(mark('tip-a'), 'pointerleave');
  await wait(INFOTIP_REST + 50);
  expect(open('tip-a')).toBe(false);
  pointer(mark('tip-a'), 'pointerenter');
  await wait(INFOTIP_REST + 50);
  expect(open('tip-a')).toBe(true);
  expect(mark('tip-a').hasAttribute('data-open')).toBe(true);
  expect(bubble('tip-a').dataset.side).toBe('below');
  expect(bubble('tip-a').style.top).toMatch(/px$/);
});

test('it stays while the pointer moves onto the bubble, and a second after it leaves both', async () => {
  const { mark, bubble, open, pointer, wait } = page();
  pointer(mark('tip-a'), 'pointerenter');
  await wait(INFOTIP_REST + 50);
  pointer(mark('tip-a'), 'pointerleave');
  pointer(bubble('tip-a'), 'pointerenter');
  await wait(INFOTIP_LINGER + 50);
  expect(open('tip-a')).toBe(true);
  pointer(bubble('tip-a'), 'pointerleave');
  await wait(INFOTIP_LINGER / 2);
  expect(open('tip-a')).toBe(true);
  await wait(INFOTIP_LINGER / 2 + 100);
  expect(open('tip-a')).toBe(false);
  expect(mark('tip-a').hasAttribute('data-open')).toBe(false);
});

test('the keyboard focus opens it at once; Esc closes it and the focus stays', () => {
  const { doc, mark, open, key } = page();
  mark('tip-a').focus();
  expect(open('tip-a')).toBe(true);
  key('Escape');
  expect(open('tip-a')).toBe(false);
  expect(doc.activeElement).toBe(mark('tip-a'));
  mark('tip-a').blur();
  expect(open('tip-a')).toBe(false);
});

test('a click focuses the "i" without the keyboard rule, and opens it at once', () => {
  const { mark, open, pointer, click } = page();
  pointer(mark('tip-a'), 'pointerdown');
  mark('tip-a').focus();
  expect(open('tip-a')).toBe(false);
  pointer(mark('tip-a'), 'pointerup');
  click(mark('tip-a'));
  expect(open('tip-a')).toBe(true);
});

test('a tap toggles it, a tap elsewhere closes it; touch has no hover', async () => {
  const { doc, mark, open, pointer, wait, click } = page();
  pointer(mark('tip-a'), 'pointerenter', 'touch');
  pointer(mark('tip-a'), 'pointerdown', 'touch');
  pointer(mark('tip-a'), 'pointerup', 'touch');
  // The finger lifts, then the button takes the focus, then the click.
  mark('tip-a').focus();
  click(mark('tip-a'));
  expect(open('tip-a')).toBe(true);
  pointer(mark('tip-a'), 'pointerleave', 'touch');
  await wait(INFOTIP_LINGER + 50);
  expect(open('tip-a')).toBe(true);
  pointer(mark('tip-a'), 'pointerdown', 'touch');
  click(mark('tip-a'));
  expect(open('tip-a')).toBe(false);
  pointer(mark('tip-a'), 'pointerdown', 'touch');
  click(mark('tip-a'));
  pointer(doc.getElementById('elsewhere') as HTMLElement, 'pointerdown', 'touch');
  expect(open('tip-a')).toBe(false);
});

test('Enter on the focused "i" closes it and opens it again', () => {
  const { mark, open, click } = page();
  mark('tip-a').focus();
  click(mark('tip-a'), 0);
  expect(open('tip-a')).toBe(false);
  click(mark('tip-a'), 0);
  expect(open('tip-a')).toBe(true);
});

test('open, it follows the "i" when the page scrolls or the window changes', () => {
  const { window, mark, bubble } = page();
  mark('tip-a').focus();
  bubble('tip-a').style.top = '';
  window.dispatchEvent(new window.Event('scroll'));
  expect(bubble('tip-a').style.top).toMatch(/px$/);
  bubble('tip-a').style.top = '';
  window.dispatchEvent(new window.Event('resize'));
  expect(bubble('tip-a').style.top).toMatch(/px$/);
  mark('tip-a').blur();
  bubble('tip-a').style.top = '';
  window.dispatchEvent(new window.Event('scroll'));
  expect(bubble('tip-a').style.top).toBe('');
});

test('only one is open at a time', () => {
  const { mark, open } = page();
  mark('tip-a').focus();
  mark('tip-b').focus();
  expect(open('tip-b')).toBe(true);
  expect(open('tip-a')).toBe(false);
});

test('wiring twice adds nothing; a tip can be wired as the root; one with no bubble is skipped', () => {
  const { window, doc, mark, open } = page();
  infoTips(window as unknown as Window, doc.querySelector('.feitio-infotip') as HTMLElement);
  const lone = doc.createElement('span');
  lone.className = 'feitio-infotip';
  lone.innerHTML = '<button type="button" aria-describedby="nowhere">i</button>';
  doc.body.append(lone);
  infoTips(window as unknown as Window, lone);
  mark('tip-a').focus();
  expect(open('tip-a')).toBe(true);
});
