# Citirea rezumatului contului

> Obține printr-un singur apel datele principale ale contului, printre care soldul, capitalul propriu, levierul, moneda și ora serverului.

**Date despre API:**

* **API de nivel jos:** `MT5Account.account_summary(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.AccountHelper`
* **Definiție Protobuf:** `AccountSummary` (definit în `mt5-term-api-account-helper.proto`)

### RPC

* **Serviciu:** `mt5_term_api.AccountHelper`
* **Metodă:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Client generat de nivel jos:** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează într-un singur răspuns datele principale ale contului.
* **De ce e utilă.** Poți citi simultan soldul, capitalul propriu, levierul și alte date fără apeluri separate.
* **Când o folosești.** Alege această metodă pentru starea generală a contului și metodele `account_info_*` pentru o proprietate anume.

---

## 🎯 Scop

Rezumatul îți permite să:

* Obții o imagine de ansamblu a stării contului.
* Citești dintr-un singur răspuns soldul, capitalul propriu și creditul.
* Verifici numărul contului, titularul, serverul și brokerul.
* Afli levierul și tipul contului, de exemplu demo sau real.
* Citești moneda contului.
* Citești ora serverului și diferența față de UTC.
* Reduci numărul de apeluri necesare pentru aceste date.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [account_summary— cum funcționează](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Semnătura metodei

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Mesajul cererii:**

```protobuf
message AccountSummaryRequest {
  // Mesaj gol: cererea nu are parametri
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

Metoda returnează proprietățile din rezumat fără să ceară un `property_id`.

**Opțiuni pentru termenul-limită și anulare:**

```python
from datetime import datetime, timedelta, timezone

# 1. Cu termen-limită (recomandat)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Cu eveniment de anulare
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Fără termen-limită explicit (se aplică limita implicită, dacă există)
summary = await account.account_summary()
```

---

## ⬆️ Rezultat - `AccountSummaryData`

| Câmp                                   | Tip                         | Tip în Python | Descriere                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login` | `int64` | `int` | Numărul contului |
| `account_balance` | `double` | `float` | Soldul în moneda de depozit |
| `account_equity` | `double` | `float` | Capitalul propriu (soldul ajustat cu profitul sau pierderea nerealizată) |
| `account_user_name` | `string` | `str` | Numele titularului |
| `account_leverage` | `int64` | `int` | Efectul de levier (de exemplu, 100 pentru 1:100) |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | Tipul contului: 0 = demo, 1 = concurs, 2 = real |
| `account_company_name` | `string` | `str` | Numele brokerului sau al companiei |
| `account_currency` | `string` | `str` | Moneda contului (USD, EUR etc.) |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | Ora curentă a serverului |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | Diferența dintre fusul orar al serverului și UTC, în minute |
| `account_credit` | `double` | `float` | Creditul în moneda de depozit |
| `account_margin` | `double` | `float` | Marja utilizată, în moneda de depozit |
| `server_utc_offset_seconds` | `int32` | `int` | Diferența dintre fusul orar al serverului și UTC, în secunde |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | Ora curentă a serverului, în UTC |
| `account_margin_free` | `double` | `float` | Marja disponibilă, în moneda de depozit |
| `account_margin_level` | `double` | `float` | Nivelul marjei, în procente |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | Modul de calcul al marjei |
| `account_trade_allowed` | `bool` | `bool` | Indică dacă tranzacționarea este permisă pe cont |
| `account_trade_expert` | `bool` | `bool` | Indică dacă roboții Expert Advisor pot tranzacționa |
| `terminal_connected` | `bool` | `bool` | Indică dacă terminalul este conectat la server |
| `terminal_trade_allowed` | `bool` | `bool` | Indică dacă tranzacționarea este permisă în terminal |

**Valoare returnată:** Metoda returnează un obiect `AccountSummaryData`. Câmpurile lui se accesează ca atribute.

---

## 🧱 Enumerări din definițiile Protobuf

> **Notă:** Tabelele folosesc numele scurte ale constantelor pentru lizibilitate.
> În Python poți accesa enumerarea prin modulul `account_helper_pb2`.

### `MrpcEnumAccountTradeMode`

Definiție în `mt5-term-api-account-helper.proto`.

| Constantă | Valoare | Descriere |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Cont demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Cont de concurs |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Cont real |

**Utilizare în Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Accesează constantele
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Verifică tipul contului
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Atenție: folosești un cont real")
```

---

## 🧩 Detalii de utilizare

* **Metoda recomandată pentru un rezumat:** Obții mai multe proprietăți ale contului cu un singur apel.
* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare și poate restabili conexiunea pentru apelurile MT5Account.
* **Limită de timp implicită:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Conectare:** Apelează `connect_by_host_port()` sau `connect_by_server_name()` înainte de a folosi metoda.
* **Marjă:** Rezultatul include `account_margin`, `account_margin_free`, `account_margin_level` și `account_margin_mode`. Folosește aceste câmpuri direct când ai deja rezumatul.
* **Ora serverului:** Câmpul `server_time` este un `Timestamp` Protobuf. Folosește `.ToDatetime()` pentru un obiect `datetime` sau `.seconds` pentru componenta în secunde.

---

## 🔗 Exemple de utilizare

### 1) Citește rezumatul contului

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Creează instanța MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Conectează-te mai întâi
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Stabilește termenul-limită
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Citește rezumatul
        summary = await account.account_summary(deadline=deadline)

        # Accesează câmpurile rezultatului
        print(f"Rezumatul contului:")
        print(f"  Nr. cont: {summary.account_login}")
        print(f"  Titular: {summary.account_user_name}")
        print(f"  Sold: ${summary.account_balance:.2f}")
        print(f"  Capital propriu: ${summary.account_equity:.2f}")
        print(f"  Credit: ${summary.account_credit:.2f}")
        print(f"  Monedă: {summary.account_currency}")
        print(f"  Levier: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Identifică tipul contului
        mode_names = {0: "DEMO", 1: "CONCURS", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "NECUNOSCUT")
        print(f"  Tip: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Afișează informațiile despre cont într-un format lizibil

```python
async def print_account_info(account: MT5Account):
    """Afișează un raport despre cont."""
    summary = await account.account_summary()

    # Identifică tipul contului
    mode_names = {
        0: "DEMO",
        1: "CONCURS",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "NECUNOSCUT")

    # Calculează profitul sau pierderea nerealizată
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMAȚII DESPRE CONT")
    print(f"{'='*60}")
    print(f"Cont:            #{summary.account_login} ({summary.account_user_name})")
    print(f"Tip:         {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Monedă:          {summary.account_currency}")
    print(f"Levier:          1:{summary.account_leverage}")
    print(f"")
    print(f"Sold:            ${summary.account_balance:,.2f}")
    print(f"Credit:      ${summary.account_credit:,.2f}")
    print(f"Capital propriu: ${summary.account_equity:,.2f}")
    print(f"Rezultat nerealizat: ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Exemplu de utilizare:
await print_account_info(account)
```

### 3) Verifică starea contului

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Evaluează starea contului pe baza indicatorilor principali.

    Rezultat:
        Dicționar cu indicatorii și starea contului
    """
    summary = await account.account_summary()

    # Calculează indicatorii
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Identifică tipul contului pentru raport
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONCURS"

    # Evaluează starea contului
    if equity > balance and pnl_percent > 5:
        status = "EXCELENTĂ"
    elif equity > balance:
        status = "BUNĂ"
    elif abs(pnl_percent) < 5:
        status = "NEUTRĂ"
    elif pnl_percent < -10:
        status = "CRITICĂ"
    else:
        status = "ATENȚIE"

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

    print(f"Starea contului: {status}")
    print(f"  Sold: ${balance:,.2f}")
    print(f"  Capital propriu: ${equity:,.2f}")
    print(f"  Rezultat nerealizat: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Exemplu de utilizare:
health = await check_account_health(account)
if "CRITICĂ" in health["status"]:
    print("[AVERTISMENT] Verifică starea contului")
```

### 4) Citește ora serverului

```python
async def get_server_time(account: MT5Account):
    """Citește ora serverului și diferența față de UTC."""
    summary = await account.account_summary()

    # Citește ora serverului în UTC, cu informație de fus orar
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Citește diferența dintre fusul serverului și UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Calculează ora locală a serverului adăugând diferența la ora UTC
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Ora serverului (UTC): {server_utc}")
    print(f"Diferență față de UTC: {tz_offset_hours:+.1f} ore")
    print(f"Ora locală a serverului: {server_local}")

    return server_utc

# Exemplu de utilizare:
server_time = await get_server_time(account)
```

### 5) Validează contul înainte de tranzacționare

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Efectuează verificările contului înainte de tranzacționare.

    Rezultat:
        True dacă toate verificările sunt îndeplinite
    """
    summary = await account.account_summary()

    # Verificarea 1: Soldul minim
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[EROARE] Sold prea mic: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Verificarea 2: Capitalul propriu față de sold (pierderi mari)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[EROARE] Pierderi semnificative: ${pnl:.2f}")
        return False

    # Verificarea 3: Efectul de levier
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[AVERTISMENT] Levier neobișnuit: 1:{summary.account_leverage}")

    # Verificarea 4: Moneda contului
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[AVERTISMENT] Monedă neacceptată: {summary.account_currency}")

    print(f"[OK] Contul a trecut verificările:")
    print(f"   Sold: ${summary.account_balance:.2f}")
    print(f"   Capital propriu: ${summary.account_equity:.2f}")
    print(f"   Levier: 1:{summary.account_leverage}")

    return True

# Exemplu de utilizare:
if await validate_for_trading(account):
    # Începe tranzacționarea
    pass
else:
    print("Verificările pentru tranzacționare au eșuat")
```

### 6) Înregistrează începutul sesiunii

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Înregistrează începutul sesiunii și detaliile contului."""
    summary = await account.account_summary()

    # Configurează jurnalul
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Identifică tipul contului
    mode_names = {0: "DEMO", 1: "CONCURS", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "NECUNOSCUT")

    # Înregistrează datele sesiunii
    logging.info("=" * 60)
    logging.info("SESIUNEA DE TRANZACȚIONARE A ÎNCEPUT")
    logging.info(f"Cont: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Tip: {mode}")
    logging.info(f"Sold: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Levier: 1:{summary.account_leverage}")

    # Citește ora serverului
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Ora serverului: {server_time}")
    logging.info("=" * 60)

# Exemplu de utilizare:
await log_session_start(account)
```

### 7) Urmărește capitalul propriu

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Urmărește variația capitalului propriu al contului.

    Parametri:
        account: Instanța MT5Account
        interval: Intervalul de actualizare, în secunde
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Calculează variația
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Capital propriu: ${equity:,.2f} | "
                      f"Rezultat nerealizat: ${floating:+,.2f} | "
                      f"Variație: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Capital propriu: ${equity:,.2f} | "
                      f"Rezultat nerealizat: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Eroare: {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_equity(account, interval=10.0)  # Actualizează la fiecare 10 secunde
```

### 8) Compară mai multe conturi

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
    Citește rezumatele mai multor conturi.

    Parametri:
        accounts: Lista instanțelor MT5Account

    Rezultat:
        Lista obiectelor AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONCURS", 2: "REAL"}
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
            mode=mode_names.get(summary.account_trade_mode, "NECUNOSCUT")
        ))

    # Afișează comparația
    print("\nComparație între conturi:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Exemplu de utilizare:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Situații frecvente

### Verificarea conexiunii la inițializare

```python
async def initialize_account(account: MT5Account):
    """Inițializează și verifică legătura cu contul."""
    # Deschide conexiunea
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Verifică legătura citind rezumatul contului
    summary = await account.account_summary()

    print(f"[OK] Conectat la contul nr. {summary.account_login}")
    print(f"   Sold: ${summary.account_balance:.2f} {summary.account_currency}")

    # Returnează rezumatul pentru pașii următori
    return summary
```

### Evaluarea riscului

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Evaluează nivelul de risc al tranzacționării."""
    summary = await account.account_summary()

    # Citește datele folosite pentru evaluarea riscului
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Clasifică riscul în funcție de levier
    if leverage > 200:
        risk = "RIDICAT"
    elif leverage > 100:
        risk = "MEDIU"
    else:
        risk = "SCĂZUT"

    # Verifică pierderea curentă
    if equity < balance * 0.9:
        risk = "RIDICAT"

    print(f"Nivelul de risc: {risk}")
    print(f"  Levier: 1:{leverage}")
    print(f"  Sold: ${balance:.2f}")
    print(f"  Capital propriu: ${equity:.2f}")

    return risk
```

---

## 📚 Vezi și

* [account_info_double](./account_info_double.md) — citește proprietăți de tip `double`, cum ar fi marja.
* [account_info_integer](./account_info_integer.md) - Citește proprietăți întregi ale contului
* [account_info_string](./account_info_string.md) - Citește proprietăți text ale contului
