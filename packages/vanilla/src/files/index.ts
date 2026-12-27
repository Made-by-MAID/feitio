import { wireFileInputs } from './actions/wire-file-inputs.ts';

export {
  acceptsFile,
  checkFiles,
  type FileFacts,
  type FileKind,
  type FileRules,
  fileKind,
  fileSize,
  fileTypeLabel,
  fillWords,
  type RefusalWords,
  typesFromAccept,
} from './calculations/file-checks.ts';

/**
 * The FileInputs of a page: dropping files on the area, and every file chosen or dropped checked one
 * by one (type and size); the good ones reach the page in a feitio-files event, the others say why.
 */
export function files(window: Window, root: Document | HTMLElement = window.document): void {
  wireFileInputs(window, root);
}
