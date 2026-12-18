// Viledepths · app de escritorio (Rubén Samper)
// Arranca el servidor del juego en este PC (puerto 8666, el mismo de siempre, para que el progreso guardado se conserve),
// abre el juego en su ventana, abre el enlace para amigos (túnel de Cloudflare) y se actualiza sola desde GitHub.
const { app, BrowserWindow, ipcMain, shell, dialog } = require("electron");
// el juego se llamaba Twilight Vigil: se sigue usando su carpeta de datos para no perder ajustes ni progreso
app.setPath(
  "userData",
  require("path").join(app.getPath("appData"), "Twilight Vigil"),
);
const path = require("path"),
  fs = require("fs"),
  http = require("http"),
  https = require("https"),
  { fork, spawn } = require("child_process");

const PORT = 8666,
  HOME = `http://localhost:${PORT}/`,
  ROOT = path.join(__dirname, "..");
let win = null,
  srv = null,
  tun = null,
  tunUrl = "",
  upd = { state: "idle" };
// ajustes de la app (por ahora, pantalla completa), en la carpeta de datos de la app
const cfgFile = () => path.join(app.getPath("userData"), "ajustes.json");
const cfg = () => {
  try {
    return JSON.parse(fs.readFileSync(cfgFile(), "utf8"));
  } catch (e) {
    return {};
  }
};
const saveCfg = (o) => {
  try {
    fs.writeFileSync(cfgFile(), JSON.stringify({ ...cfg(), ...o }));
  } catch (e) {}
};

if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => {
  if (win) {
    if (win.isMinimized()) win.restore();
    win.focus();
  }
});

// ---------- servidor local
const alive = () =>
  new Promise((res) => {
    const q = http.get(HOME + "index.html", (r) => {
      r.resume();
      res(r.statusCode === 200);
    });
    q.on("error", () => res(false));
    q.setTimeout(800, () => {
      q.destroy();
      res(false);
    });
  });
async function startServer() {
  if (await alive())
    return; /* ya hay uno abierto (por ejemplo, el de Jugar.bat): se usa ese */
  srv = fork(path.join(ROOT, "server.js"), [String(PORT)], {
    cwd: ROOT,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    stdio: "ignore",
  });
  srv.on("exit", () => {
    srv = null;
  });
  for (let i = 0; i < 50; i++) {
    if (await alive()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
}

// ---------- ventana
function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: "#0d0907",
    title: "Viledepths",
    autoHideMenuBar: true,
    show: false,
    fullscreen: !!cfg().full,
    icon: path.join(ROOT, "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });
  win.setMenuBarVisibility(false);
  win.once("ready-to-show", () => win.show());
  // los enlaces externos (GitHub, licencias) se abren en el navegador, no en el juego
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!allowed(url)) {
      e.preventDefault();
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
    }
  });
  win.webContents.on(
    "did-fail-load",
    (e, code, description, url, mainFrame) => {
      let host = "";
      try {
        host = new URL(url).hostname;
      } catch (x) {
        return;
      }
      if (!mainFrame || code === -3 || !host.endsWith(".trycloudflare.com"))
        return;
      dialog
        .showMessageBox(win, {
          type: "warning",
          title: "Enlace no disponible",
          message: "No se pudo abrir la partida.",
          detail:
            "El enlace de invitación ya no responde o la partida del anfitrión está cerrada. Pídele que genere un enlace nuevo.",
        })
        .then(() => {
          if (win && !win.isDestroyed()) return win.loadURL(HOME);
        })
        .catch((x) =>
          console.error("No se pudo mostrar el error del enlace:", x),
        );
    },
  );
  // F11: pantalla completa
  win.webContents.on("before-input-event", (e, i) => {
    if (i.type === "keyDown" && i.key === "F11") {
      setFull(!win.isFullScreen());
      e.preventDefault();
    }
  });
  win.on("enter-full-screen", () => {
    saveCfg({ full: true });
    send("full", true);
  });
  win.on("leave-full-screen", () => {
    saveCfg({ full: false });
    send("full", false);
  });
  win.on("closed", () => {
    win = null;
  });
  win.loadURL(HOME);
}

function setFull(v) {
  if (!win) return;
  win.setFullScreen(!!v);
  saveCfg({ full: !!v });
  send("full", !!v);
}

// solo se navega a tu propio juego o a la partida de un amigo
const allowed = (url) => {
  try {
    const u = new URL(url);
    return (
      (u.protocol === "http:" &&
        (u.hostname === "localhost" ||
          u.hostname === "127.0.0.1" ||
          /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(u.hostname))) ||
      (u.protocol === "https:" &&
        /\.trycloudflare\.com$/.test(u.hostname) &&
        u.hostname !== "api.trycloudflare.com")
    );
  } catch (e) {
    return false;
  }
};

