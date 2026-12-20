# Hentning af komplet kontooversigt

> **Anmodning:** komplet konto-snapshot med **alle væsentlige egenskaber** i ét enkelt kald (saldo, egenkapital, gearing, valuta, servertid osv.).

**API-information:**

* **Lavniveau-API:** `MT5Account.account_summary(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `AccountSummary` (defineret i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Lavniveau-klient (genereret):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent et komplet konto-snapshot med alle væsentlige egenskaber i ét kald.
* **Hvorfor du har brug for det.** Den mest effektive måde at hente flere kontoegenskaber på (saldo, egenkapital, gearing osv.).
* **Hvornår du skal bruge det.** Brug denne til almindelige kontooplysninger. Brug kun `account_info_*`-metoderne til enkelte, bestemte egenskaber.

---

## 🎯 Formål

Brug den til at hente omfattende kontooplysninger:

* **ANBEFALET** metode til at få et overblik over kontoen
* Hent saldo, egenkapital og kredit i ét kald
* Tjek kontoens login, navn, server og selskab
* Hent gearing og handelstilstand (demo/real)
* Hent kontoens valuta
* Hent servertid med UTC-forskydning
* Effektiv - ét round-trip i stedet for flere kald

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [account_summary - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Metodesignatur

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Anmodningsbesked:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Svarbesked:**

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

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)    | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri) | Event til at annullere operationen               |

**Ingen property_id påkrævet** - denne metode returnerer alle tilgængelige egenskaber.

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med deadline (anbefales)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Med cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Ingen deadline (bruger standard-timeout, hvis konfigureret)
summary = await account.account_summary()
```

---

## ⬆️ Output - `AccountSummaryData`

| Felt                                   | Type                        | Python-type | Beskrivelse                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Kontonummer                                          |
| `account_balance`                      | `double`                    | `float`     | Kontosaldo i indskudsvalutaen                        |
| `account_equity`                       | `double`                    | `float`     | Kontoens egenkapital (saldo + flydende fortjeneste/tab) |
| `account_user_name`                    | `string`                    | `str`       | Navn på kontoens ejer                                |
| `account_leverage`                     | `int64`                     | `int`       | Kontoens gearing (f.eks. 100 for 1:100)             |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Handelstilstand: 0=DEMO, 1=CONTEST, 2=REAL          |
| `account_company_name`                 | `string`                    | `str`       | Broker-/selskabsnavn                                 |
| `account_currency`                     | `string`                    | `str`       | Kontoens valuta (USD, EUR osv.)                      |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Aktuel servertid                                     |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Serverens tidszoneforskydning fra UTC (i minutter)   |
| `account_credit`                       | `double`                    | `float`     | Kontoens kredit i indskudsvalutaen                   |
| `account_margin`                       | `double`                    | `float`     | Margin, der aktuelt er i brug (indskudsvaluta)       |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Serverens tidszoneforskydning fra UTC (i sekunder)   |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Aktuel servertid i UTC                               |
| `account_margin_free`                  | `double`                    | `float`     | Fri margin til rådighed (indskudsvaluta)             |
| `account_margin_level`                 | `double`                    | `float`     | Margin-niveau i procent                              |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Marginberegningstilstand                             |
| `account_trade_allowed`                | `bool`                      | `bool`      | Om handel er tilladt på kontoen                      |
| `account_trade_expert`                 | `bool`                      | `bool`      | Om handel med Expert Advisor er tilladt              |
| `terminal_connected`                   | `bool`                      | `bool`      | Om terminalen er forbundet til serveren              |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Om handel er tilladt i terminalen                    |

**Returværdi:** Metoden returnerer et `AccountSummaryData`-objekt med alle felter tilgængelige som attributter.

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** Tabellerne viser forenklede konstantnavne for læsbarhedens skyld.
> Brug den fulde enum-sti fra account_helper-modulet i Python-kode.

### `MrpcEnumAccountTradeMode`

Defineret i `mt5-term-api-account-helper.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demokonto |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Konkurrencekonto |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Rigtig konto |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Tilgå konstanter
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Tjek kontoens tilstand
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Rigtig konto - vær forsigtig!")
```

---

## 🧩 Bemærkninger & tips

* **ANBEFALET metode:** Dette er den mest effektive måde at hente kontooplysninger på - brug den i stedet for flere `account_info_*`-kald.
* **Automatisk genoprettelse af forbindelsen:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genoprettelse af forbindelsen via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Forbindelse påkrævet:** Du skal kalde `connect_by_host_port()` eller `connect_by_server_name()`, før du bruger denne metode.
* **Margin-info inkluderet:** Denne metode returnerer allerede `account_margin`, `account_margin_free` og `account_margin_level` (plus `account_margin_mode`) — ingen separate `account_info_double()`-kald er nødvendige for disse.
* **Servertid:** Feltet `server_time` er et protobuf-Timestamp - konvertér med `.ToDatetime()` eller `.seconds`.

---

## 🔗 Brugseksempler

