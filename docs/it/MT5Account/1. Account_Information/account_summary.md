# Ottenere il riepilogo completo del conto

> **Richiesta:** istantanea completa del conto con **tutte le proprietà essenziali** in un'unica chiamata (saldo, equity, leva, valuta, orario del server, ecc.).

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.account_summary(...)` (definita in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `AccountSummary` (definita in `mt5-term-api-account-helper.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Client di basso livello (generato):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Cos'è.** Ottiene un'istantanea completa del conto con tutte le proprietà essenziali in un'unica chiamata.
* **Perché ti serve.** È il modo più efficiente per ottenere più proprietà del conto (saldo, equity, leva, ecc.).
* **Quando usarlo.** Usalo per le informazioni generali del conto. Usa i metodi `account_info_*` solo per singole proprietà specifiche.

---

## 🎯 Scopo

Usalo per ottenere informazioni complete del conto:

* Metodo **CONSIGLIATO** per ottenere una panoramica del conto
* Ottieni saldo, equity e credito in una sola chiamata
* Controlla login, nome, server e società del conto
* Ottieni leva e modalità di trading (demo/real)
* Ottieni la valuta del conto
* Ottieni l'orario del server con offset UTC
* Efficiente - un solo round-trip invece di più chiamate

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [account_summary - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Firma del metodo

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Messaggio di richiesta:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Messaggio di risposta:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione               |

**Nessun property_id richiesto** - questo metodo restituisce tutte le proprietà disponibili.

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Con deadline (consigliato)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Con evento di cancellazione
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Senza deadline (usa il timeout predefinito se configurato)
summary = await account.account_summary()
```

---

## ⬆️ Output - `AccountSummaryData`

| Campo                                  | Tipo                        | Tipo Python | Descrizione                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Numero di conto                                      |
| `account_balance`                      | `double`                    | `float`     | Saldo del conto nella valuta di deposito             |
| `account_equity`                       | `double`                    | `float`     | Equity del conto (saldo + profitto/perdita flottante) |
| `account_user_name`                    | `string`                    | `str`       | Nome del titolare del conto                          |
| `account_leverage`                     | `int64`                     | `int`       | Leva del conto (ad es. 100 per 1:100)               |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Modalità di trading: 0=DEMO, 1=CONTEST, 2=REAL      |
| `account_company_name`                 | `string`                    | `str`       | Nome del broker/società                              |
| `account_currency`                     | `string`                    | `str`       | Valuta del conto (USD, EUR, ecc.)                   |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Orario corrente del server                           |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Offset del fuso orario del server rispetto a UTC (in minuti) |
| `account_credit`                       | `double`                    | `float`     | Credito del conto nella valuta di deposito           |
| `account_margin`                       | `double`                    | `float`     | Margine attualmente utilizzato (valuta di deposito)  |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Offset del fuso orario del server rispetto a UTC (in secondi) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Orario corrente del server in UTC                    |
| `account_margin_free`                  | `double`                    | `float`     | Margine libero disponibile (valuta di deposito)      |
| `account_margin_level`                 | `double`                    | `float`     | Livello del margine in percentuale                   |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Modalità di calcolo del margine                      |
| `account_trade_allowed`                | `bool`                      | `bool`      | Indica se il trading è consentito sul conto          |
| `account_trade_expert`                 | `bool`                      | `bool`      | Indica se è consentito il trading tramite Expert Advisor |
| `terminal_connected`                   | `bool`                      | `bool`      | Indica se il terminale è connesso al server          |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Indica se il trading è consentito nel terminale      |

**Valore restituito:** Il metodo restituisce un oggetto `AccountSummaryData` con tutti i campi accessibili come attributi.

---

## 🧱 Enum correlati (da proto)

> **Nota:** le tabelle mostrano nomi di costanti semplificati per facilitarne la lettura.
> Nel codice Python, usa il percorso completo dell'enum dal modulo account_helper.

### `MrpcEnumAccountTradeMode`

Definito in `mt5-term-api-account-helper.proto`.

| Costante | Valore | Descrizione |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Conto demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Conto contest |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Conto reale |

**Uso in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Accedi alle costanti
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Controlla la modalità del conto
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Conto reale - fai attenzione!")
```

---

## 🧩 Note e consigli

* **Metodo CONSIGLIATO:** È il modo più efficiente per ottenere informazioni del conto - usalo invece di più chiamate `account_info_*`.
* **Riconnessione automatica:** Tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Timeout predefinito:** Se `deadline` è `None`, il metodo attenderà indefinitamente (o fino al timeout del server).
* **Connessione obbligatoria:** Devi chiamare `connect_by_host_port()` o `connect_by_server_name()` prima di usare questo metodo.
* **Informazioni sul margine incluse:** Questo metodo restituisce già `account_margin`, `account_margin_free` e `account_margin_level` (oltre a `account_margin_mode`) — non servono chiamate separate a `account_info_double()` per ottenerle.
* **Orario del server:** Il campo `server_time` è un Timestamp protobuf - convertilo con `.ToDatetime()` o `.seconds`.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere il riepilogo completo del conto

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Crea un'istanza del conto
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Connettiti prima
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Imposta il deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Ottieni il riepilogo
        summary = await account.account_summary(deadline=deadline)

        # Accedi ai campi
        print(f"Riepilogo del conto:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nome: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Credito: ${summary.account_credit:.2f}")
        print(f"  Valuta: {summary.account_currency}")
        print(f"  Leva: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Modalità di trading
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Modalità: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Stampare le informazioni del conto formattate

```python
async def print_account_info(account: MT5Account):
    """Stampa le informazioni del conto con una formattazione ordinata"""
    summary = await account.account_summary()

    # Determina il tipo di conto
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Calcola il P&L flottante
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMAZIONI SUL CONTO")
    print(f"{'='*60}")
    print(f"Account:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Tipo:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Valuta:      {summary.account_currency}")
    print(f"Leva:        1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Credito:     ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Fluttuante:  ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Uso:
await print_account_info(account)
```

### 3) Controllare lo stato del conto

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Controllo completo dello stato del conto.

    Returns:
        Dizionario con metriche di stato e indicatori
    """
    summary = await account.account_summary()

    # Calcola le metriche
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Determina lo stato del conto
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Valutazione dello stato
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Stato dell'account: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Uso:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Il conto richiede attenzione!")
```

### 4) Ottenere l'orario del server

```python
async def get_server_time(account: MT5Account):
    """Ottiene l'orario del server e le informazioni sul fuso orario"""
    summary = await account.account_summary()

    # Orario corrente del server in UTC (non ambiguo, con fuso orario)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Offset del fuso orario del server rispetto a UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Orario locale del server (da orologio) = UTC del server + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Orario del server (UTC): {server_utc}")
    print(f"Offset UTC: {tz_offset_hours:+.1f} ore")
    print(f"Orario locale del server: {server_local}")

    return server_utc

# Uso:
server_time = await get_server_time(account)
```

### 5) Validare il conto prima di operare

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Valida che il conto sia pronto per operare.

    Returns:
        True se il conto supera tutti i controlli
    """
    summary = await account.account_summary()

    # Controllo 1: Saldo minimo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo troppo basso: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Controllo 2: Equity > Saldo (nessuna perdita ingente)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Perdite ingenti: ${pnl:.2f}")
        return False

    # Controllo 3: Leva ragionevole
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Leva insolita: 1:{summary.account_leverage}")

    # Controllo 4: Valuta supportata
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Valuta non supportata: {summary.account_currency}")

    print(f"[OK] Validazione del conto superata:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Leva: 1:{summary.account_leverage}")

    return True

# Uso:
if await validate_for_trading(account):
    # Avvia il trading
    pass
else:
    print("Impossibile operare su questo conto")
```

### 6) Registrare l'inizio della sessione

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Registra l'inizio della sessione con tutti i dettagli del conto"""
    summary = await account.account_summary()

    # Configura il logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Ottieni il nome della modalità
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Registra le informazioni della sessione
    logging.info("=" * 60)
    logging.info("SESSIONE DI TRADING AVVIATA")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Modalità: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leva: 1:{summary.account_leverage}")

    # Orario del server
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Orario del server: {server_time}")
    logging.info("=" * 60)

# Uso:
await log_session_start(account)
```

### 7) Monitorare l'equity del conto

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitora le variazioni dell'equity del conto.

    Args:
        account: Istanza di MT5Account
        interval: Intervallo di aggiornamento in secondi
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Calcola la variazione
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Fluttuante: ${floating:+,.2f} | "
                      f"Variazione: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Fluttuante: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Uso:
# await monitor_equity(account, interval=10.0)  # Aggiorna ogni 10 secondi
```

### 8) Confrontare più conti

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Ottiene i riepiloghi di più conti.

    Args:
        accounts: Lista di istanze di MT5Account

    Returns:
        Lista di oggetti AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Stampa il confronto
    print("\nConfronto dei conti:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Uso:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Pattern comuni

### Controllo di inizializzazione del conto

```python
async def initialize_account(account: MT5Account):
    """Inizializza e valida la connessione del conto"""
    # Connetti
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Ottieni il riepilogo per verificare la connessione
    summary = await account.account_summary()

    print(f"[OK] Connesso al conto #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Restituisci il riepilogo per un uso successivo
    return summary
```

### Valutazione del rischio

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Valuta il livello di rischio del trading"""
    summary = await account.account_summary()

    # Calcola i fattori di rischio
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Punteggio di rischio
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Controlla le perdite attuali
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Valutazione del rischio: {risk}")
    print(f"  Leva: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Vedi anche

* [account_info_double](./account_info_double.md) - Ottieni proprietà double specifiche del conto (margine, ecc.)
* [account_info_integer](./account_info_integer.md) - Ottieni proprietà integer specifiche del conto
* [account_info_string](./account_info_string.md) - Ottieni proprietà string specifiche del conto
