import { account } from "./account";
import { ask } from "./ask";
import { auth } from "./auth";
import { common } from "./common";
import { buying } from "./buying";
import { money } from "./money";
import { places } from "./places";
import { settings } from "./settings";
import { compliance } from "./compliance";
import { help } from "./help";
import { home } from "./home";
import { nav } from "./nav";
import { production } from "./production";
import { tray } from "./tray";
import { work } from "./work";

export const en = {
  common,
  auth,
  nav,
  account,
  help,
  home,
  tray,
  ask,
  work,
  production,
  compliance,
  buying,
  money,
  places,
  settings,
} as const;
