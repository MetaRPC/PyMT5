# Hente komplett kontosammendrag

> **Forespørsel:** komplett øyeblikksbilde av kontoen med **alle vesentlige egenskaper** i ett kall (saldo, egenkapital, leverage, valuta, servertid osv.).

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.account_summary(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountHelper`
* **Proto-definisjon:** `AccountSummary` (definert i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountHelper`
* **Metode:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Lavnivåklient (generert):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent et komplett øyeblikksbilde av kontoen med alle vesentlige egenskaper i ett kall.
* **Hvorfor du trenger det.** Den mest effektive måten å hente flere kontoegenskaper på (saldo, egenkapital, leverage osv.).
* **Når du bruker den.** Bruk denne for generell kontoinfo. Bruk `account_info_*`-metodene bare for én bestemt egenskap.

---

## 🎯 Formål

Bruk den til å hente omfattende kontoinformasjon:

* **ANBEFALT** metode for å hente kontooversikt
* Hent saldo, egenkapital og kreditt i ett kall
* Sjekk konto-login, navn, server og selskap
* Hent leverage og handelsmodus (demo/real)
* Hent kontovaluta
* Hent servertid med UTC-forskyvning
* Effektivt - én tur frem og tilbake i stedet for flere kall

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [account_summary - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_summary_HOW.md)**

---

## Metodesignatur

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Forespørselsmelding:**

```protobuf
message AccountSummaryRequest {
  // Tom - ingen parametere trengs
}
```

**Svarsmelding:**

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

## 🔽 Inndata

| Parameter     | Type                    | Beskrivelse                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valgfri)   | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                    |

**Ingen property_id kreves** - denne metoden returnerer alle tilgjengelige egenskaper.

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Med deadline (anbefalt)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Med avbrytelseshendelse
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Uten deadline (bruker standard tidsavbrudd hvis det er satt)
summary = await account.account_summary()
```

---

## ⬆️ Utdata - `AccountSummaryData`

| Felt                                   | Type                        | Python-type | Beskrivelse                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Kontonummer                                          |
| `account_balance`                      | `double`                    | `float`     | Kontosaldo i innskuddsvaluta                         |
| `account_equity`                       | `double`                    | `float`     | Egenkapital (saldo + flytende fortjeneste/tap)       |
| `account_user_name`                    | `string`                    | `str`       | Navn på kontoeieren                                  |
| `account_leverage`                     | `int64`                     | `int`       | Kontoens leverage (f.eks. 100 for 1:100)            |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Handelsmodus: 0=DEMO, 1=CONTEST, 2=REAL             |
| `account_company_name`                 | `string`                    | `str`       | Broker-/selskapsnavn                                 |
| `account_currency`                     | `string`                    | `str`       | Kontovaluta (USD, EUR osv.)                          |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Gjeldende servertid                                  |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Serverens tidssoneforskyvning fra UTC (i minutter)   |
| `account_credit`                       | `double`                    | `float`     | Kontokreditt i innskuddsvaluta                       |
| `account_margin`                       | `double`                    | `float`     | Margin som er i bruk nå (innskuddsvaluta)            |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Serverens tidssoneforskyvning fra UTC (i sekunder)   |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Gjeldende servertid i UTC                             |
| `account_margin_free`                  | `double`                    | `float`     | Ledig margin tilgjengelig (innskuddsvaluta)          |
| `account_margin_level`                 | `double`                    | `float`     | Margin-nivå i prosent                                |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Modus for marginberegning                            |
| `account_trade_allowed`                | `bool`                      | `bool`      | Om handel er tillatt på kontoen                      |
| `account_trade_expert`                 | `bool`                      | `bool`      | Om handel med Expert Advisor er tillatt              |
| `terminal_connected`                   | `bool`                      | `bool`      | Om terminalen er koblet til serveren                 |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Om handel er tillatt i terminalen                    |

**Returverdi:** Metoden returnerer et `AccountSummaryData`-objekt der alle felt er tilgjengelige som attributter.

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** Tabellene viser forenklede konstantnavn for lesbarhet.
> I Python-kode bruker du den fulle enum-stien fra account_helper-modulen.

### `MrpcEnumAccountTradeMode`

Definert i `mt5-term-api-account-helper.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Demokonto |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Contest-konto |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Ekte konto |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Få tilgang til konstanter
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Sjekk kontomodus
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Ekte konto - vær forsiktig!")
```

---

## 🧩 Merknader og tips

* **ANBEFALT metode:** Dette er den mest effektive måten å hente kontoinformasjon på - bruk den i stedet for flere `account_info_*`-kall.
* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` før du bruker denne metoden.
* **Margin-info er inkludert:** Denne metoden returnerer allerede `account_margin`, `account_margin_free` og `account_margin_level` (pluss `account_margin_mode`) — ingen egne `account_info_double()`-kall trengs for disse.
* **Servertid:** Feltet `server_time` er en protobuf Timestamp - konverter med `.ToDatetime()` eller `.seconds`.

---

## 🔗 Brukseksempler

