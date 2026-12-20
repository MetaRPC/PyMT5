# Glossario PyMT5

> Termini e concetti specifici del progetto. Questo glossario copre l'architettura, i componenti e la terminologia dell'automazione del trading di PyMT5 usati in tutto il codebase.

---

## 🏗️ Termini architetturali

### Architettura a tre livelli

Pattern di progettazione fondamentale di PyMT5 con tre livelli di astrazione:

- **Livello 1 (MT5Account):** comunicazione gRPC di basso livello con il terminale MT5
- **Livello 2 (MT5Service):** metodi wrapper con dataclass e tipi Python
- **Livello 3 (MT5Sugar):** metodi di comodità di alto livello con pattern pronti

---

### MT5Account

**🔹 Livello 1 - API di basso livello**

Livello di base che fornisce accesso diretto al terminale MT5 tramite il protocollo gRPC.

**Caratteristiche chiave:**

- Chiamate gRPC grezze al terminale MT5
- Resilienza della connessione integrata con riconnessione automatica
- Lavora con oggetti Request/Response protobuf
- Controllo completo, massima complessità
- **43 metodi async**, che coprono tutte le operazioni MT5
- Restituisce oggetti Data protobuf
- Riconnessione automatica con backoff esponenziale
- Gestione della sessione con tracciamento UUID

**Quando usarlo:** utenti avanzati che hanno bisogno di controllo granulare, integrazioni personalizzate, costruzione di wrapper personalizzati.

**Posizione:** `package/MetaRpcMT5/mt5_account.py` (~1900 righe) — la classe esportata da `MetaRpcMT5`

**Documentazione:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Livello 2 - API dei wrapper**

Livello intermedio che fornisce signature dei metodi semplificate senza la complessità dei proto.

**Caratteristiche chiave:**

- Restituisce tipi Python puliti (float, int, str, datetime)
- Scompatta automaticamente i wrapper .data di protobuf
- Converte Timestamp in oggetti datetime
- Conversione dei tipi (da proto a primitive/dataclass Python)
- Nomi dei metodi semplificati
- Nessuna normalizzazione automatica (controlli tu la precisione)
- **37 metodi** per scenari comuni
- Scopo principale: livello di middleware architetturale per MT5Sugar

**Distribuzione del valore:**

- ✅ **11 metodi ad valore ALTO/MOLTO ALTO** - Aggregano più chiamate RPC, scompattamento complesso di protobuf, conversioni datetime

- ⚪ **25 metodi a valore NESSUNO/BASSO** - Pass-through diretto o semplice estrazione di un singolo campo

**Quando usarlo:** costruzione di strategie personalizzate che richiedono più controllo di Sugar ma meno complessità di MT5Account.

**Posizione:** `src/pymt5/mt5_service.py` (1200+ righe)

**Documentazione:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Livello 3 - API di comodità**

API di alto livello per operazioni di trading comuni.

**Caratteristiche chiave:**

- Proprietà per accesso istantaneo (`await sugar.balance`)
- Supporto del context manager (`async with MT5Sugar(service) as sugar`)
- Enum invece di numeri magici (`Period.TODAY`, `OrderType.BUY`)
- Metodi unificati con impostazioni predefinite intelligenti
- Operazioni in una riga
- Type hint ovunque
- API più semplice, gestisce i casi limite
- **Miglior punto di partenza** per il 95% dei casi d'uso
- **62 metodi + 7 proprietà = 69 in totale**

**Funzionalità chiave:**

- `buy_market(symbol, volume)` - una riga per aprire una posizione
- `calculate_position_size(symbol, risk_percent, sl_pips)` - calcolo automatico del volume in base al rischio
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - apri con SL/TP in pips
- `get_balance()`, `get_equity()` - metodi async per le informazioni dell'account
- `close_all_positions()` - uscita di emergenza

**Quando usarlo:** sviluppo rapido, prototipazione, strategie semplici, script veloci.

**Posizione:** `src/pymt5/mt5_sugar.py` (2100+ righe)

**Documentazione:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Concetti specifici di Python

### Pattern Async/Await
Modello di programmazione asincrona integrato in Python.

