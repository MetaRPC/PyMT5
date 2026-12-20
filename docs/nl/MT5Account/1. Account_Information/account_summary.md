# Volledige accountsamenvatting ophalen

> **Verzoek:** een volledige momentopname van de account met **alle essentiële eigenschappen** in één enkele aanroep (saldo, equity, hefboom, valuta, servertijd, enz.).

**API-informatie:**

* **Low-level API:** `MT5Account.account_summary(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountHelper`
* **Proto-definitie:** `AccountSummary` (gedefinieerd in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Methode:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Low-level client (gegenereerd):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal een volledige momentopname van de account op met alle essentiële eigenschappen in één aanroep.
* **Waarom je het nodig hebt.** De meest efficiënte manier om meerdere account-eigenschappen op te halen (saldo, equity, hefboom, enz.).
* **Wanneer te gebruiken.** Gebruik dit voor algemene accountinformatie. Gebruik de `account_info_*`-methoden alleen voor afzonderlijke specifieke eigenschappen.

---

## 🎯 Doel

Gebruik het om volledige accountinformatie op te halen:

* **AANBEVOLEN** methode voor het verkrijgen van een accountoverzicht
* Haal saldo, equity en krediet op in één aanroep
* Controleer login, naam, server en bedrijf van de account
* Haal hefboom en handelsmodus op (demo/real)
* Haal de valuta van de account op
* Haal de servertijd op met UTC-offset
* Efficiënt - één heen-en-weer-aanroep in plaats van meerdere aanroepen

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [account_summary - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Methodehandtekening

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Verzoekbericht:**

```protobuf
message AccountSummaryRequest {
  // Leeg - geen parameters nodig
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                    | Beschrijving                                           |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optioneel)  | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren          |

**Geen property_id vereist** - deze methode geeft alle beschikbare eigenschappen terug.

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone

# 1. Met deadline (aanbevolen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Met annuleringsgebeurtenis
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Zonder deadline (gebruikt de standaard timeout indien geconfigureerd)
summary = await account.account_summary()
```

---

## ⬆️ Uitvoer - `AccountSummaryData`

| Veld                                   | Type                        | Python-type | Beschrijving                                         |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Accountnummer                                        |
| `account_balance`                      | `double`                    | `float`     | Accountsaldo in de stortingsvaluta                   |
| `account_equity`                       | `double`                    | `float`     | Equity van de account (saldo + zwevende winst/verlies) |
| `account_user_name`                    | `string`                    | `str`       | Naam van de accounteigenaar                          |
| `account_leverage`                     | `int64`                     | `int`       | Hefboom van de account (bijv. 100 voor 1:100)       |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Handelsmodus: 0=DEMO, 1=CONTEST, 2=REAL             |
| `account_company_name`                 | `string`                    | `str`       | Naam van de broker/het bedrijf                       |
| `account_currency`                     | `string`                    | `str`       | Accountvaluta (USD, EUR, enz.)                      |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Huidige servertijd                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Tijdzone-offset van de server ten opzichte van UTC (in minuten) |
| `account_credit`                       | `double`                    | `float`     | Accountkrediet in de stortingsvaluta                 |
| `account_margin`                       | `double`                    | `float`     | Momenteel gebruikte marge (stortingsvaluta)          |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Tijdzone-offset van de server ten opzichte van UTC (in seconden) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Huidige servertijd in UTC                            |
| `account_margin_free`                  | `double`                    | `float`     | Beschikbare vrije marge (stortingsvaluta)            |
| `account_margin_level`                 | `double`                    | `float`     | Margeniveau in procent                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Modus voor margeberekening                          |
| `account_trade_allowed`                | `bool`                      | `bool`      | Of handelen is toegestaan op de account              |
| `account_trade_expert`                 | `bool`                      | `bool`      | Of handelen via Expert Advisor is toegestaan         |
| `terminal_connected`                   | `bool`                      | `bool`      | Of de terminal verbonden is met de server            |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Of handelen is toegestaan in de terminal             |

**Retourwaarde:** De methode geeft een `AccountSummaryData`-object terug met alle velden toegankelijk als attributen.

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** De tabellen tonen vereenvoudigde constantennamen voor de leesbaarheid.
> In Python-code gebruik je het volledige enum-pad uit de account_helper-module.

### `MrpcEnumAccountTradeMode`

Gedefinieerd in `mt5-term-api-account-helper.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demo-account |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest-account |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Echte account |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Constanten benaderen
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Accountmodus controleren
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Echte account - wees voorzichtig!")
```

---

## 🧩 Opmerkingen en tips

* **AANBEVOLEN methode:** Dit is de meest efficiënte manier om accountinformatie op te halen - gebruik het in plaats van meerdere `account_info_*`-aanroepen.
* **Automatische herverbinding:** Alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Verbinding vereist:** Je moet `connect_by_host_port()` of `connect_by_server_name()` aanroepen voordat je deze methode gebruikt.
* **Marge-informatie inbegrepen:** Deze methode geeft al `account_margin`, `account_margin_free` en `account_margin_level` terug (plus `account_margin_mode`) — hiervoor zijn geen aparte `account_info_double()`-aanroepen nodig.
* **Servertijd:** Het veld `server_time` is een protobuf-Timestamp - converteer het met `.ToDatetime()` of `.seconds`.

---

## 🔗 Gebruiksvoorbeelden

### 1) Volledige accountsamenvatting ophalen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Account-instantie maken
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Eerst verbinding maken
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline instellen
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Samenvatting ophalen
        summary = await account.account_summary(deadline=deadline)

        # Velden benaderen
        print(f"Accountsamenvatting:")
        print(f"  Login: {summary.account_login}")
        print(f"  Naam: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Krediet: ${summary.account_credit:.2f}")
        print(f"  Valuta: {summary.account_currency}")
        print(f"  Hefboom: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Handelsmodus
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Modus: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Opgemaakte accountinformatie weergeven

```python
async def print_account_info(account: MT5Account):
    """Geeft de accountinformatie netjes opgemaakt weer"""
    summary = await account.account_summary()

    # Accounttype bepalen
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Zwevende P/L berekenen
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ACCOUNTINFORMATIE")
    print(f"{'='*60}")
    print(f"Account:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Type:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Valuta:      {summary.account_currency}")
    print(f"Hefboom:     1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Krediet:     ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Zwevend:     ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Gebruik:
await print_account_info(account)
```

### 3) Accountgezondheid controleren

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Volledige controle van de accountgezondheid.

    Retourneert:
        Dictionary met gezondheidsmetrieken en status
    """
    summary = await account.account_summary()

    # Metrieken berekenen
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Gezondheidsstatus bepalen
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Gezondheidsbeoordeling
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

    print(f"Accountgezondheid: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Gebruik:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Account vereist aandacht!")
```

### 4) De servertijd ophalen

```python
async def get_server_time(account: MT5Account):
    """De servertijd en tijdzone-informatie ophalen"""
    summary = await account.account_summary()

    # Huidige servertijd in UTC (ondubbelzinnig, met tijdzone)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Tijdzone-offset van de server ten opzichte van UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Lokale kloktijd van de server = server-UTC + offset
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Servertijd (UTC): {server_utc}")
    print(f"UTC-offset: {tz_offset_hours:+.1f} uur")
    print(f"Lokale servertijd: {server_local}")

    return server_utc

# Gebruik:
server_time = await get_server_time(account)
```

### 5) De account valideren vóór het handelen

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Valideert of de account klaar is om te handelen.

    Retourneert:
        True als de account alle controles doorstaat
    """
    summary = await account.account_summary()

    # Controle 1: Minimumsaldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo te laag: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Controle 2: Equity > Saldo (geen zware verliezen)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Zware verliezen: ${pnl:.2f}")
        return False

    # Controle 3: Redelijke hefboom
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Ongebruikelijke hefboom: 1:{summary.account_leverage}")

    # Controle 4: Ondersteunde valuta
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Niet-ondersteunde valuta: {summary.account_currency}")

    print(f"[OK] Accountvalidatie geslaagd:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Hefboom: 1:{summary.account_leverage}")

    return True

# Gebruik:
if await validate_for_trading(account):
    # Beginnen met handelen
    pass
else:
    print("Kan niet handelen op deze account")
```

### 6) Het begin van de sessie loggen

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Logt het begin van de sessie met alle accountdetails"""
    summary = await account.account_summary()

    # Logging instellen
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Modusnaam ophalen
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Sessie-informatie loggen
    logging.info("=" * 60)
    logging.info("HANDELSSESSIE GESTART")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Modus: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Hefboom: 1:{summary.account_leverage}")

    # Servertijd
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Servertijd: {server_time}")
    logging.info("=" * 60)

# Gebruik:
await log_session_start(account)
```

### 7) De account-equity bewaken

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Bewaakt wijzigingen in de account-equity.

    Argumenten:
        account: MT5Account-instantie
        interval: Updateinterval in seconden
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Wijziging berekenen
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Zwevend: ${floating:+,.2f} | "
                      f"Wijziging: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Zwevend: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Fout: {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_equity(account, interval=10.0)  # Elke 10 seconden bijwerken
```

### 8) Meerdere accounts vergelijken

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
    Haalt samenvattingen op voor meerdere accounts.

    Argumenten:
        accounts: Lijst met MT5Account-instanties

    Retourneert:
        Lijst met AccountSummary-objecten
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

    # Vergelijking weergeven
    print("\nAccountvergelijking:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Gebruik:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Veelvoorkomende patronen

### Controle van de accountinitialisatie

```python
async def initialize_account(account: MT5Account):
    """Initialiseert en valideert de accountverbinding"""
    # Verbinden
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Samenvatting ophalen om de verbinding te verifiëren
    summary = await account.account_summary()

    print(f"[OK] Verbonden met account #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Samenvatting teruggeven voor later gebruik
    return summary
```

### Risicobeoordeling

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Beoordeelt het handelsrisiconiveau"""
    summary = await account.account_summary()

    # Risicofactoren berekenen
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risicoscore
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Huidige verliezen controleren
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risicobeoordeling: {risk}")
    print(f"  Hefboom: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Zie ook

* [account_info_double](./account_info_double.md) - Specifieke double-eigenschappen van de account ophalen (marge, enz.)
* [account_info_integer](./account_info_integer.md) - Specifieke geheel getal-eigenschappen van de account ophalen
* [account_info_string](./account_info_string.md) - Specifieke tekst-eigenschappen van de account ophalen
