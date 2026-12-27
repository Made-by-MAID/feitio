import { anchors } from '@feitio/vanilla/anchor/source';
import { chats } from '@feitio/vanilla/chat/source';
import { dialogs } from '@feitio/vanilla/dialog/source';
import { forms } from '@feitio/vanilla/forms/source';
import { kanbans } from '@feitio/vanilla/kanban/source';
import { menus } from '@feitio/vanilla/menu/source';
import { schedules } from '@feitio/vanilla/schedule/source';
import { scrolls } from '@feitio/vanilla/scroll/source';
import { richTexts } from '@feitio/vanilla/text/source';
import { noticeApi } from './notices.ts';

/** The form controls of the page: Switch words, SegmentedControl choice, AM/PM, FilterField. */
export function wireForms(window: Window): void {
  forms(window);
}

/** The Dialogs of the page: openers, the typed confirmation, the reset on close. */
export function wireDialogs(window: Window): void {
  dialogs(window);
}

/** One Menu: its button, its list, the arrows. */
export function wireMenu(element: HTMLElement): void {
  menus(window, element);
}

/** One Notice: its close button and, when timed, its clock. */
export function wireNotice(element: HTMLElement): void {
  noticeApi(window).wire(element);
}

/** The ScrollFade or BackToTop next to this element (each one is wired once). */
export function wireScroll(element: HTMLElement): void {
  scrolls(window, element.parentElement ?? element);
}

/** One ScheduleCalendar: its steps and its view switch send feitio-schedule-navigate. */
export function wireSchedule(element: HTMLElement): void {
  schedules(window, element);
}

/** One Anchor: the smooth scroll to its sections and the link of the section in view. */
export function wireAnchor(element: HTMLElement): void {
  anchors(window, element.parentElement ?? element);
}

/** One Kanban: its tabs, dragging, the move button and the new card. */
export function wireKanban(element: HTMLElement): void {
  kanbans(window, element);
}

/** One ChatThread, ChatComposer or ProposalCard: following new messages, sending, deciding. */
export function wireChat(element: HTMLElement): void {
  chats(window, element);
}

/** One RichTextEditor: its tools, shortcuts, pasting and the Markdown in its hidden field. */
export function wireRichText(element: HTMLElement): void {
  richTexts(window, element);
}