**Tutti i metodi in PyMT5 sono async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create and connect
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Must use 'await' for all async operations
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Run async function
asyncio.run(main())
```

**Perché async?**

- I/O non bloccante per le chiamate gRPC
- Prestazioni migliori per operazioni multiple
- Può gestire i dati in streaming in modo efficiente
- Pattern Python standard per le operazioni di rete

**Documentazione:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Contenitori di dati strutturati di Python.

**MT5Service usa le dataclass per strutture dati pulite:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login number
    balance: float                                  # Account balance
    equity: float                                   # Equity (balance + floating P&L)
    user_name: str                                  # Client name
    leverage: int                                   # Account leverage (e.g., 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Broker company name
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Credit facility
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# Usage
summary = await service.get_account_summary()
print(f"Saldo: {summary.balance}")  # Clean attribute access
print(f"Ora: {summary.server_time}")  # Already datetime object
```

**Vantaggi:**

- Type hint per l'autocompletamento dell'IDE
- Accesso pulito agli attributi (nessuna chiave di dict)
- __repr__ e __eq__ automatici
- Immutabile con frozen=True

---

### Generator async
Il modo di Python per fare streaming dei dati in modo asincrono.

**I metodi di streaming restituiscono generator async:**
```python
# Streaming returns async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Ora: {tick.time}")

    # Can break anytime
    if some_condition:
        break

# Auto cleanup when loop exits
```

**Regole critiche:**

- Usa `async for` per consumare i dati
- Il generator si ferma automaticamente quando fai break
- Nessuna pulizia manuale necessaria
- Puoi usare `async with` per uno streaming con ambito definito

**Esempio con timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Timeout di elaborazione")
```

---

### ➕ Proprietà
Gli attributi calcolati di Python che sembrano semplici campi.

**MT5Sugar usa le proprietà per accesso istantaneo:**

```python
# Properties - no parentheses needed!
balance = await sugar.balance       # Not sugar.get_balance()
equity = await sugar.equity         # Not sugar.get_equity()
margin = await sugar.margin         # Not sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# All are async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Vantaggi:**

- Sintassi più pulita
- Sembra un accesso ad attributo
- Comunque async sotto il cofano
- Meglio per script veloci

---

### Context manager
Il pattern di Python per la pulizia automatica delle risorse.

**MT5Sugar supporta async with:**
```python
# Create full stack
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Use sugar with context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Clean up when done
await account.disconnect()
```

**Perché i context manager?**

- Struttura del codice più pulita
- Pattern Python standard
- Uso delle risorse con ambito definito

**Importante: pulizia manuale richiesta**

Chiama `await account.disconnect()` quando hai finito. Chiude la connessione gRPC persistente (`account.channel`) e rilascia le risorse:

- Chiude la connessione gRPC persistente
- Rilascia le risorse di rete
- Previene i leak di connessione
- Evita gli error DEADLINE_EXCEEDED all'uscita

Senza `disconnect()`, la connessione resta aperta e può causare leak di risorse o error alla chiusura del programma.

**Pattern consigliato con pulizia corretta:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Work here
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Always cleanup
```

---

## 📦 Concetti tecnici

### Normalizzazione automatica
Regolazione automatica dei parametri di trading in base ai requisiti del broker.

**Cosa viene normalizzato:**

- **Volumi:** arrotondati allo step di volume del broker (ad es. 0.01 lot)
- **Prezzi:** arrotondati alla tick size/digits del simbolo (ad es. 5 cifre decimali per EURUSD)
- **Stop Loss / Take Profit:** regolati alla precisione del simbolo

**Dove:** il terminale MT5 stesso gestisce la normalizzazione (ne beneficiano sia MT5Service che MT5Sugar)

**Esempio:**
```python
# You pass: volume=0.0234
# Terminal normalizes to: volume=0.02 (if broker's step is 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Normalizzazione manuale se necessaria:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Round to step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Result: 0.02

# Get symbol digits for price normalization
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Round price to digits
price = 1.09876543
normalized_price = round(price, digits)
# Result: 1.09877 (for 5-digit broker)
```

---

### Calcolo del volume basato sul rischio

Calcola la dimensione della posizione in base al rischio in dollari invece che a una dimensione fissa di lot.

**Formula:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametri:**

- `risk_amount` - Importo in dollari che sei disposto a rischiare (ad es. $50)
- `stop_loss_pips` - Distanza dallo SL in pips (ad es. 20 pips)
- Risultato: dimensione di lot che rischia esattamente $50 se lo SL viene colpito

**Metodi (MT5Sugar):**

```python
# Calculate volume for given risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risk with 50 pip SL