### 1) Hent komplett kontosammendrag

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Opprett kontoinstans
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Koble til først
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Sett deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hent sammendrag
        summary = await account.account_summary(deadline=deadline)

        # Les felt
        print(f"Kontosammendrag:")
        print(f"  Login: {summary.account_login}")
        print(f"  Navn: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Egenkapital: ${summary.account_equity:.2f}")
        print(f"  Kreditt: ${summary.account_credit:.2f}")
        print(f"  Valuta: {summary.account_currency}")
        print(f"  Leverage: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Handelsmodus
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Modus: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Skriv ut formatert kontoinfo

```python
async def print_account_info(account: MT5Account):
    """Skriv ut pent formatert kontoinformasjon"""
    summary = await account.account_summary()

    # Bestem kontotype
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Beregn flytende P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"KONTOINFORMASJON")
    print(f"{'='*60}")
    print(f"Konto:       #{summary.account_login} ({summary.account_user_name})")
    print(f"Type:        {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Valuta:      {summary.account_currency}")
    print(f"Leverage:    1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Kreditt:     ${summary.account_credit:,.2f}")
    print(f"Egenkapital: ${summary.account_equity:,.2f}")
    print(f"Flytende:    ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Bruk:
await print_account_info(account)
```

### 3) Sjekk kontotilstand

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Omfattende sjekk av kontotilstand.

    Returnerer:
        Ordbok med tilstandsmålinger og status
    """
    summary = await account.account_summary()

    # Beregn målinger
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Bestem tilstandsstatus
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Tilstandsvurdering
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

    print(f"Kontotilstand: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Egenkapital: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Bruk:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Kontoen trenger oppfølging!")
```

### 4) Hent servertid

```python
async def get_server_time(account: MT5Account):
    """Hent servertid og tidssoneinfo"""
    summary = await account.account_summary()

    # Serverens gjeldende tid i UTC (entydig, med tidssone)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Serverens tidssoneforskyvning fra UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Serverens lokale klokketid = server-UTC + forskyvning
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Servertid (UTC): {server_utc}")
    print(f"UTC-forskyvning: {tz_offset_hours:+.1f} timer")
    print(f"Serverens lokale tid: {server_local}")

    return server_utc

# Bruk:
server_time = await get_server_time(account)
```

### 5) Valider kontoen før handel

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Valider at kontoen er klar for handel.

    Returnerer:
        True hvis kontoen består alle sjekker
    """
    summary = await account.account_summary()

    # Sjekk 1: Minimumssaldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldoen er for lav: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Sjekk 2: Egenkapital > saldo (ingen store tap)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Store tap: ${pnl:.2f}")
        return False

    # Sjekk 3: Rimelig leverage
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Uvanlig leverage: 1:{summary.account_leverage}")

    # Sjekk 4: Støttet valuta
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Valuta som ikke støttes: {summary.account_currency}")

    print(f"[OK] Kontovalidering bestått:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Egenkapital: ${summary.account_equity:.2f}")
    print(f"   Leverage: 1:{summary.account_leverage}")

    return True

# Bruk:
if await validate_for_trading(account):
    # Start handel
    pass
else:
    print("Kan ikke handle på denne kontoen")
```

### 6) Logg øktstart

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Logg øktstart med fullstendige kontodetaljer"""
    summary = await account.account_summary()

    # Sett opp logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Hent modusnavn
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Logg øktinfo
    logging.info("=" * 60)
    logging.info("HANDELSØKT STARTET")
    logging.info(f"Konto: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Modus: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # Servertid
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Servertid: {server_time}")
    logging.info("=" * 60)

# Bruk:
await log_session_start(account)
```

### 7) Overvåk egenkapital

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Overvåk endringer i egenkapital.

    Argumenter:
        account: MT5Account-instans
        interval: Oppdateringsintervall i sekunder
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Beregn endring
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Egenkapital: ${equity:,.2f} | "
                      f"Flytende: ${floating:+,.2f} | "
                      f"Endring: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Egenkapital: ${equity:,.2f} | "
                      f"Flytende: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Feil: {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_equity(account, interval=10.0)  # Oppdater hvert 10. sekund
```

### 8) Sammenlign flere kontoer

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
    Hent sammendrag for flere kontoer.

    Argumenter:
        accounts: Liste over MT5Account-instanser

    Returnerer:
        Liste over AccountSummary-objekter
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

    # Skriv ut sammenligning
    print("\nKontosammenligning:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Bruk:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Vanlige mønstre

### Sjekk ved kontoinitialisering

```python
async def initialize_account(account: MT5Account):
    """Initialiser og valider kontotilkoblingen"""
    # Koble til
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Hent sammendrag for å bekrefte tilkoblingen
    summary = await account.account_summary()

    print(f"[OK] Tilkoblet konto #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Returner sammendrag for videre bruk
    return summary
```

### Risikovurdering

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Vurder risikonivå for handel"""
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

    # Sjekk gjeldende tap
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikovurdering: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")

    return risk
```

---

## 📚 Se også

* [account_info_double](./account_info_double.md) - Hent bestemte double-egenskaper for kontoen (margin osv.)
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltallsegenskaper for kontoen
* [account_info_string](./account_info_string.md) - Hent bestemte strengegenskaper for kontoen
