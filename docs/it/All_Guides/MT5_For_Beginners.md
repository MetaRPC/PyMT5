# MT5 per principianti: i tuoi primi passi nel trading

Benvenuto! Questa guida è pensata per principianti assoluti che non hanno mai lavorato con MetaTrader 5 o con il trading. Ti accompagneremo attraverso tutto ciò che devi sapere per iniziare.

---

## Che cos'è MetaTrader 5 (MT5)?

**MetaTrader 5** è una potente piattaforma di trading usata da milioni di trader in tutto il mondo. Ti permette di:

- Fare trading su forex, azioni, materie prime e criptovalute
- Analizzare i mercati con grafici e indicatori
- Eseguire strategie di trading automatizzate
- Monitorare le tue posizioni in tempo reale

Pensa a MT5 come alla tua "cabina di pilotaggio" per accedere ai mercati finanziari. PyMT5 ti permette di controllare questa cabina di pilotaggio in modo programmatico usando Python.

---

## Account demo vs reale: inizia in sicurezza

### Perché iniziare con un account demo?

Un **account demo** è un account di pratica senza rischi con denaro virtuale. Ti consigliamo **vivamente** di iniziare con la demo per diversi motivi:

- ✅ **Rischio zero** - fai pratica con fondi virtuali (tipicamente $10,000 - $100,000)
- ✅ **Condizioni di mercato reali** - prezzi live e comportamento reale del mercato
- ✅ **Impara la piattaforma** - comprendi come funziona MT5 prima di rischiare denaro reale
- ✅ **Testa il tuo codice** - perfetto per sviluppare e testare le tue applicazioni PyMT5

### Account reale

Un **account reale** usa il tuo denaro reale. Passa al trading reale solo quando:

- Capisci come funziona MT5
- Hai testato a fondo le tue strategie sulla demo
- Sei consapevole dei rischi coinvolti

---

## Quick Start: creare un account demo

Puoi ottenere un account demo MT5 in due modi — **istantaneamente per $1** tramite l'Explorer MetaRPC, oppure **gratis** creandone uno nel terminale MT5 (il percorso passo-passo qui sotto).

### ⚡ Il più veloce — un click su mrpc.pro ($1)

Il **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (un playground API live) crea un account demo istantaneamente — nessuna installazione del terminale:

