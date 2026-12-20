# Getting Started con PyMT5

> **Configurazione rapida e panoramica** - Inizia ad automatizzare il tuo trading con PyMT5 (Python per MetaTrader 5) in pochi minuti.

---

## 🎯 Che cos'è PyMT5?

**PyMT5** è una libreria client Python di livello industriale e type-safe per interagire con i terminali **MetaTrader 5** tramite **gRPC** ad alte prestazioni. Elimina i complessi wrapper C++ DLL e fornisce un trading programmatico diretto e affidabile.

È organizzato in **tre livelli** che puoi combinare liberamente:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC grezzo, protobuf in ingresso/uscita, controllo completo.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — oggetti tipizzati, argomenti semplici.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helper in una riga.

Vedi la [Project Map](PROJECT_MAP.md) per capire come si incastrano insieme.

### 🌟 Vantaggi chiave

-  **Throughput elevato**: streaming gRPC nativo per tick di prezzo ed esecuzione trade in meno di un millisecondo.
-  **Architettura a tre livelli**: gRPC di basso livello (`MT5Account`), metodi wrapper tipizzati (`MT5Service`) e comodità di alto livello (`MT5Sugar`).
-  **Connessione resiliente**: riconnessione automatica, backoff esponenziale e riparazione trasparente del canale.
-  **Copertura completa**: l'intera API del terminale MT5 — account, dati di mercato, trading e streaming in tempo reale — su tre livelli.

---

## 📦 Installazione e download

Due modi per usare PyMT5 — prendi **il nostro progetto pronto all'uso**, oppure prendi **solo gli stub protobuf** e costruisci il tuo client.

### 1 · Prendi il nostro progetto (consigliato)

L'intera cosa che abbiamo costruito: i tre livelli (`MT5Sugar` / `MT5Service` / `MT5Account`), i wrapper tipizzati e gli stub generati — tutto già collegato. L'SDK a tre livelli è fornito **con il repository**, quindi clonalo e installa il client di basso livello da `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installs MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # read-only first run
```

Questo ti dà `MT5Account` (basso livello) dal pacchetto `MetaRpcMT5` installato, **più** `MT5Service` e `MT5Sugar` (i livelli intermedio/alto in `src/pymt5/`) e gli `examples/` eseguibili.

> 🎓 **Nuovo qui? Inizia con il repo completo (il `git clone` qui sopra).** È il modo migliore per entrare: ottieni tutti e **tre i livelli** affiancati (`MT5Account` → `MT5Service` → `MT5Sugar`) ed **esempi pronti scritti su ciascuno di essi** che puoi eseguire e leggere. Impara prima l'SDK in questo modo — solo quando ti senti a tuo agio dovresti considerare di costruirne uno tuo dai proto grezzi (opzione 2 qui sotto).

> Entrambe le forme di import funzionano: `from MetaRpcMT5 import MT5Account` e `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Prendi solo i proto e costruiscilo da solo (gRPC grezzo)

**Per uso avanzato — dopo aver imparato l'SDK.** Salta i nostri livelli e parla al gateway direttamente dagli stub generati. Gli stub sono forniti nella cartella **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` e gli helper).

**Scarica solo la cartella `package/`** (non l'intero repo) — ad esempio:

```bash
# A) quickest — grab only the subfolder (no git history)
npx degit MetaRPC/PyMT5/package package

# B) pure git — sparse-checkout only package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Poi installa accanto il runtime gRPC + protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

I sorgenti **`.proto`** grezzi (per rigenerare gli stub per un altro linguaggio o versione) sono sul **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Gli stub non sono autonomi — prendi l'intera cartella `package/MetaRpcMT5/`, non i singoli file.** Ogni `*_pb2.py` importa in modo incrociato i suoi file fratelli e la sottocartella `helpers/`. Questo percorso ti dà **gRPC grezzo senza l'SDK a 3 livelli** — vedi il [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key e autenticazione

La connessione agli endpoint di produzione MetaRPC (`mt5.mrpc.pro:443`) richiede una API key:

1. **Registrati**: crea un account gratuitamente su [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Genera la API Key**: nella dashboard del tuo MetaRPC Portal su [https://mrpc.pro/my](https://mrpc.pro/my), vai su **API Keys** per generare e copiare il tuo token API personale.
3. **Configura la connessione**: passa la tua API key / token insieme all'indirizzo del server (`mt5.mrpc.pro:443`) nelle tue impostazioni di connessione — oppure imposta la variabile d'ambiente `MRPC_API_KEY` invece di scriverla direttamente nel codice.

> 💡 **`TRIAL` / senza chiave.** Non hai ancora un account? Passa il valore letterale `TRIAL` come chiave per connetterti per un primo sguardo. La tua chiave personale — gratuita dalla registrazione — è per l'uso normale.

Avrai bisogno anche di un account MT5 **demo** (login / password / server, ad es. `MetaQuotes-Demo`) — vedi [MT5 for Beginners](MT5_For_Beginners.md) per crearne uno (un click per $1, oppure gratis tramite il terminale MT5).

### 🆔 Il Session ID è automatico

Non chiami mai `GetId` né fornisci un header `id`. Su `Connect` / `ConnectEx` il server genera un GUID di sessione del terminale (`terminalInstanceGuid`) e l'SDK lo collega — insieme alla tua `APIKey` — a ogni richiesta e stream successivi automaticamente.

---

## 🔌 Connettiti e leggi l'account

Il client di basso livello è tutto ciò che serve per connettersi e leggere:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Un primo trade (demo)

Avvolgi l'account in **Sugar** per fare trading in una riga sul tuo account demo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # tiny demo position
print("aperto #", ticket)
await sugar.close_position(ticket)
```

Gli helper di trading sollevano un'eccezione in caso di rifiuto del broker — avvolgili in `try/except`. Vedi [Return Codes e il modello degli error](RETURN_CODES_REFERENCE.md).

---

## 🪜 Scendere di un livello

Sugar avvolge Service, e Service avvolge Account — ricorri a un livello più basso ogni volta che hai bisogno di qualcosa che quello più alto non espone:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Percorso di lettura della documentazione

Per ottenere il massimo da PyMT5, segui questo ordine di lettura suggerito:

1.  **[Your First Project](Your_First_Project.md)** - Costruisci ed esegui un progetto funzionante in 10 minuti.
2.  **[Project Map](PROJECT_MAP.md)** - Comprendi i 3 livelli architetturali e il flusso di interazione.
3.  **[Glossary](GLOSSARY.md)** - Terminologia essenziale di MetaTrader 5 e del trading algoritmico.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Guida passo-passo alla configurazione del terminale e all'account demo.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Iscriviti a tick, trade, DOM e aggiornamenti delle posizioni.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Riferimento completo dei codici di ritorno del broker e del gateway.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - Come PyMT5 si abbina al **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) per replicare i trade tra account.
