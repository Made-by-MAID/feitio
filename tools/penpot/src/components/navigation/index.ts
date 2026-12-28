import type { ComponentDefinition } from '../../modules/catalog/data/component-definition.ts';
import { anchorComponent } from './anchor.ts';
import { appShellComponent } from './app-shell.ts';
import { backToTopComponent } from './back-to-top.ts';
import { breadcrumbsComponent } from './breadcrumbs.ts';
import { detailsComponent } from './details.ts';
import { footerComponent } from './footer.ts';
import { headerComponent } from './header.ts';
import { navComponent } from './nav.ts';
import { scrollFadeComponent } from './scroll-fade.ts';
import { searchComponent } from './search.ts';
import { tabListComponent } from './tab-list.ts';
import { treeComponent } from './tree.ts';

/** The components drawn so far for this file: one line per component, in any order (the file's list sets the order). */
export const definitions: readonly ComponentDefinition[] = [
  tabListComponent,
  breadcrumbsComponent,
  detailsComponent,
  anchorComponent,
  backToTopComponent,
  scrollFadeComponent,
  navComponent,
  treeComponent,
  headerComponent,
  footerComponent,
  searchComponent,
  appShellComponent,
];
