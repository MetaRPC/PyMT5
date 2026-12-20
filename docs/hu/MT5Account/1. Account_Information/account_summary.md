# Teljes számlaösszefoglaló lekérése

> **Kérés:** teljes számlapillanatkép **minden lényeges tulajdonsággal** egy hívásban (egyenleg, equity, tőkeáttétel, pénznem, szerveridő stb.).

**API információk:**

* **Alacsony szintű API:** `MT5Account.account_summary(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `AccountSummary` (definiálva: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Teljes számlapillanatkép minden lényeges mezővel egy hívásban.
* **Miért kell.** A leghatékonyabb több tulajdonság lekérése (egyenleg, equity, tőkeáttétel stb.).
* **Mikor használd.** Általános számlainfóhoz ezt. Egy konkrét mezőhöz csak az `account_info_*` metódusokat.

---

## 🎯 Cél

Átfogó számlainformáció egy helyen:

* **AJÁNLOTT** metódus a számla áttekintéséhez
* Egyenleg, equity, hitel egy hívásban
* Bejelentkezés, név, szerver, cég
* Tőkeáttétel és kereskedési mód (demo/éles)
* Számla pénzneme
* Szerveridő UTC eltolással
* Hatékony – egy kör helyett sok külön hívás

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [account_summary – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**

---

## Metódus szignatúra

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Kérés üzenet:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                    | Leírás                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcionális)   | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Nincs `property_id`** – a metódus minden elérhető tulajdonságot visszaad.

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone

# 1. Deadline-dal (ajánlott)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Megszakítási eseménnyel
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Deadline nélkül (alap timeout, ha be van állítva)
summary = await account.account_summary()
```

---

## ⬆️ Kimenet – `AccountSummaryData`

| Mező                                  | Típus                        | Python típus | Leírás                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Számlaszám                                       |
| `account_balance`                      | `double`                    | `float`     | Egyenleg a befizetés pénznemében                  |
| `account_equity`                       | `double`                    | `float`     | Equity (egyenleg + lebegő P/L)      |
| `account_user_name`                    | `string`                    | `str`       | Számlatulajdonos neve                                   |
| `account_leverage`                     | `int64`                     | `int`       | Tőkeáttétel (pl. 100 → 1:100)              |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Mód: 0=DEMO, 1=CONTEST, 2=REAL               |
| `account_company_name`                 | `string`                    | `str`       | Bróker / cég neve                                  |
| `account_currency`                     | `string`                    | `str`       | Számla pénzneme (USD, EUR stb.)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Aktuális szerveridő                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Szerver időzóna eltolása UTC-től (perc)         |
| `account_credit`                       | `double`                    | `float`     | Hitel a befizetés pénznemében                   |
| `account_margin`                       | `double`                    | `float`     | Használt margin (befizetés pénzneme)             |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Szerver UTC eltolás (másodperc)         |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Szerveridő UTC-ben                            |
| `account_margin_free`                  | `double`                    | `float`     | Szabad margin (befizetés pénzneme)             |
| `account_margin_level`                 | `double`                    | `float`     | Margin szint százalékban                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Margin számítási mód                              |
| `account_trade_allowed`                | `bool`                      | `bool`      | Engedélyezett-e a kereskedés a számlán            |
| `account_trade_expert`                 | `bool`                      | `bool`      | Engedélyezett-e az EA kereskedés            |
| `terminal_connected`                   | `bool`                      | `bool`      | Csatlakozik-e a terminál a szerverhez      |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Engedélyezett-e a kereskedés a terminálban           |

**Visszatérési érték:** `AccountSummaryData` objektum, mezők attribútumként elérhetők.

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** A táblázatban egyszerűsített konstansnevek szerepelnek.
> Pythonban a teljes enum útvonalat használd az account_helper modulból.

