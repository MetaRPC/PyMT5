# Hämta fullständig kontosammanfattning

> **Begäran:** fullständig ögonblicksbild av kontot med **alla väsentliga egenskaper** i ett enda anrop (saldo, equity, hävstång, valuta, servertid, osv.).

**API-information:**

* **Low-level API:** `MT5Account.account_summary(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `AccountSummary` (definierad i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämtar en fullständig ögonblicksbild av kontot med alla väsentliga egenskaper i ett enda anrop.
* **Varför du behöver det.** Det mest effektiva sättet att hämta flera kontoegenskaper (saldo, equity, hävstång, osv.).
* **När du använder det.** Använd detta för allmän kontoinformation. Använd `account_info_*`-metoderna endast för enskilda specifika egenskaper.

---

## 🎯 Syfte

Använd den för att hämta omfattande kontoinformation:

* **REKOMMENDERAD** metod för att få en översikt över kontot
* Hämta saldo, equity och kredit i ett enda anrop
* Kontrollera kontots login, namn, server och företag
* Hämta hävstång och handelsläge (demo/real)
* Hämta kontots valuta
* Hämta servertid med UTC-förskjutning
* Effektivt – en enda tur och retur i stället för flera anrop

---

## 📚 Tutorial

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [account_summary - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Metodsignatur

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Begäranmeddelande:**

```protobuf
message AccountSummaryRequest {
  // Tomt – inga parametrar behövs
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                     | Beskrivning                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valfri)     | Deadline för gRPC-anropet (UTC datetime)               |
| `cancellation_event` | `asyncio.Event` (valfri) | Händelse för att avbryta operationen             |

**Inget property_id krävs** – den här metoden returnerar alla tillgängliga egenskaper.

**Deadline-alternativ:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med deadline (rekommenderas)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Med avbrytningshändelse
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Utan deadline (använder standard-timeout om konfigurerad)
summary = await account.account_summary()
```

---

## ⬆️ Utdata - `AccountSummaryData`

| Field                                  | Type                        | Python Type | Beskrivning                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Kontonummer                                          |
| `account_balance`                      | `double`                    | `float`     | Kontots saldo i insättningsvalutan                   |
| `account_equity`                       | `double`                    | `float`     | Kontots equity (saldo + flytande vinst/förlust)      |
| `account_user_name`                    | `string`                    | `str`       | Kontoägarens namn                                    |
| `account_leverage`                     | `int64`                     | `int`       | Kontots hävstång (t.ex. 100 för 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Handelsläge: 0=DEMO, 1=CONTEST, 2=REAL              |
| `account_company_name`                 | `string`                    | `str`       | Broker-/företagsnamn                                 |
| `account_currency`                     | `string`                    | `str`       | Kontots valuta (USD, EUR, osv.)                     |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Aktuell servertid                                    |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Serverns tidszonsförskjutning från UTC (i minuter)   |
| `account_credit`                       | `double`                    | `float`     | Kontots kredit i insättningsvalutan                  |
| `account_margin`                       | `double`                    | `float`     | Marginal som används för närvarande (insättningsvaluta) |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Serverns tidszonsförskjutning från UTC (i sekunder)  |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Aktuell servertid i UTC                              |
| `account_margin_free`                  | `double`                    | `float`     | Tillgänglig fri marginal (insättningsvaluta)         |
| `account_margin_level`                 | `double`                    | `float`     | Marginalnivå i procent                               |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Marginalberäkningsläge                               |
| `account_trade_allowed`                | `bool`                      | `bool`      | Om handel är tillåten på kontot                      |
| `account_trade_expert`                 | `bool`                      | `bool`      | Om handel med Expert Advisor är tillåten             |
| `terminal_connected`                   | `bool`                      | `bool`      | Om terminalen är ansluten till servern               |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Om handel är tillåten i terminalen                   |

**Returvärde:** metoden returnerar ett `AccountSummaryData`-objekt med alla fält tillgängliga som attribut.

---

## 🧱 Relaterade enums (från proto)

> **Obs!** Tabellerna visar förenklade konstantnamn för läsbarhetens skull.
> I Python-kod använder du den fullständiga enum-sökvägen från account_helper-modulen.

### `MrpcEnumAccountTradeMode`

Definierad i `mt5-term-api-account-helper.proto`.

| Constant | Värde | Beskrivning |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demokonto |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Tävlingskonto |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Reellt konto |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Åtkomst till konstanter
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Kontrollera kontots läge
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Reellt konto – var försiktig!")
```

---

## 🧩 Anteckningar och tips