### 1) Hent komplet kontooversigt

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Opret konto-instans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Opret forbindelse først
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Sæt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent oversigt
        summary = await account.account_summary(deadline=deadline)

        # Tilgå felter
        print(f"Kontooversigt:")
        print(f"  Login: {summary.account_login}")
        print(f"  Navn: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Egenkapital: ${summary.account_equity:.2f}")
        print(f"  Kredit: ${summary.account_credit:.2f}")
        print(f"  Valuta: {summary.account_currency}")
        print(f"  Gearing: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Handelstilstand
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Tilstand: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Udskriv formaterede kontooplysninger

```python
async def print_account_info(account: MT5Account):
    """Udskriv pænt formaterede kontooplysninger"""
    summary = await account.account_summary()

    # Bestem kontotype
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Beregn flydende P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"KONTOOPLYSNINGER")
    print(f"{'='*60}")
    print(f"Konto:       #{summary.account_login} ({summary.account_user_name})")
    print(f"Type:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Valuta:      {summary.account_currency}")
    print(f"Gearing:     1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Kredit:      ${summary.account_credit:,.2f}")
    print(f"Egenkapital: ${summary.account_equity:,.2f}")
    print(f"Flydende:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Brug:
await print_account_info(account)
```

### 3) Tjek kontoens tilstand

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Omfattende tjek af kontoens tilstand.

    Returnerer:
        Dictionary med sundhedsmålinger og status
    """
    summary = await account.account_summary()

    # Beregn målinger
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Bestem sundhedsstatus
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Sundhedsvurdering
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

    print(f"Kontoens tilstand: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Egenkapital: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Brug:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[ADVARSEL] Kontoen kræver opmærksomhed!")
```

### 4) Hent servertid

```python
async def get_server_time(account: MT5Account):
    """Hent servertid og tidszoneinfo"""
    summary = await account.account_summary()

    # Serverens aktuelle tid i UTC (entydig, tidszonebevidst)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Serverens tidszoneforskydning fra UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Serverens lokale ur-tid = server-UTC + forskydning
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Servertid (UTC): {server_utc}")
    print(f"UTC-forskydning: {tz_offset_hours:+.1f} timer")
    print(f"Serverens lokaltid: {server_local}")

    return server_utc

# Brug:
server_time = await get_server_time(account)
```

### 5) Validér konto før handel

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Validér, at kontoen er klar til handel.

    Returnerer:
        True hvis kontoen består alle tjek
    """
    summary = await account.account_summary()

    # Tjek 1: Minimumssaldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[FEJL] Saldo for lav: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Tjek 2: Egenkapital > Saldo (ingen store tab)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[FEJL] Store tab: ${pnl:.2f}")
        return False

    # Tjek 3: Rimelig gearing
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[ADVARSEL] Usædvanlig gearing: 1:{summary.account_leverage}")

    # Tjek 4: Understøttet valuta
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[ADVARSEL] Ikke-understøttet valuta: {summary.account_currency}")

    print(f"[OK] Kontovalidering bestået:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Egenkapital: ${summary.account_equity:.2f}")
    print(f"   Gearing: 1:{summary.account_leverage}")

    return True

# Brug:
if await validate_for_trading(account):
    # Start handel
    pass
else:
    print("Kan ikke handle på denne konto")
```

### 6) Log sessionsstart

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Log sessionsstart med fulde kontodetaljer"""
    summary = await account.account_summary()

    # Opsæt logning
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Hent tilstandsnavn
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Log sessionsinfo
    logging.info("=" * 60)
    logging.info("HANDELSSESSION STARTET")
    logging.info(f"Konto: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Tilstand: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Gearing: 1:{summary.account_leverage}")

    # Servertid
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Servertid: {server_time}")
    logging.info("=" * 60)

# Brug:
await log_session_start(account)
```

### 7) Overvåg kontoens egenkapital

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Overvåg ændringer i kontoens egenkapital.

    Args:
        account: MT5Account-instans
        interval: Opdateringsinterval i sekunder
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Beregn ændring
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Egenkapital: ${equity:,.2f} | "
                      f"Flydende: ${floating:+,.2f} | "
                      f"Ændring: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Egenkapital: ${equity:,.2f} | "
                      f"Flydende: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Fejl: {e}")

        await asyncio.sleep(interval)

# Brug:
# await monitor_equity(account, interval=10.0)  # Opdatér hvert 10. sekund
```

### 8) Sammenlign flere konti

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
    Hent oversigter for flere konti.

    Args:
        accounts: Liste af MT5Account-instanser

    Returnerer:
        Liste af AccountSummary-objekter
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

    # Udskriv sammenligning
    print("\nKontosammenligning:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Brug:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Almindelige mønstre

### Tjek af konto-initialisering

```python
async def initialize_account(account: MT5Account):
    """Initialisér og validér kontoforbindelsen"""
    # Opret forbindelse
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Hent oversigt for at verificere forbindelsen
    summary = await account.account_summary()

    print(f"[OK] Forbundet til konto #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Returnér oversigt til videre brug
    return summary
```

### Risikovurdering

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Vurdér handelsrisikoniveau"""
    summary = await account.account_summary()

    # Beregn risikofaktorer
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risikoscore
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Tjek aktuelle tab
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikovurdering: {risk}")
    print(f"  Gearing: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")

    return risk
```

---

## 📚 Se også

* [account_info_double](./account_info_double.md) - Hent bestemte double-kontoegenskaber (margin osv.)
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltals-kontoegenskaber
* [account_info_string](./account_info_string.md) - Hent bestemte streng-kontoegenskaber
