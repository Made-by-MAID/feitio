import { describe, expect, test } from 'bun:test';
import type { ComponentDefinition } from '../modules/catalog/data/component-definition.ts';
import { buttonComponent } from './actions-inputs/button.ts';
import { checkboxComponent } from './actions-inputs/checkbox.ts';
import { linkCardComponent } from './actions-inputs/link-card.ts';
import { segmentedControlComponent } from './actions-inputs/segmented-control.ts';
import { textInputComponent } from './actions-inputs/text-input.ts';
import { noticeComponent } from './feedback-status/notice.ts';
import { tagComponent } from './feedback-status/tag.ts';
import { iconComponent } from './foundations/icon.ts';
import { breadcrumbsComponent } from './navigation/breadcrumbs.ts';
import { tabListComponent } from './navigation/tab-list.ts';

const byKey: Record<string, ComponentDefinition> = {
  button: buttonComponent,
  'text-input': textInputComponent,
  checkbox: checkboxComponent,
  tag: tagComponent,
  notice: noticeComponent,
  'link-card': linkCardComponent,
  'tab-list': tabListComponent,
  'segmented-control': segmentedControlComponent,
  breadcrumbs: breadcrumbsComponent,
  icon: iconComponent,
};

function referenceMarkup(setKey: string, props: readonly string[]): string | undefined {
  return byKey[setKey]?.reference(setKey, props);
}

describe('referenceMarkup', () => {
  test("writes the HTML of Feitio's React components for each set", () => {
    expect(referenceMarkup('button', ['primary', 'small', 'yes', 'disabled'])).toBe(
      '<button class="feitio-button" data-ref data-variant="primary" data-size="small" disabled><svg class="feitio-icon" aria-hidden="true"><use href="#feitio-check"/></svg>Save</button>',
    );
    expect(referenceMarkup('button', ['default', 'medium', 'no', 'hover'])).toContain(
      'var(--feitio-shadow-lift)',
    );
    expect(referenceMarkup('text-input', ['full', 'error'])).toContain('aria-invalid="true"');
    expect(referenceMarkup('text-input', ['4', 'focus'])).toContain('outline-offset');
    expect(referenceMarkup('text-input', ['full', 'disabled'])).toContain(' disabled');
    expect(referenceMarkup('checkbox', ['yes', 'disabled'])).toContain('checked disabled');
    expect(referenceMarkup('tag', ['dot-2', 'medium', 'yes'])).toBe(
      '<a class="feitio-tag" data-ref data-dot="2"><span class="dot" aria-hidden="true"></span>Folder</a>'.replace(
        '<a class',
        '<a href="#" class',
      ),
    );
    expect(referenceMarkup('tag', ['plain', 'small', 'no'])).toContain(
      'data-variant="plain" data-size="small">New',
    );
    expect(referenceMarkup('tag', ['warn', 'medium', 'no'])).toContain('#feitio-warn');
    expect(referenceMarkup('notice', ['error'])).toContain('data-status="error"');
    expect(referenceMarkup('notice', ['info'])).not.toContain('data-status');
    expect(referenceMarkup('link-card', ['hover'])).toContain('shadow-lift');
    expect(referenceMarkup('tab-list', ['yes'])).toContain('<span class="count">');
    expect(referenceMarkup('segmented-control', ['2', 'default'])).toContain(
      'aria-pressed="true">Week',
    );
    expect(referenceMarkup('breadcrumbs', ['3', 'default'])).toContain('Projects</a>');
    expect(referenceMarkup('breadcrumbs', ['2', 'default'])).toContain(
      'aria-current="page">Projects',
    );
    expect(referenceMarkup('icon', ['info'])).toContain('#feitio-info');
  });

  test('nothing for a set it does not know', () => {
    expect(referenceMarkup('kanban', [])).toBeUndefined();
    expect(buttonComponent.reference('tag', [])).toBeUndefined();
  });
});
