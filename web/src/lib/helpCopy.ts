import { i18n } from "./i18n";

/** Live-translated plain-language help copy backed by the active i18n locale. */
export const helpCopy = {
  get sidebar() {
    return i18n.m.help.sidebar;
  },
  get topbar() {
    return i18n.m.help.topbar;
  },
  get ask() {
    return i18n.m.help.ask;
  },
  get home() {
    return i18n.m.help.home;
  },
  get overview() {
    return i18n.m.help.overview;
  },
  get hubPages() {
    return i18n.m.help.hubPages;
  },
  get terms() {
    return i18n.m.help.terms;
  },
  get money() {
    return i18n.m.help.money;
  },
  get seedStock() {
    return i18n.m.help.seedStock;
  },
  get resolve() {
    return i18n.m.help.resolve;
  },
  get startBatch() {
    return i18n.m.help.startBatch;
  },
  get email() {
    return i18n.m.help.email;
  },
  get printing() {
    return i18n.m.help.printing;
  },
};
