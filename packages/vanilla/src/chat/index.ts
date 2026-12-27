import { wireComposers } from './actions/wire-composers.ts';
import { wireProposals } from './actions/wire-proposals.ts';
import { wireThreads } from './actions/wire-threads.ts';

export type { ChatSendDetail } from './actions/wire-composers.ts';
export type { ProposalDecideDetail } from './actions/wire-proposals.ts';
export type { ChatRetryDetail } from './actions/wire-threads.ts';
export { canSend, draftKey, nearEnd, sendKey } from './calculations/chat.ts';

/**
 * The conversation of a page, or of a part of it: ChatThread (it follows new messages only for someone
 * at its end; "New messages" for someone reading above; feitio-chat-retry), ChatComposer (Enter sends,
 * the unsent text survives a reload; feitio-chat-send) and ProposalCard (feitio-proposal-decide).
 */
export function chats(window: Window, root: ParentNode = window.document): void {
  wireThreads(window, root);
  wireComposers(window, root);
  wireProposals(window, root);
}