// ---------- enlace para amigos: túnel rápido de Cloudflare
const CF =
  process.platform === "win32"
    ? "cloudflared-windows-amd64.exe"
    : process.platform === "darwin"
      ? "cloudflared-darwin-amd64.tgz"
      : "cloudflared-linux-amd64";
const cfPath = () =>
  path.join(
    app.getPath("userData"),
    process.platform === "win32" ? "cloudflared.exe" : "cloudflared",
  );
const send = (ch, o) => {
  if (win && !win.isDestroyed()) win.webContents.send(ch, o);
};
function download(url, to, hops = 0) {
  return new Promise((res, rej) => {
    https
      .get(url, { headers: { "user-agent": "Viledepths" } }, (r) => {
        if (
          r.statusCode >= 300 &&
          r.statusCode < 400 &&
          r.headers.location &&
          hops < 8
        ) {
          r.resume();
          return download(r.headers.location, to, hops + 1).then(res, rej);
        }
        if (r.statusCode !== 200) {
          r.resume();
          return rej(new Error("HTTP " + r.statusCode));
        }
        const tmp = to + ".tmp",
          f = fs.createWriteStream(tmp),
          total = +r.headers["content-length"] || 0;
        let got = 0,
          last = 0;
        r.on("data", (d) => {
          got += d.length;
          if (total && Date.now() - last > 300) {
            last = Date.now();
            send("tunnel", {
              state: "descargando",
              pct: Math.round((got / total) * 100),
            });
          }
        });
        r.pipe(f);
        f.on("finish", () =>
          f.close(() => {
            fs.renameSync(tmp, to);
            if (process.platform !== "win32") fs.chmodSync(to, 0o755);
            res();
          }),
        );
        f.on("error", rej);
      })
      .on("error", rej);
  });
}
async function openTunnel() {
  if (tun)
    return send(
      "tunnel",
      tunUrl ? { state: "listo", url: tunUrl } : { state: "abriendo" },
    );
  try {
    if (!fs.existsSync(cfPath())) {
      send("tunnel", { state: "descargando", pct: 0 });
      await download(
        "https://github.com/cloudflare/cloudflared/releases/latest/download/" +
          CF,
        cfPath(),
      );
    }
    send("tunnel", { state: "abriendo" });
    tunUrl = "";
    const child = spawn(
      cfPath(),
      ["tunnel", "--no-autoupdate", "--url", `http://localhost:${PORT}`],
      { windowsHide: true },
    );
    tun = child;
    let candidate = "",
      checking = false,
      slowTimer,
      failTimer,
      retryTimer;
    const clearTimers = () => {
      clearTimeout(slowTimer);
      clearTimeout(failTimer);
      clearTimeout(retryTimer);
    };
    const retry = () => {
      if (tun === child && !tunUrl && !retryTimer)
        retryTimer = setTimeout(() => {
          retryTimer = null;
          probe();
        }, 1500);
    };
    const probe = () => {
      if (tun !== child || !candidate || tunUrl || checking) return;
      checking = true;
      const req = https.get(candidate + "/", { timeout: 5000 }, (r) => {
        r.resume();
        checking = false;
        if (tun === child && r.statusCode === 200) {
          tunUrl = candidate;
          clearTimers();
          send("tunnel", { state: "listo", url: tunUrl });
        } else retry();
      });
      req.on("timeout", () => req.destroy(new Error("timeout")));
      req.on("error", () => {
        checking = false;
        retry();
      });
    };
    const read = (d) => {
      const m = String(d).match(
        /https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/,
      );
      if (m && !candidate) {
        candidate = tunUrl = m[0];
        clearTimers();
        send("tunnel", { state: "listo", url: tunUrl, nota: 1 });
      } /* se enseña en cuanto Cloudflare lo da; sin comprobarlo antes */
    };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("error", (e) => {
      if (tun !== child) return;
      clearTimers();
      tun = null;
      tunUrl = "";
      console.error("No se pudo iniciar cloudflared:", e);
      send("tunnel", {
        state: "error",
        msg: "No se pudo iniciar el túnel de Cloudflare. Comprueba la instalación y la conexión a Internet.",
      });
    });
    child.on("exit", () => {
      if (tun !== child) return;
      clearTimers();
      tun = null;
      tunUrl = "";
      send("tunnel", { state: "cerrado" });
    });
    slowTimer = setTimeout(() => {
      if (tun === child && !tunUrl) send("tunnel", { state: "lento" });
    }, 25000);
    failTimer = setTimeout(() => {
      if (tun !== child || tunUrl) return;
      tun = null;
      tunUrl = "";
      child.kill();
      send("tunnel", {
        state: "error",
        msg: "Cloudflare no ha dado ningún enlace. Pulsa Atrás y vuelve a crear la partida.",
      });
    }, 120000);
  } catch (e) {
    tun = null;
    send("tunnel", {
      state: "error",
      msg: "No se ha podido descargar el programa del enlace. Comprueba tu conexión y prueba otra vez.",
    });
  }
}
const closeTunnel = () => {
  if (tun) {
    try {
      tun.kill();
    } catch (e) {}
  }
  tun = null;
  tunUrl = "";
};