* **REKOMMENDERAD metod:** Detta är det mest effektiva sättet att hämta kontoinformation – använd det i stället för flera `account_info_*`-anrop.
* **Automatisk återanslutning:** Alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout inträffar).
* **Anslutning krävs:** Du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` innan du använder den här metoden.
* **Marginalinformation inkluderad:** Den här metoden returnerar redan `account_margin`, `account_margin_free` och `account_margin_level` (plus `account_margin_mode`) – inga separata `account_info_double()`-anrop behövs för dessa.
* **Servertid:** Fältet `server_time` är en protobuf Timestamp – konvertera med `.ToDatetime()` eller `.seconds`.

---

## 🔗 Användningsexempel

### 1) Hämta fullständig kontosammanfattning

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Skapa en kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Anslut först
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ställ in deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hämta sammanfattningen
        summary = await account.account_summary(deadline=deadline)

        # Åtkomst till fält
        print(f"Kontosammanfattning:")
        print(f"  Login: {summary.account_login}")
        print(f"  Namn: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Valuta: {summary.account_currency}")
        print(f"  Hävstång: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Handelsläge
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Läge: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Skriv ut formaterad kontoinformation

```python
async def print_account_info(account: MT5Account):
    """Skriv ut kontoinformation med snyggt format"""
    summary = await account.account_summary()

    # Bestäm kontotyp
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Beräkna flytande P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"KONTOINFORMATION")
    print(f"{'='*60}")
    print(f"Konto:       #{summary.account_login} ({summary.account_user_name})")
    print(f"Typ:         {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Valuta:      {summary.account_currency}")
    print(f"Hävstång:    1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Flytande:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Användning:
await print_account_info(account)
```

### 3) Kontrollera kontots hälsa

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Omfattande hälsokontroll av kontot.

    Returns:
        Ordbok med hälsomått och status
    """
    summary = await account.account_summary()

    # Beräkna mått
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Bestäm kontots status
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Hälsobedömning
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

    print(f"Kontohälsa: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Användning:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Kontot behöver uppmärksamhet!")
```

### 4) Hämta servertid

```python
async def get_server_time(account: MT5Account):
    """Hämta servertid och tidszonsinformation"""
    summary = await account.account_summary()

    # Serverns aktuella tid i UTC (entydig, tidszonsmedveten)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Serverns tidszonsförskjutning från UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Serverns lokala väggklockstid = serverns UTC + förskjutning
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Servertid (UTC): {server_utc}")
    print(f"UTC-förskjutning: {tz_offset_hours:+.1f} timmar")
    print(f"Serverns lokala tid: {server_local}")

    return server_utc

# Användning:
server_time = await get_server_time(account)
```

### 5) Validera kontot före handel

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validera att kontot är redo för handel.

    Returns:
        True om kontot klarar alla kontroller
    """
    summary = await account.account_summary()

    # Kontroll 1: Minsta saldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo för lågt: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Kontroll 2: Equity > Saldo (inga stora förluster)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Stora förluster: ${pnl:.2f}")
        return False

    # Kontroll 3: Rimlig hävstång
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Ovanlig hävstång: 1:{summary.account_leverage}")

    # Kontroll 4: Valuta som stöds
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Valuta stöds inte: {summary.account_currency}")

    print(f"[OK] Kontovalidering godkänd:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Hävstång: 1:{summary.account_leverage}")

    return True

# Användning:
if await validate_for_trading(account):
    # Starta handel
    pass
else:
    print("Kan inte handla på detta konto")
```

### 6) Logga sessionsstart

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Logga sessionsstart med fullständiga kontouppgifter"""
    summary = await account.account_summary()

    # Konfigurera loggning
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Hämta lägesnamn
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Logga sessionsinformation
    logging.info("=" * 60)
    logging.info("HANDELSSESSION STARTAD")
    logging.info(f"Konto: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Läge: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Hävstång: 1:{summary.account_leverage}")

    # Servertid
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Servertid: {server_time}")
    logging.info("=" * 60)

# Användning:
await log_session_start(account)
```

### 7) Övervaka kontots equity

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Övervaka förändringar i kontots equity.

    Args:
        account: MT5Account-instans
        interval: Uppdateringsintervall i sekunder
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Beräkna förändring
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Flytande: ${floating:+,.2f} | "
                      f"Förändring: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Flytande: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Fel: {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_equity(account, interval=10.0)  # Uppdatera var 10:e sekund
```

### 8) Jämför flera konton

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
    Hämta sammanfattningar för flera konton.

    Args:
        accounts: Lista med MT5Account-instanser

    Returns:
        Lista med AccountSummary-objekt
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

    # Skriv ut jämförelsen
    print("\nKontojämförelse:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Användning:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Vanliga mönster

### Kontroll av kontoinitiering

```python
async def initialize_account(account: MT5Account):
    """Initiera och validera kontoanslutningen"""
    # Anslut
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Hämta sammanfattningen för att verifiera anslutningen
    summary = await account.account_summary()

    print(f"[OK] Ansluten till konto #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Returnera sammanfattningen för fortsatt användning
    return summary
```

### Riskbedömning

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Bedöm handelns risknivå"""
    summary = await account.account_summary()

    # Beräkna riskfaktorer
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Riskpoäng
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Kontrollera aktuella förluster
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Riskbedömning: {risk}")
    print(f"  Hävstång: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Se även

* [account_info_double](./account_info_double.md) - Hämta specifika double-egenskaper för kontot (marginal, osv.)
* [account_info_integer](./account_info_integer.md) - Hämta specifika integer-egenskaper för kontot
* [account_info_string](./account_info_string.md) - Hämta specifika string-egenskaper för kontot
