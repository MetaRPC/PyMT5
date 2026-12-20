# MT5Account - Account Information - Panoramica

> Saldo del conto, equity, margine, leva, valuta e altre proprietà del conto. Usa questa pagina per scegliere l'API giusta per accedere allo stato del conto.

## 📁 Cosa trovi qui

* **[account_summary](./account_summary.md)** - **tutte le informazioni del conto** in una volta (saldo, equity, leva, credito, orario del server, ecc.). **CONSIGLIATO**
* **[account_info_double](./account_info_double.md)** - **singolo valore double** dal conto (saldo, equity, margine, profitto, credito, livello del margine, ecc.).
* **[account_info_integer](./account_info_integer.md)** - **singolo valore intero** dal conto (login, leva, modalità di trading, limite ordini, trading consentito, ecc.).
* **[account_info_string](./account_info_string.md)** - **singolo valore stringa** dal conto (nome, server, valuta, società).

---

## 📚 Tutorial passo passo

Vuoi spiegazioni dettagliate con analisi del codice riga per riga? Consulta queste guide:

* **[account_summary - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Come funziona](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 In parole semplici

* **account_summary** - la **soluzione tutto-in-uno** per un'istantanea completa del conto (saldo, equity, leva, valuta, ecc.).
* **account_info_double** - preleva **una singola proprietà numerica** quando ti serve solo il saldo o il margine.
* **account_info_integer** - preleva **una singola proprietà intera** come il numero di login o la leva.
* **account_info_string** - preleva **una singola proprietà testuale** come il nome del conto o la valuta.

> Regola pratica: ti serve un'**istantanea completa** - `account_summary()`; ti serve **un valore specifico** - `account_info_*` (double/integer/string).

---

## Scelta rapida

| Se ti serve                                          | Usa                       | Restituisce                | Input principali                    |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Istantanea completa del conto (tutti i valori)       | `account_summary`         | AccountSummaryData         | *(nessuno)*                         |
| Un valore numerico (saldo, equity, margine, ecc.)    | `account_info_double`     | Un singolo `float`         | Enum di proprietà (BALANCE, EQUITY, ecc.) |
| Un valore intero (login, leva, ecc.)                 | `account_info_integer`    | Un singolo `int`           | Enum di proprietà (LOGIN, LEVERAGE, ecc.) |
| Un valore testuale (nome, valuta, server, ecc.)      | `account_info_string`     | Un singolo `str`           | Enum di proprietà (NAME, CURRENCY, ecc.) |

---

## ℹ️ Riferimenti incrociati e note importanti

* **Livello del margine** - usa `account_info_double(ACCOUNT_MARGIN_LEVEL)` per ottenerlo come percentuale.
* **Margine libero** - usa `account_info_double(ACCOUNT_MARGIN_FREE)` per il margine disponibile.
* **account_summary** include informazioni di base (saldo, equity, leva); per il margine usa `account_info_double`.
* I metodi **account_info_*** sono più leggeri se ti serve solo una proprietà.
* **Valuta** - influisce sul modo in cui vengono calcolati i profitti; controlla sempre la valuta del conto.
* **Leva** - determina i requisiti di margine: maggiore è la leva, minore è il margine necessario.
* **Scadenza/timeout** - Ricorda di impostare una scadenza adeguata per le chiamate asincrone.

---

## 🟢 Snippet minimi

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Ottieni un'istantanea completa del conto
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leva: 1:{summary.account_leverage}")
```

```python
# Ottieni una singola proprietà - saldo del conto
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Ottieni la leva del conto
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Leva: 1:{leverage}")
```

```python
# Ottieni la valuta del conto
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Valuta: {currency}")
```

```python
# Controlla lo stato di salute del conto
summary = await account.account_summary()

# Ottieni il livello del margine (account_summary non include il margine, serve una chiamata separata)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Livello del margine critico!")
elif margin_level < 200:
    print("[WARNING] Livello del margine basso")
else:
    print("[OK] Livello del margine sano")
```

```python
# Valida il conto prima di operare
summary = await account.account_summary()

# Controlla se il trading è consentito
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Il trading è disabilitato su questo conto")

# Controlla il saldo minimo
if summary.account_balance < 100:
    raise ValueError(f"Saldo troppo basso: ${summary.account_balance:.2f}")

print(f"[OK] Conto pronto per operare")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Leva: 1:{summary.account_leverage}")
```

```python
# Monitora l'equity del conto in tempo reale
async def monitor_equity(interval: float = 5.0):
    """Monitora l'equity ogni N secondi"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"P/L fluttuante: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Ottieni tutti i dettagli del conto per il logging
async def log_account_details():
    """Registra informazioni complete del conto"""
    summary = await account.account_summary()

    # Ottieni informazioni aggiuntive sul margine
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONCORSO", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "SCONOSCIUTO")

    print(f"{'='*60}")
    print(f"DETTAGLI DEL CONTO")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nome:           {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Modalità:       {mode}")
    print(f"Valuta:         {summary.account_currency}")
    print(f"Leva:           1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Credito:        ${summary.account_credit:,.2f}")
    print(f"Margine libero: ${free_margin:,.2f}")
    print(f"Livello di margine: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Vedi anche

* **Symbol Information:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - ottieni dati di simboli/mercato
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gestisci posizioni e ordini
* **Trading:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - esegui e gestisci operazioni
