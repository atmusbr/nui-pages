/**
 * Mock de ambiente NUI (FiveM) para rodar a interface no navegador durante o
 * dev. Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://<resource>/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso.
 *
 * Esta NUI é um visualizador de imagem: o client manda `Open` com a URL da
 * imagem (Payload é uma string) e `Close` para fechar; o único callback de
 * volta é `Close` (App.vue → fetchNui("Close")).
 *
 * Todo o corpo fica atrás de `import.meta.env.DEV && isBrowser()`, então em
 * produção (`vite build`) vira código morto e some do bundle, e dentro do CEF
 * do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const RESOURCE = "pages";
  const BACKGROUND_URL = "https://atmusbr.github.io/background-blur.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";
  // Imagem de exemplo exibida no viewer ao abrir.
  const SAMPLE_IMAGE =
    "https://placehold.co/600x400/EEE/31343C?font=montserrat&text=Montserrat";

  // 1) Stub do resource name (usado por fetchNui).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => RESOURCE;
  }

  // 2) Intercepta as chamadas NUI (https://<resource>/<callback>).
  const realFetch = window.fetch.bind(window);

  const callbacks = {
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:pages|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: (url = SAMPLE_IMAGE) => send("Open", url),
    close: () => send("Close"),
  };

  const seed = () => {
    send("Open", SAMPLE_IMAGE);

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                            // abre o viewer com imagem de exemplo",
        "  nui.open('https://.../foto.png')      // abre com URL custom",
        "  nui.close()                           // fecha o viewer",
        "  nui.send('Open', 'https://.../x.png') // evento bruto",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  // Espera o mount/listeners (useNuiEvent registra no onMounted).
  setTimeout(seed, 50);
}