# Buy with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Caso d'uso:** gestione del rischio coerente su tutti i trade.

---

### Points vs Pips
**Point:** il più piccolo movimento di prezzo per un simbolo (1 tick).

**Pip:** unità forex tradizionale (0.0001 per la maggior parte delle coppie).

**Relazione:**

- **Broker a 5 cifre:** 1 pip = 10 points (EURUSD: da 1.10000 a 1.10010 = 1 pip)
- **Broker a 3 cifre:** 1 pip = 1 point (USDJPY: da 110.00 a 110.01 = 1 pip)

**In PyMT5:** tutte le API usano i **points** per coerenza.

**Conversione:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get point size
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for 5-digit broker

# Convert pips to points
pips = 20
points = pips * 10  # For 5-digit pairs
```

**Perché i points?** Universali su tutti gli strumenti (forex, metalli, indici, crypto).

---

### Metodi basati sui pip
Metodi di comodità che lavorano con i pips invece dei points per i trader forex.

**Metodi (MT5Sugar):**

```python
# Market orders with SL/TP in pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending orders with SL/TP in pips (requires absolute price)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Vantaggi:**

- SL/TP specificati in pips (familiari per i trader forex)
- Conversione automatica in prezzi
- Meno error dei calcoli manuali

---

### Trailing Stop

Stop Loss dinamico che segue il prezzo nella direzione del profitto.

**Come funziona:**

1. La posizione si apre con uno SL iniziale
2. Quando il profitto raggiunge la soglia (ad es. +40 pips)
3. Lo SL si sposta al breakeven o meglio
4. Lo SL continua a seguire il prezzo a una distanza fissa
5. Blocca il profitto man mano che il prezzo si muove favorevolmente