// ---------- actualizaciones automáticas desde las Releases de GitHub
function startUpdater() {
  if (!app.isPackaged) return;
  let autoUpdater;
  try {
    ({ autoUpdater } = require("electron-updater"));
  } catch (e) {
    return;
  }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  const st = (o) => {
    upd = o;
    send("update", o);
  };
  autoUpdater.on("update-available", (i) =>
    st({ state: "descargando", v: i.version }),
  );
  autoUpdater.on("download-progress", (p) =>
    st({ state: "descargando", v: upd.v, pct: Math.round(p.percent) }),
  );
  autoUpdater.on("update-downloaded", (i) => {
    st({ state: "lista", v: i.version });
    dialog
      .showMessageBox(win, {
        type: "info",
        buttons: ["Reiniciar ahora", "Más tarde"],
        defaultId: 0,
        cancelId: 1,
        title: "Viledepths",
        message: "Hay una versión nueva (" + i.version + ")",
        detail:
          "Ya está descargada. Se instala al reiniciar el juego; si eliges «Más tarde», se instalará al cerrarlo.",
      })
      .then((r) => {
        if (r.response === 0) {
          closeTunnel();
          autoUpdater.quitAndInstall();
        }
      });
  });
  autoUpdater.on("error", () => st({ state: "idle" }));
  autoUpdater.checkForUpdates().catch(() => {});
  setInterval(
    () => autoUpdater.checkForUpdates().catch(() => {}),
    60 * 60 * 1000,
  );
}

// ---------- lo que la página puede pedir
ipcMain.handle("info", () => ({
  version: app.getVersion(),
  home: HOME,
  tunnel: tunUrl,
  update: upd,
}));
ipcMain.on("tunnel-open", () => openTunnel());
ipcMain.on("tunnel-close", () => closeTunnel());
ipcMain.handle("join", (e, url) => {
  url = String(url || "").trim();
  if (!/^https?:\/\//.test(url)) url = "https://" + url;
  if (!allowed(url)) return false;
  const u = new URL(url);
  win.loadURL(u.origin + "/" + (u.hash || ""));
  return true;
}); /* conserva #sala-CODIGO para rellenar el código */
ipcMain.handle("get-full", () => !!(win && win.isFullScreen()));
ipcMain.on("set-full", (e, v) => setFull(v));
ipcMain.on("home", () => {
  if (win) win.loadURL(HOME);
});
// tu progreso (reliquias, huesos, logros) también se guarda en TU ordenador aunque juegues en el de un amigo
const PDIR = path.join(require("os").homedir(), "Vigilia Negra", "perfiles"),
  pfile = (n) => {
    n = String(n || "")
      .trim()
      .toLowerCase()
      .slice(0, 16);
    return n ? path.join(PDIR, Buffer.from(n).toString("hex") + ".json") : null;
  };
ipcMain.handle("prof-get", (e, n) => {
  const f = pfile(n);
  if (!f) return null;
  try {
    return JSON.parse(fs.readFileSync(f, "utf8"));
  } catch (x) {
    return null;
  }
});
ipcMain.handle("prof-put", (e, n, o) => {
  const f = pfile(n);
  if (!f || !o || typeof o !== "object" || typeof o.meta !== "object")
    return false;
  try {
    let old = null;
    try {
      old = JSON.parse(fs.readFileSync(f, "utf8"));
    } catch (x) {}
    if (old && old.meta && (old.meta.sv || 0) > (o.meta.sv || 0)) return false;
    const s = JSON.stringify({
      n: String(n).slice(0, 16),
      meta: o.meta,
      opt: o.opt && typeof o.opt === "object" ? o.opt : {},
      t: Date.now(),
    });
    if (s.length > 200000) return false;
    fs.mkdirSync(PDIR, { recursive: true });
    fs.writeFileSync(f + ".tmp", s);
    fs.renameSync(f + ".tmp", f);
    return true;
  } catch (x) {
    return false;
  }
});
ipcMain.on("quit", () => {
  try {
    closeTunnel();
  } catch (e) {}
  app.quit();
});
ipcMain.on("restart", () => {
  try {
    closeTunnel();
    require("electron-updater").autoUpdater.quitAndInstall();
  } catch (e) {}
});

app.whenReady().then(async () => {
  await startServer();
  createWindow();
  startUpdater();
});
app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => {
  closeTunnel();
  if (srv) {
    try {
      srv.kill();
    } catch (e) {}
  }
});
