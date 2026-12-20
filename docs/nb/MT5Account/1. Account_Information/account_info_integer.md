# Hente heltallsegenskaper for kontoen

> **Forespørsel:** bestemt heltallsegenskap for kontoen fra **MT5**-terminalen ved hjelp av egenskapsidentifikator.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.account_info_integer(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definisjon:** `AccountInfoInteger` (definert i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Lavnivåklient (generert):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent en bestemt heltallsegenskap for kontoen etter ID (login, leverage, handelsmodus osv.).
* **Hvorfor du trenger det.** Hent enkeltstående kontoinnstillinger uten å laste alle data. Nyttig for konfigurasjonssjekker.
* **Når du bruker den.** Bruk `account_summary()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte heltallsegenskaper for kontoen:

* Hent kontoens login-nummer
* Sjekk kontoens leverage
* Bekreft handelsrettigheter (handel tillatt, ekspert tillatt)
* Sjekk kontoens handelsmodus (demo/real/contest)
* Hent maksgrense for ventende ordre
* Bekreft modus for marginberegning
* Sjekk innstillinger for FIFO-lukking og hedge

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [account_info_integer - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**

---

## Metodesignatur

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Forespørselsmelding:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Svarsmelding:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Inndata

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Egenskapsidentifikator som angir hvilken egenskap som skal hentes |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                           |

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefalt)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Med avbrytelseshendelse
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Uten deadline (bruker standard tidsavbrudd hvis det er satt)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Utdata

| Felt              | Type    | Python-type | Beskrivelse                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Verdien til den forespurte kontoegenskapen      |

**Returverdi:** Metoden returnerer direkte `int` (hentet fra `AccountInfoIntegerData.requested_value`).

---

## 🧱 Relaterte enum (fra proto)

> **Merknad:** Tabellene viser forenklede konstantnavn for lesbarhet.
> I Python-kode kan du bruke enten full eller kort form:
>
> **Fullt format:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Kort format:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Begge formene er gyldige i Python protobuf. Vi anbefaler **kort format** for enkelhets skyld.

### `AccountInfoIntegerPropertyType`

Definert i `mt5-term-api-account-information.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Kontonummer |
| `ACCOUNT_TRADE_MODE` | 1 | Kontoens handelsmodus (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Kontoens leverage |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maksimalt tillatt antall aktive ventende ordre |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modus for å sette minste tillatte margin |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handel tillatt for gjeldende konto |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handel tillatt for en Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Modus for marginberegning |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Antall siffer etter desimaltegnet for kontovalutaen |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flagg om at en posisjon bare kan lukkes etter FIFO-regelen |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging er tillatt |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Få tilgang til konstanter direkte
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# eller bruk fullt enum-navn
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Foretrekk account_summary:** For flere egenskaper, bruk `account_summary()` i stedet for å unngå flere turer frem og tilbake.
* **Tilkobling kreves:** Du må kalle `connect_by_host_port()` eller `connect_by_server_name()` før du bruker denne metoden.
* **Boolske verdier:** Egenskaper som `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` returnerer 1 (sant) eller 0 (usant).
* **Trådsikkerhet:** Alle asynkrone metoder er trygge å kalle samtidig fra flere asyncio-oppgaver.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk av serveren hvis den ikke er oppgitt.
  For eksplisitt kontroll (f.eks. i strømmescenarioer), send `id_=uuid4()` til konstruktøren.

---

## 🔗 Brukseksempler

### 1) Hent kontoens leverage

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # Hent leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Kontoens leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent kontoens login-nummer

```python
async def get_account_login(account: MT5Account) -> int:
    """Hent kontoens login-nummer"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Bruk:
login = await get_account_login(account)
print(f"Konto-login: {login}")
```

### 3) Sjekk om handel er tillatt

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Sjekk om handel er tillatt for denne kontoen.

    Returnerer:
        True hvis handel er tillatt, ellers False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Returnerer 1 (sant) eller 0 (usant)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handel er tillatt")
    else:
        print("[ERROR] Handel er deaktivert")

    return is_allowed

# Bruk:
if await is_trading_allowed(account):
    # Plasser ordre
    pass
else:
    print("Kan ikke handle på denne kontoen")
```

### 4) Sjekk rettigheter for Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Sjekk om Expert Advisors har lov til å handle"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Bruk:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors kan handle")
else:
    print("[ERROR] Expert Advisors er deaktivert")
```

### 5) Hent maksgrense for ventende ordre

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Hent maksimalt tillatt antall ventende ordre"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Bruk:
max_orders = await get_max_pending_orders(account)
print(f"Maksimalt antall ventende ordre: {max_orders}")

if max_orders == 0:
    print("[WARNING] Ingen grense for ventende ordre (eller ubegrenset)")
```

### 6) Sjekk kontotype (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Hent kontoens handelsmodus.

    Returnerer:
        "DEMO", "CONTEST" eller "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Koble til lesbare navn
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Kontotype: {mode_name}")

    return mode_name

# Bruk:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Kjører på demokonto")
elif account_type == "REAL":
    print("[CRITICAL] Kjører på ekte konto - vær forsiktig!")
```

### 7) Sjekk hedging-innstillinger

```python
async def check_hedging_settings(account: MT5Account):
    """Sjekk om hedging og FIFO-lukking er slått på"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sjekk om hedging er tillatt
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Sjekk FIFO-lukkingsregelen
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging-innstillinger:")
    print(f"  Hedging tillatt: {'Ja' if hedge_allowed else 'Nei'}")
    print(f"  FIFO-lukking: {'Aktivert' if fifo_close else 'Deaktivert'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Bruk:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Kan åpne motsatte posisjoner på samme symbol")
else:
    print("[INFO] Kan ikke hedge - bare netting-modus")
```

---

## Vanlige mønstre

### Validering før handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Valider at kontoen er klar for handel.

    Returnerer:
        True hvis kontoen er klar til å handle
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sjekk at handel er tillatt
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel er deaktivert på denne kontoen")
        return False

    # Sjekk at leverage er rimelig
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ugyldig leverage-innstilling")
        return False

    print(f"[OK] Kontoen er klar til å handle (Leverage: 1:{leverage})")
    return True
```

### Sjekk av kontotype

```python
async def require_demo_account(account: MT5Account):
    """Sørg for at vi kjører på demokonto (sikkerhetssjekk)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Dette skriptet krever DEMO-konto! Gjeldende modus: {trade_mode}"
        )

    print("[OK] Bekreftet: Kjører på DEMO-konto")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaper i ett kall (ANBEFALT)
* [account_info_double](./account_info_double.md) - Hent bestemte double-egenskaper for kontoen
* [account_info_string](./account_info_string.md) - Hent bestemte strengegenskaper for kontoen
