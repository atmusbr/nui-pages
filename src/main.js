import { createApp } from "vue";
import App from "./App.vue";
import isBrowser from "@utils/isBrowser";
import "./style.css";

async function bootstrap() {
  // Mock de ambiente NUI só no dev em navegador (fora do CEF do FiveM).
  // `await` garante o patch de fetch ativo ANTES do mount/onMounted.
  if (import.meta.env.DEV && isBrowser()) {
    await import("./mock/browser");
  }
  createApp(App).mount("#app");
}

bootstrap();
