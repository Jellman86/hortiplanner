import { mount } from "svelte";
import App from "./App.svelte";
import "./app.css";
import { startAppUpdateWatch } from "./lib/appUpdate.svelte";
import { i18n } from "./lib/i18n";

startAppUpdateWatch();

const target = document.getElementById("app");
if (!target) {
  throw new Error("Missing app element");
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const register = () => {
    void navigator.serviceWorker.register("/sw.js");
  };
  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
}

void i18n.ready.finally(() => {
  mount(App, { target });
});