**Esempio di implementazione:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Get position to check profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Only move SL up (for BUY position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Caso d'uso:** bloccare il profitto nei mercati in trend.

---

### Hedging
Apertura di una posizione opposta per bloccare l'attuale livello di profitto/perdita.

**Come funziona:**

1. Posizione principale aperta (ad es. BUY EURUSD 0.1 lot)
2. Il prezzo si muove contro di te (-50 pips)
3. Hedge attivato: SELL EURUSD 0.1 lot
4. Posizione netta = 0 (perdita bloccata a -50 pips)

**Scopo:**

- Bloccare le perdite invece di chiudere allo stop-loss
- Proteggere la posizione durante volatilità/news
- Aspettare un'occasione migliore per uscire

**Implementazione:**
```python
# Main position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... price moves against you ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, loss locked
```

**ATTENZIONE:** non tutti i broker/regolamenti consentono l'hedging. I broker statunitensi tipicamente non supportano l'hedging.

---

### Ordine pendente
Ordine che viene eseguito automaticamente quando il prezzo raggiunge un livello specificato.

**Tipi:**

- **BUY LIMIT:** compra a un prezzo SOTTO quello corrente (ti aspetti un pullback, poi un rialzo)
- **SELL LIMIT:** vendi a un prezzo SOPRA quello corrente (ti aspetti un rally, poi un ribasso)
- **BUY STOP:** compra a un prezzo SOPRA quello corrente (breakout al rialzo)
- **SELL STOP:** vendi a un prezzo SOTTO quello corrente (breakout al ribasso)

**Metodi (MT5Sugar):**

```python
# Buy limit without SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit with SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop without SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop with SL/TP (no dedicated method, use sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Termini gRPC e di protocollo

### gRPC

Framework RPC (Remote Procedure Call) ad alte prestazioni che usa HTTP/2.

**In PyMT5:**

- Il livello MT5Account invia richieste gRPC al terminale MT5
- Il terminale esegue un server gRPC (configurato tramite gateway)
- Pattern Request/Response per tutte le operazioni
- Async/await per chiamate non bloccanti

**Configurazione della connessione:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Documentazione:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - il formato di serializzazione dati neutro rispetto al linguaggio di Google.

**In PyMT5:**

- Tutti i metodi di MT5Account usano Request/Response protobuf
- Generati da file .proto
- Serializzazione binaria efficiente
- Strutture dei messaggi type-safe

**Esempio:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account level - already unpacks protobuf response internally
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
# NOTE: The method internally extracts res.data.requested_value before returning

# MT5Service level - same result, just different method name
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
```

**Sia MT5Account che MT5Service restituiscono tipi Python puliti (float, int, str), non oggetti protobuf.**

---

### ℹ️ Return Code

Return code protobuf che indicano il successo/fallimento di un'operazione.

**Codici comuni:**

- **10009** = Successo (TRADE_RETCODE_DONE)
- **10008** = Ordine pendente piazzato (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Richiesta rifiutata
- **10013** = Richiesta non valida
- **10014** = Volume non valido
- **10015** = Prezzo non valido
- **10016** = Stop non validi
- **10018** = Mercato chiuso
- **10019** = Denaro insufficiente
- **10031** = Nessuna connessione al trade server

**Controlla sempre returned_code nelle operazioni di trading.**

**Esempio:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Operazione riuscita! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Denaro insufficiente")
else:
    print(f"Operazione fallita: codice {result.returned_code}")
```

**Documentazione:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Pattern di streaming
Stream di dati in tempo reale che usano generator async.

**Metodi di streaming:**
```python
# Stream tick data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Auto cleanup

# Stream trade events
async for trade_data in account.on_trade():
    print(f"Tipo: {trade_data.type}")
    if trade_data.event_data:
        print(f"Nuovi ordini: {len(trade_data.event_data.new_orders)}")

# Stream position profit (poll every 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Regole critiche:**

- Usa `async for` per consumare lo stream
- Fai break per fermare lo stream (pulizia automatica)
- Nessuna pulizia manuale necessaria
- Puoi usare asyncio.timeout per limiti di tempo (Python 3.11+)

**Con timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 and earlier - use asyncio.wait_for instead
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Documentazione:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Termini di trading

### Termini di trading di base

Concetti di trading fondamentali che ogni trader deve comprendere prima di lavorare con MT5.

| Termine | Descrizione | Esempio / Dettagli |
|------|-------------|-------------------|
| **Bid** | Prezzo al quale il broker **compra** da te (tu **vendi** al Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Prezzo al quale il broker **vende** a te (tu **compri** all'Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Differenza tra Ask e Bid (la commissione del broker) | Ask 1.10002 - Bid 1.10000 = 2 pips di spread |
| **Long / Buy** | Apertura di una posizione BUY (profitto quando il prezzo sale) | Compra EURUSD a 1.10000, chiudi a 1.10050 = +50 pips di profitto |
| **Short / Sell** | Apertura di una posizione SELL (profitto quando il prezzo scende) | Vendi EURUSD a 1.10000, chiudi a 1.09950 = +50 pips di profitto |
| **Position** | Trade aperto (BUY o SELL) che può risultare in profitto o perdita | BUY 0.1 lot EURUSD a 1.10000 (attualmente in profitto +$50) |
| **Order** | Comando per aprire una posizione | Market Order (immediato), Pending Order (a un prezzo specifico) |
| **Market Order** | Ordine che viene eseguito immediatamente al prezzo corrente | BUY EURUSD al prezzo Ask corrente |
| **Pending Order** | Ordine che si attiva automaticamente quando il prezzo raggiunge un livello | BUY LIMIT a 1.09950 (quando il prezzo scende a quel livello) |
| **Lot / Volume** | Dimensione della posizione (1 lot = 100.000 unità della valuta di base) | 0.01 lot = 1.000 unità (micro lot) |
| **Stop Loss (SL)** | Livello di prezzo per l'uscita automatica che limita la perdita | SL a 1.09950 limita la perdita a 50 pips |
| **Take Profit (TP)** | Livello di prezzo per l'uscita automatica che prende profitto | TP a 1.10050 blocca 50 pips di profitto |
| **Pip** | Unità standard di movimento del prezzo (0.0001 per la maggior parte del forex) | EURUSD: da 1.10000 a 1.10001 = 1 pip |
| **Point** | Il più piccolo movimento di prezzo (1 tick) | Per broker a 5 cifre: 1 pip = 10 points |
| **Leverage** | Capitale preso in prestito dal broker (ad es. 1:100) | Con 1:100, controlli $100.000 con $1.000 di margine |
| **Margin** | Fondi bloccati come garanzia per le posizioni aperte | Apri 1 lot EURUSD con leva 1:100 = $1.000 di margine |
| **Free Margin** | Fondi disponibili per aprire nuove posizioni | Balance $10.000 - Margin $1.000 = Free Margin $9.000 |
| **Balance** | Fondi dell'account senza considerare le posizioni aperte | Deposito iniziale + profitto/perdita dei trade chiusi |
| **Equity** | Valore corrente dell'account (Balance +/- profitto/perdita fluttuante) | Balance $10.000 + profitto fluttuante $500 = Equity $10.500 |
| **Floating P&L** | Profitto/perdita non realizzato delle posizioni aperte | Posizione attualmente in profitto +$50 (non ancora chiusa) |
| **Margin Level** | Rapporto tra Equity e Margin (%) | Equity $10.500 / Margin $1.000 = 1050% |
| **Margin Call** | Avviso quando il Margin Level scende sotto la soglia | Il broker avvisa al 100% di Margin Level |
| **Stop Out** | Chiusura forzata delle posizioni quando il Margin Level è criticamente basso | Il broker chiude le posizioni al 50% di Margin Level |
| **Drawdown** | Calo dal picco di balance/equity | Picco $11.000 fino a $10.000 corrente = $1.000 di drawdown (9,09%) |
| **Slippage** | Differenza tra il prezzo atteso e quello eseguito | Richiesto 1.10000, eseguito a 1.10003 = 3 pips di slippage |

**Critico per l'uso dell'API:**

```python
# Get prices
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Get account state
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Open positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Close positions
await sugar.close_position(buy_ticket)

# Modify SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount
Importo in dollari che sei disposto a rischiare se lo Stop Loss viene colpito.

**Esempio:** $50 di rischio per trade significa che se lo SL viene colpito, perdi esattamente $50.

**Usato in:**

```python
# Calculate volume for 2% risk with 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Open with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risk exactly 2% of balance
```

---

### Breakeven
Spostamento dello Stop Loss al prezzo di ingresso per eliminare il rischio.

**Esempio:**

- Ingresso: BUY a 1.10000
- Il prezzo sale a 1.10050 (+50 pips di profitto)
- Sposta lo SL da 1.09950 a 1.10000 (breakeven)
- Ora senza rischio: nel caso peggiore = breakeven

**Implementazione:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Strategia che piazza più ordini pendenti a intervalli uguali sopra e sotto il prezzo corrente.

**Come funziona:**

1. Piazza ordini Buy Limit sotto il prezzo corrente (ad es. ogni 20 pips)
2. Piazza ordini Sell Limit sopra il prezzo corrente (ad es. ogni 20 pips)
3. Man mano che il prezzo oscilla, gli ordini si attivano e si chiudono al TP
4. Funziona meglio nei mercati laterali

**Esempio:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementazione:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convert pips to points

    # Buy Limit below Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit above Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**ATTENZIONE:** un'alta volatilità può attivare molti ordini, aumentando l'esposizione.

---

### Scalping
Strategia di trading veloce con piccoli profitti (5-25 pips) e stop stretti (10-20 pips).

**Caratteristiche:**

- Tempi di mantenimento molto brevi (secondi-minuti)
- Alto win rate, piccolo profitto per trade
- Risk:Reward tipicamente da 1:1 a 1:2
- Richiede spread bassi

**Implementazione:**
```python
# Scalp with 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading
Piazzamento di ordini su entrambi i lati del prezzo prima di importanti eventi di news.

**Come funziona:**

1. Prima delle news: piazza un Buy Stop sopra + un Sell Stop sotto
2. Uscita delle news: il prezzo rompe in una direzione
3. Un ordine si attiva, annulla l'altro
4. Cattura lo spike di volatilità

**Esempio:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**Implementazione:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... wait for news ...

# NOTE: MT5Sugar doesn't have delete_order method
# To cancel pending orders, use MT5Service or MT5Account level methods
```

**ATTENZIONE:** lo slippage durante le news può attivare entrambi gli ordini.

---

### Limiti di volume
Restrizioni del broker sulla dimensione della posizione.

**Ottenuti tramite:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Usati per:** validazione del volume.

**Validazione:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Round to step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Termini di configurazione

### settings.json

Gli esempi leggono la loro configurazione da **`examples/0_common/settings.json`** — JSON semplice caricato da `load_settings()` in `examples/0_common/demo_helpers.py`. In questo progetto non c'è un livello `.env` / di variabili d'ambiente.

**Campi:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Obbligatori** (validati da `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Opzionali:** `api_key` — ricade sulla variabile d'ambiente `MRPC_API_KEY`, poi su `"TRIAL"`.
- `host`, `port` e `test_volume` sono mantenuti come riferimento ma **non** vengono letti da `load_settings()` / `create_and_connect_mt5()`.

`grpc_server` è l'indirizzo del gateway MetaRPC; `mt_cluster` è il nome del server MT5 passato a `connect_by_server_name()`.

**Uso:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**ATTENZIONE:** `settings.json` contiene credenziali reali — tienilo fuori da git (aggiungilo a `.gitignore`).

---

## Termini trasversali ai componenti

### Operazioni in blocco
Esecuzione di un'azione su più posizioni/ordini contemporaneamente.

**Metodi (MT5Sugar):**
```python
# Close all positions
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**Nota:** per eliminare gli ordini pendenti, usa i metodi di livello MT5Service o MT5Account.

**Caso d'uso:** uscite di emergenza, pulizia di fine sessione, reset della strategia.

---

### 📝 Query sullo storico
Recupero di ordini e posizioni passati per l'analisi.

**Metodi (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get order history
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Get position history
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Caso d'uso:** analisi delle prestazioni, log dei trade, validazione della strategia.

---

### Progetto educativo

Gli esempi e gli helper di PyMT5 sono materiali educativi e dimostrazioni dell'API, NON sistemi di trading di produzione.

**Implicazioni:**

- Studiare il codice e i pattern (SÌ)
- Modificare secondo le tue esigenze (SÌ)
- Testare su account demo (SÌ)
- Usare come template per costruire le tue strategie (SÌ)
- Non usare così com'è con denaro reale (NO)
- Non aspettarsi una gestione del rischio di livello produzione (NO)
- Non aspettarsi una corretta gestione degli error per tutti i casi limite (NO)

**Ricorda:** questi sono esempi educativi, non sistemi di produzione collaudati sul campo.

---

## Pattern specifici di Python

### Gestione delle eccezioni
Il meccanismo di gestione degli error di Python per gli error dell'API.

**Eccezioni personalizzate:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Connessione fallita: {e}")
except ApiExceptionMT5 as e:
    print(f"Errore API: {e}")
```

**Error delle operazioni di trading:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Posizione aperta: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar raises RuntimeError if returned_code != 10009
    print(f"Operazione fallita: {e}")
except Exception as e:
    print(f"Errore imprevisto: {e}")
```

---

### Type Hint
Il tipizzaggio statico opzionale di Python per un migliore supporto dell'IDE.

**Tutto il codice PyMT5 usa i type hint:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**Vantaggi:**

- Autocompletamento dell'IDE
- Controllo statico dei tipi (mypy)
- Documentazione migliore
- Cattura gli error prima del runtime

---

### 🧱 Enum
I tipi di enumerazione di Python per costanti con nome.

**PyMT5 usa gli enum invece dei numeri magici:**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Instead of magic numbers
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# Symbol properties
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# Account properties
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**Documentazione:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Vedi anche

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - Riferimento completo dell'API di basso livello
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - API dei wrapper di livello intermedio
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - API Sugar di alto livello
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - Guida alle iscrizioni di streaming
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - Riferimento completo dei return code
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - Come scrivere codice personalizzato
- **[Your First Project](Your_First_Project.md)** - Guida alla configurazione e al quick start
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - Tutti gli enum disponibili
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - Esplora i tipi protobuf

---

"Fai trading in sicurezza, scrivi codice pulito, e che le tue funzioni async facciano sempre await con grazia."
