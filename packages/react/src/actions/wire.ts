import { anchors } from '@feitio/vanilla/anchor/source';
import { chats } from '@feitio/vanilla/chat/source';
import { comboboxes } from '@feitio/vanilla/combobox/source';
import { copies } from '@feitio/vanilla/copy/source';
import { dataTables } from '@feitio/vanilla/data-table/source';
import { dates } from '@feitio/vanilla/dates/source';
import { dialogs } from '@feitio/vanilla/dialog/source';
import { files } from '@feitio/vanilla/files/source';
import { forms } from '@feitio/vanilla/forms/source';
import { networkGraphs } from '@feitio/vanilla/graph/source';
import { infoTips } from '@feitio/vanilla/infotip/source';
import { kanbans } from '@feitio/vanilla/kanban/source';
import { markdownEditors } from '@feitio/vanilla/markdown/source';
import { menus } from '@feitio/vanilla/menu/source';
import { reorders } from '@feitio/vanilla/reorder/source';
import { schedules } from '@feitio/vanilla/schedule/source';
import { scrolls } from '@feitio/vanilla/scroll/source';
import { tabLists } from '@feitio/vanilla/tabs/source';
import { richTexts } from '@feitio/vanilla/text/source';
import { trees } from '@feitio/vanilla/tree/source';
import { treeViews } from '@feitio/vanilla/treeview/source';
import { noticeApi } from './notices.ts';
import { toastApi } from './toasts.ts';

/** The form controls of the page: Switch words, SegmentedControl choice, AM/PM, FilterField. */
export function wireForms(window: Window): void {
  forms(window);
}

/** The DateInputs, Calendars and DateRangeInputs of the page: typing, the popover, the keyboard. */
export function wireDates(window: Window): void {
  dates(window);
}

/** The copy Buttons of the page: copy, say so for two seconds, or select the text. */
export function wireCopies(window: Window): void {
  copies(window);
}

/** The FileInputs of the page: dropping on the area, and the files checked one by one. */
export function wireFiles(window: Window): void {
  files(window);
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

/** One TabList: the current tab in view on a phone, and the soft edges. */
export function wireTabList(element: HTMLElement): void {
  tabLists(window, element);
}

/** One Toast: its close button and, when timed, its clock; in sight in a stack, it arrives on top. */
export function wireToast(element: HTMLElement): void {
  toastApi(window).wire(element);
}

/** One DataTable: its row boxes, the header box and the selection bar. */
export function wireDataTable(element: HTMLElement): void {
  dataTables(window, element);
}

/** One ChatThread, ChatComposer or ProposalCard: following new messages, sending, deciding. */
export function wireChat(element: HTMLElement): void {
  chats(window, element);
}

/** One RichTextEditor: its tools, shortcuts, pasting and the Markdown in its hidden field. */
export function wireRichText(element: HTMLElement): void {
  richTexts(window, element);
}

/** One Combobox or MultiSelector: typing, the arrows, picking, the tags. */
export function wireCombobox(element: HTMLElement): void {
  comboboxes(window, element);
}

/** One CheckboxTree: its groups' checkboxes and counts, opening and closing. */
export function wireTree(element: HTMLElement): void {
  trees(window, element);
}

/** One ReorderableChecklist or ReorderableTiles: the handles, by keyboard and by dragging. */
export function wireReorder(element: HTMLElement): void {
  reorders(window, element);
}

/** One Tree: the one Tab stop, the arrows, type-ahead; opening a folder says so (feitio-treeview-toggle). */
export function wireTreeView(element: HTMLElement): void {
  treeViews(window, element);
}

/** One InfoTip: the pointer resting, the focus, a tap, Esc; one open at a time. */
export function wireInfoTip(element: HTMLElement): void {
  infoTips(window, element);
}

/** One MarkdownEditor: its views, Tab and Esc, the notes after "[[", the broken links. */
export function wireMarkdownEditor(element: HTMLElement): void {
  markdownEditors(window, element);
}

/** One NetworkGraph: its drawing, pan and zoom, picking, the keyboard and the table switch. */
export function wireNetworkGraph(element: HTMLElement): void {
  networkGraphs(window, element);
}