1. Apri il **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (accedi prima). La tua **API key** è già mostrata in alto (*Active* · **Copy key**).
2. Il **server** demo **è fissato a `MetaQuotes-Demo`**. Clicca **Open demo account ($1)**. Il **$1 viene addebitato sul tuo saldo MetaRPC** (l'account che detiene la tua API key) — *non* su un broker.
3. La demo viene creata **istantaneamente** con **login / password / server** pronti — puoi persino eseguire vere chiamate API direttamente su quella pagina (la chiave viene collegata automaticamente).

Copia **login / password / server** della demo e passa direttamente a [Getting Started](GETTING_STARTED.md) per connetterti da Python.

### 🖥️ Gratis — crea una demo nel terminale MT5

Il percorso senza costi: crea un account demo MetaQuotes direttamente attraverso l'applicazione del terminale MT5. Il resto di questa sezione lo illustra passo per passo.

### Passo 1️⃣: scarica e installa il terminale MT5

1. Visita il sito ufficiale di MetaTrader: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. Scarica la versione per il tuo sistema operativo (Windows/Mac/Linux)

3. Installa l'applicazione

---

### Passo 2️⃣: avvia MT5 e individua il pannello Navigator

Quando apri l'applicazione MetaTrader 5, di solito vedrai una finestra popup che offre di:

- Registrarti alla community MQL

- Aprire un nuovo account o accedere a uno esistente

Se questo popup non appare automaticamente, devi trovare il pannello **Navigator**.

![Navigator Panel Location](../Guide_Images/1.%20NAV.png)


**Trovare il pannello Navigator:**

Il pannello **Navigator** si trova di solito sul **lato sinistro** dello schermo, sotto il pannello **Market Watch**.

**Dentro il pannello Navigator** vedrai diverse sezioni:

- Accounts
- Subscriptions
- Indicators
- Expert Advisors
- E altre

---

### Passo 3️⃣: aprire un nuovo account demo

1. Nel pannello **Navigator**, trova la sezione **Accounts**
2. **Fai clic con il tasto destro** su "Accounts"
3. Seleziona **"Open an account"** dal menu contestuale

Questo aprirà il pannello di ricerca del server del broker.

---

### Passo 4️⃣: seleziona il server MetaQuotes Demo

Nella finestra di ricerca del broker, vedrai un elenco di server MT5 disponibili.

**Per il tuo primo account demo, useremo l'opzione più semplice:**

- Cerca **"MetaQuotes-Demo"** o **"MetaQuotes Ltd"** nell'elenco
- Questo è il server demo standard fornito dagli sviluppatori di MetaTrader
- Se non lo vedi subito, usa il campo di ricerca in alto per trovarlo

**Seleziona il server MetaQuotes** e clicca **Next**.

![MetaQuotes Server Selection](../Guide_Images/2.%20META.png)

---

### Passo 5️⃣: selezione del tipo di account

Nella schermata successiva, avrai delle opzioni:

- **Open a new demo account** (opzione in alto)
- Accedere a un account esistente (demo o reale)

**Seleziona "Open a new demo account"** e clicca **Next**.

![Open New Demo Account](../Guide_Images/3.%20OPEN.png)


---

### Passo 6️⃣: compila le tue informazioni personali

Ora vedrai un modulo che richiede i tuoi dati:

- **Name**: il tuo nome
- **Last Name**: il tuo cognome
- **Email**: il tuo indirizzo email
- **Phone**: opzionale (può essere saltato per la demo)
- **Account Type**: scegli le impostazioni di account che preferisci
- **Deposit**: importo virtuale (ad es. $10,000)
- **Leverage**: 1:100 è un buon punto di partenza
- **Currency**: USD, EUR, ecc.

**Spunta la casella** per accettare i termini e le condizioni, poi clicca **Next**.

![Personal Information Form](../Guide_Images/4.%20creator.png)

---

### Passo 7️⃣: salva le credenziali del tuo account

MT5 creerà ora il tuo account demo e mostrerà le tue credenziali:

**Credenziali importanti mostrate:**

- **Login**: il numero del tuo account (ad es. 591129415)
- **Password**: la tua master password per il trading
- **Investor Password**: password di sola lettura (per il monitoraggio)
- **Server**: nome del server (ad es. "MetaQuotes-Demo")

**⚠️ CRITICAMENTE IMPORTANTE**: **salva subito queste credenziali!** Ti serviranno per:

- Rientrare in MT5
- Configurare PyMT5 in `examples/0_common/settings.json`

Clicca **Finish** per completare la creazione dell'account.

![Account Credentials](../Guide_Images/5.%20OKK.png)

---

### Passo 8️⃣: configura PyMT5 con le tue credenziali

Ora che hai un account demo MT5, devi configurare PyMT5 per connetterti ad esso.

1. Apri il tuo progetto PyMT5
2. Vai su **`examples/0_common/settings.json`**
3. Inserisci le credenziali che hai appena salvato:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Note importanti:**

- **user**: sostituisci con il tuo numero di login
- **password**: sostituisci con la tua password
- **mt_cluster**: usa il nome esatto del server da MT5 (ad es. "MetaQuotes-Demo")
- **host, port, grpc_server**: forniti dal team MetaRPC (lasciali così come sono)
- **api_key**: la tua chiave MetaRPC; `"TRIAL"` funziona per provarlo (oppure imposta `MRPC_API_KEY`)

---

### Passo 9️⃣: verifica la connessione MT5

Tornando al terminale MT5:

1. MT5 dovrebbe accederti automaticamente al tuo nuovo account demo
2. Controlla l'**angolo in basso a destra** della finestra del terminale - dovresti vedere:
   - **Indicatore di connessione verde** (significa connesso al server)
   - **Il saldo del tuo account** (ad es. $10,000)

**Ora sei pronto per testare!**

---

### Passo 🔟: inizia a testare PyMT5

Con il tuo account demo MT5 creato e `settings.json` configurato, puoi iniziare a eseguire gli esempi:

```bash
# Navigate to the examples folder
cd examples

# Run your first example
python main.py 1

# Or run interactively
python main.py
```

Quando avvengono operazioni di trading, il saldo del tuo account demo aumenterà o diminuirà di conseguenza. **Sperimenta liberamente** - è denaro virtuale, quindi non c'è alcun rischio!

Tutti i trade eseguiti da PyMT5 appariranno nel tuo terminale MT5 in tempo reale.

---

## 💡 Concetti fondamentali del trading

Prima di automatizzare qualsiasi cosa, queste sono le poche idee che fanno quadrare il resto della documentazione.

### Le parole del denaro

| Termine | In una riga |
| ---- | ----------- |
| **Balance** | Il tuo denaro liquidato (nessun trade aperto conteggiato). |
| **Equity** | Balance **più** il profitto/perdita dei trade che hai aperti in questo momento. |
| **Margin** | Denaro "riservato" mentre un trade è aperto. |
| **Free margin** | Ciò che resta per aprire nuovi trade. |

Quando apri un trade, l'equity si muove tick dopo tick. Quando lo chiudi, il risultato confluisce nel balance. In PyMT5 questi sono `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` e `sugar.get_free_margin()`.

### Comprare e vendere

* **Buy** (andare long) — guadagni se il prezzo **sale**.
* **Sell** (andare short) — guadagni se il prezzo **scende**.

Fai trading in **lots** (volume). `0.01` è un micro lot — la più piccola dimensione tipica, perfetta per imparare.

Due modi per entrare:

* **Ordine a mercato** — eseguito **adesso** al prezzo corrente (`sugar.buy_market` / `sugar.sell_market`).
* **Ordine pendente** — attende un prezzo. Un **LIMIT** attende un prezzo migliore; uno **STOP** attende un breakout (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Proteggere un trade

* **Stop-Loss (SL)** — chiusura automatica se il prezzo ti va contro di una certa misura. Limita la perdita.
* **Take-Profit (TP)** — chiusura automatica una volta raggiunto il tuo target.

Impostali come prezzi, oppure lascia che l'SDK li calcoli dalle distanze in **pip**:

```python
# 20-pip stop, 40-pip target, sized automatically (risk 1% of balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Ordini, posizioni, operazioni

Questo confonde i nuovi arrivati, quindi ricorda:

* Un **ordine** è l'*istruzione*.
* Una **posizione** è il *trade aperto* risultante.
* Un'**operazione** (deal) è ciascuna *esecuzione* (fill) che costruisce una posizione.

Su MT5 queste sono cose **separate** (a differenza di MT4). Un BUY a mercato eseguito ti dà una **posizione**, identificata da un **ticket** — il numero che `buy_market()` restituisce e che `close_position(ticket)` accetta.

---

## 🧩 Comprendere i tipi di password MT5

MT5 usa **due tipi di password** per sicurezza e flessibilità:

### Master Password (password principale)

- **Accesso completo** al tuo account di trading
- Può aprire/chiudere trade, depositare/prelevare fondi, cambiare impostazioni
- **Questa è la password che hai creato** durante la registrazione dell'account
- Usa questa password per:
  - Trading (incluse le applicazioni PyMT5)
  - Cambiare le impostazioni dell'account
  - Prelevare fondi (account reali)

### Investor Password (password di sola lettura)

- **Accesso di sola visualizzazione** al tuo account
- Può vedere trade, saldo, storico - **ma non può fare trading**
- Utile per:
  - Condividere la tua performance di trading con altri (investitori, amici)
  - Monitorare il tuo account senza rischi
  - Strumenti di audit e analytics

**Come ottenere la tua investor password:**

1. In MT5, vai su **Tools → Options**
2. Seleziona la scheda **Server**
3. Clicca **Change** accanto a "Investor Password"
4. Imposta una nuova investor password

---

## Scegliere un broker (opzionale)

Anche se puoi usare il server demo MetaQuotes per fare pratica, potresti voler scegliere un broker specifico per:

- Trading reale in futuro
- Migliori condizioni demo (spread, strumenti)
- Supporto regionale specifico

### Broker MT5 popolari:

**Nota**: questo non è un consiglio finanziario. Fai sempre le tue ricerche prima di scegliere un broker.

- **IC Markets** - Popolare per forex e spread bassi
- **Pepperstone** - Ben regolamentato, adatto ai principianti
- **OANDA** - Ottima reputazione, accetta clienti statunitensi
- **XM** - Apertura account facile, molti tipi di account
- **RoboForex** - Buono per il trading automatizzato
- **FxPro** - Eccellenti condizioni di trading demo (usato negli esempi PyMT5)

### Cosa cercare:

- ✅ **Regolamentazione** - Verifica se è regolamentato da FCA, ASIC, CySEC, ecc.

- ✅ **Supporto MT5** - Assicurati che offrano MT5 (non solo MT4).

- ✅ **Account demo** - Demo gratuita senza scadenza (anche se gli account demo tipicamente durano 30 giorni, poi diventano inattivi).

- ✅ **Buoni spread** - Spread più bassi = costi di trading più bassi.

- ✅ **Assistenza clienti** - Supporto reattivo nella tua lingua.

---

## Cosa viene dopo?

Ora che hai un account demo e capisci le basi, sei pronto per:

### 1. Configurare PyMT5

Segui la nostra guida principale per iniziare a connettere PyMT5 al tuo account MT5:

👉 **[Getting Started con PyMT5](GETTING_STARTED.md)**

### 2. Comprendere l'architettura dell'API

PyMT5 è costruito su **tre livelli**, dal basso livello all'alto livello. Puoi scegliere da dove iniziare a seconda delle tue esigenze:

#### Livello 1: MT5Account (fondamento gRPC di basso livello)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- **Chiamate gRPC dirette** al terminale MT5
- **Fondamento di tutto** - tutti gli altri livelli lo usano internamente
- Massimo controllo e flessibilità
- Ideale per: utenti avanzati che hanno bisogno di un controllo granulare

#### Livello 2: MT5Service (wrapper comodi)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- **Metodi wrapper** sopra le chiamate gRPC di MT5Account
- Gestione degli error e parsing delle risposte semplificati
- Più facile da usare rispetto al gRPC grezzo
- Ideale per: la maggior parte degli scenari di trading comuni

#### Livello 3: MT5Sugar (helper di alto livello)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **Zucchero sintattico** e metodi di comodità
- Operazioni concatenabili, impostazioni predefinite intelligenti
- Il più intuitivo e adatto ai principianti
- Ideale per: prototipazione rapida e strategie semplici

---

## Promemoria importanti

### 🛡️ Sicurezza

- **Non condividere mai la tua master password** con nessuno
- Usa la investor password per strumenti di monitoraggio/analytics
- Tieni al sicuro le tue credenziali (usa i password manager)

### 📊 Gestione del rischio

- Gli account demo sono **senza rischi**, ma crea buone abitudini:
  - Usa sempre lo Stop Loss
  - Non rischiare più dell'1-2% per trade
  - Comprendi i calcoli di dimensionamento delle posizioni

### 🧪 Test

- Testa tutto il tuo codice PyMT5 **prima sulla demo**
- Verifica le strategie su settimane/mesi, non giorni
- Il paper trading (demo) non garantisce risultati reali

### 📚 Formazione

- Il trading ha una curva di apprendimento ripida
- Concentrati sull'imparare, non sul guadagnare
- Considera corsi, libri e community

---

## Comandi Python utili

### Installazione

```bash
# Install PyMT5 package with all dependencies
pip install MetaRpcMT5
```

### Eseguire gli esempi

```bash
# Navigate to examples folder first
cd examples

# Option 1: Run specific example by number
python main.py 1

# Option 2: Interactive menu
python main.py

# Option 3: Run example file directly
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Controllare l'ambiente

```bash
# Verify Python version (requires 3.8+)
python --version
```

---

**Pronto per iniziare a programmare?** Vai su [Getting Started](GETTING_STARTED.md) per connettere PyMT5 al tuo account MT5!

**Buona fortuna nel tuo percorso di trading! 🚀**
