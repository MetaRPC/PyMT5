# 🗺️ Mappa del progetto PyMT5

> L'intero progetto come un unico albero annotato, con collegamenti. **I collegamenti puntano alle *panoramiche* delle sezioni, mai alle singole pagine dei metodi** — apri una panoramica per approfondire i suoi metodi.

---

## 🧱 I tre livelli

PyMT5 è costruito su tre livelli disaccoppiati. Il tuo codice può entrare a qualsiasi livello.

| Livello | Sorgente | Cosa fa | Panoramica |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Comodità sopra Service: dimensionamento basato sul rischio, normalizzazione di prezzo/volume, helper per offset in points, chiusura/annullamento in blocco. | [Panoramica MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Facade tipizzato: signature pulite che restituiscono dati Python pronti all'uso (nessun proto grezzo). Ciò che la maggior parte del codice usa. | [Panoramica MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC di basso livello: request/reply proto, connect/session, riconnessione automatica, streaming. Tutto il resto è costruito su di esso. | [Panoramica MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Albero del repository

- **`PyMT5/`** — radice del repo (progetto di esempi/demo; l'SDK stesso è il pacchetto importabile `pymt5`)
  - **`src/pymt5/`** — il pacchetto che fai `import`
    - `mt5_service.py` — sorgente del **Livello 2** → [Panoramica MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — sorgente del **Livello 3** → [Panoramica MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — il livello gRPC di basso livello
    - `mt5_account.py` — sorgente del **Livello 1** → [Panoramica MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, helper di connessione e retry
    - `*_pb2.py` / `*_pb2_grpc.py` — stub gRPC / protobuf generati (il contratto grezzo)
  - **`examples/`** — demo eseguibili (il menu numerato), avviate da `main.py`
    - `main.py` — menu interattivo / runner CLI → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — helper condivisi (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (le tue credenziali MT5) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [Panoramica MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [Panoramica MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [Panoramica MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Panoramica Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — questo sito di documentazione (vedi la mappa qui sotto)
  - **`tests/`** — unit test
  - `mkdocs.yml` — configurazione del sito docs · `.github/workflows/` — CI

---

## 📚 Albero della documentazione

- **`docs/`**
  - [Home](../index.md) — pagina iniziale
  - **`All_Guides/`** — le guide (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes, …); sfoglia nella barra di navigazione a sinistra o sul [sito docs](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — documentazione gRPC di basso livello → [panoramica](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(pagine per-metodo all'interno)*
  - **`MT5Service/`** — documentazione del facade tipizzato → [panoramica](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(pagine per-metodo all'interno)*
  - **`MT5Sugar/`** — documentazione dell'API di comodità → [panoramica](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(pagine per-metodo all'interno)*
  - **`Strategies/`** — i cinque orchestratori → [panoramica](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(pagine per-strategia all'interno)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — asset e tema

> Le cartelle `MT5Account/`, `MT5Service/`, `MT5Sugar/` e `Strategies/` contengono pagine per-metodo / per-strategia. Per scelta progettuale questa mappa collega solo le loro **panoramiche** — ogni panoramica è l'indice delle proprie pagine di dettaglio.

---

## 🎯 Quale livello dovresti usare?

- **La maggior parte delle app di trading → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Il dimensionamento basato sul rischio e la normalizzazione automatica ti proteggono dai rifiuti per off-quote e volume non valido.
- **Esecuzione personalizzata → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Chiamate tipizzate quando gestisci da solo dimensionamento/normalizzazione.
- **Controllo a livello di protocollo → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Strutture proto grezze e stream.