### `MrpcEnumAccountTradeMode`

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demó számla |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Verseny számla |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Éles számla |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Konstansok
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Számlamód ellenőrzése
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Real account - be careful!")
```

---

## 🧩 Megjegyzések és tippek

* **AJÁNLOTT metódus:** A leghatékonyabb számlainfó – több `account_info_*` hívás helyett ezt használd.
* **Automatikus újracsatlakozás:** Minden `MT5Account` metódus védett átmeneti gRPC hibák ellen (`execute_with_reconnect`).
* **Alap timeout:** Ha a `deadline` `None`, a hívás határozatlan ideig vár (vagy szerver timeoutig).
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Margin is benne van:** `account_margin`, `account_margin_free`, `account_margin_level` (és `account_margin_mode`) már itt vannak – külön `account_info_double()` nem kell.
* **Szerveridő:** A `server_time` protobuf Timestamp – `.ToDatetime()` vagy `.seconds`.

---

## 🔗 Használati példák

### 1) Teljes számlaösszefoglaló

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Számla példány
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Először csatlakozás
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Összefoglaló
        summary = await account.account_summary(deadline=deadline)

        # Mezők
        print(f"Account Summary:")
        print(f"  Login: {summary.account_login}")
        print(f"  Name: {summary.account_user_name}")
        print(f"  Balance: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Credit: ${summary.account_credit:.2f}")
        print(f"  Currency: {summary.account_currency}")
        print(f"  Leverage: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Kereskedési mód
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Mode: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Formázott számlainfo kiírása

```python
async def print_account_info(account: MT5Account):
    """Áttekinthető számlainformáció"""
    summary = await account.account_summary()

    # Számla típusa
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Lebegő P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"ACCOUNT INFORMATION")
    print(f"{'='*60}")
    print(f"Account:     #{summary.account_login} ({summary.account_user_name})")
    print(f"Type:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Currency:    {summary.account_currency}")
    print(f"Leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"Balance:     ${summary.account_balance:,.2f}")
    print(f"Credit:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Floating:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Használat:
await print_account_info(account)
```

### 3) Számla „egészség” ellenőrzése

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Átfogó számlaállapot ellenőrzés.

    Returns:
        Metrikák és státusz szótár
    """
    summary = await account.account_summary()

    # Metrikák
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Számlatípus
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Értékelés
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

    print(f"Account Health: {status}")
    print(f"  Balance: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Használat:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Account needs attention!")
```

### 4) Szerveridő

```python
async def get_server_time(account: MT5Account):
    """Szerveridő és időzóna"""
    summary = await account.account_summary()

    # Szerver ideje UTC-ben (egyértelmű, timezone-aware)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Eltolás UTC-től
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Helyi falióra = UTC + eltolás
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Server time (UTC): {server_utc}")
    print(f"UTC offset: {tz_offset_hours:+.1f} hours")
    print(f"Server local time: {server_local}")

    return server_utc

# Használat:
server_time = await get_server_time(account)
```

### 5) Validálás kereskedés előtt

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Ellenőrzi, hogy a számla készen áll-e a kereskedésre.

    Returns:
        True, ha minden ellenőrzés sikeres
    """
    summary = await account.account_summary()

    # 1. Minimum egyenleg
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Balance too low: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # 2. Equity ne legyen sokkal egyenleg alatt
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Heavy losses: ${pnl:.2f}")
        return False

    # 3. Ésszerű tőkeáttétel
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Unusual leverage: 1:{summary.account_leverage}")

    # 4. Támogatott pénznem
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Unsupported currency: {summary.account_currency}")

    print(f"[OK] Account validation passed:")
    print(f"   Balance: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Leverage: 1:{summary.account_leverage}")

    return True

# Használat:
if await validate_for_trading(account):
    # Kereskedés indítása
    pass
else:
    print("Cannot trade on this account")
```

### 6) Munkamenet indítás naplózása

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Munkamenet indítása teljes számlarészletekkel"""
    summary = await account.account_summary()

    # Naplózás
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    logging.info("=" * 60)
    logging.info("TRADING SESSION STARTED")
    logging.info(f"Account: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Mode: {mode}")
    logging.info(f"Balance: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    server_time = summary.server_time.ToDatetime()
    logging.info(f"Server Time: {server_time}")
    logging.info("=" * 60)

# Használat:
await log_session_start(account)
```

### 7) Equity monitorozása

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Equity változások követése.

    Args:
        account: MT5Account példány
        interval: Frissítési intervallum másodpercben
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f} | "
                      f"Change: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Floating: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_equity(account, interval=10.0)  # 10 másodpercenként
```

### 8) Több számla összehasonlítása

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
    Összefoglalók több számlához.

    Args:
        accounts: MT5Account példányok listája

    Returns:
        AccountSummary objektumok listája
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

    # Összehasonlítás
    print("\nAccount Comparison:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Használat:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## 🔧 Gyakori minták

### Számla inicializálás ellenőrzése

```python
async def initialize_account(account: MT5Account):
    """Csatlakozás és kapcsolat ellenőrzése"""
    # Csatlakozás
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Összefoglaló a kapcsolat igazolására
    summary = await account.account_summary()

    print(f"[OK] Connected to account #{summary.account_login}")
    print(f"   Balance: ${summary.account_balance:.2f} {summary.account_currency}")

    return summary
```

### Kockázat felmérése

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Kereskedési kockázati szint"""
    summary = await account.account_summary()

    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risk Assessment: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Lásd még

* [account_info_double](./account_info_double.md) – konkrét double számlatulajdonságok (margin stb.)
* [account_info_integer](./account_info_integer.md) – konkrét egész számú számlatulajdonságok
* [account_info_string](./account_info_string.md) – konkrét szöveges számlatulajdonságok