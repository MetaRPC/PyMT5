# Hente double-egenskaper for kontoen

> **Forespørsel:** bestemt double-egenskap for kontoen fra **MT5**-terminalen ved hjelp av egenskapsidentifikator.

**API-informasjon:**

* **Lavnivå-API:** `MT5Account.account_info_double(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definisjon:** `AccountInfoDouble` (definert i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Lavnivåklient (generert):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Det viktigste

* **Hva det er.** Hent en bestemt double-egenskap for kontoen etter ID (saldo, egenkapital, margin osv.).
* **Hvorfor du trenger det.** Hent enkeltstående kontomålinger uten å laste alle data. Nyttig for målrettede sjekker.
* **Når du bruker den.** Bruk `account_summary()` for flere egenskaper. Bruk denne metoden for spørringer om én egenskap.

---

## 🎯 Formål

Bruk den til å spørre om bestemte numeriske kontoegenskaper:

* Sjekk kontosaldo før handel
* Overvåk margin-bruk og margin-nivå
* Bekreft at ledig margin er tilgjengelig
* Følg flytende fortjeneste/tap
* Overvåk nivåer for margin call og stop out

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**-> [account_info_double - Slik virker det](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**

---

## Metodesignatur

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Forespørselsmelding:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Svarsmelding:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Inndata

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Egenskapsidentifikator som angir hvilken egenskap som skal hentes |
| `deadline`    | `datetime` (valgfri)             | Deadline for gRPC-kallet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valgfri) | Hendelse for å avbryte operasjonen                           |

**Alternativer for deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefalt)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Med avbrytelseshendelse
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Senere: cancel_event.set()

# 3. Uten deadline (bruker standard tidsavbrudd hvis det er satt)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Utdata

| Felt              | Type      | Python-type | Beskrivelse                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Verdien til den forespurte kontoegenskapen      |

**Returverdi:** Metoden returnerer direkte `float` (hentet fra `AccountInfoDoubleData.requested_value`).

---

## 🧱 Relaterte enum (fra proto)

> **💡 Merknad:** Tabellene viser forenklede konstantnavn for lesbarhet.
> I Python-kode kan du bruke enten full eller kort form:
>
> **Fullt format:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Kort format:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Begge formene er gyldige i Python protobuf. Vi anbefaler **kort format** for enkelhets skyld.

### `AccountInfoDoublePropertyType`

Definert i `mt5-term-api-account-information.proto`.

| Konstant | Verdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Kontosaldo i innskuddsvalutaen |
| `ACCOUNT_CREDIT` | 1 | Kontokreditt i innskuddsvalutaen |
| `ACCOUNT_PROFIT` | 2 | Gjeldende fortjeneste på kontoen i innskuddsvalutaen |
| `ACCOUNT_EQUITY` | 3 | Egenkapital i innskuddsvalutaen |
| `ACCOUNT_MARGIN` | 4 | Brukt margin på kontoen i innskuddsvalutaen |
| `ACCOUNT_MARGIN_FREE` | 5 | Ledig margin på kontoen i innskuddsvalutaen |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Margin-nivå på kontoen i prosent |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call-nivå (i % eller innskuddsvaluta) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Stop out-nivå for margin (i % eller innskuddsvaluta) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Innledende margin (reservert for ventende ordre) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Vedlikeholdsmargin (minimum egenkapital som er reservert) |
| `ACCOUNT_ASSETS` | 11 | Gjeldende eiendeler på kontoen |
| `ACCOUNT_LIABILITIES` | 12 | Gjeldende forpliktelser på kontoen |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Gjeldende blokkert provisjonsbeløp |

**Bruk i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Få tilgang til konstanter direkte
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# eller bruk fullt enum-navn
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Standard tidsavbrudd:** Hvis `deadline` er `None`, venter metoden uten tidsgrense (eller til serverens tidsavbrudd).
* **Egenskapstyper:** Nivåer for margin call og stop out kan være i prosent eller innskuddsvaluta, avhengig av kontoinnstillingene.
* **Trådsikkerhet:** Alle asynkrone metoder er trygge å kalle samtidig fra flere asyncio-oppgaver.

---

## 🔗 Brukseksempler

### 1) Hent kontosaldo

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

        # Hent saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Kontosaldo: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hent gjeldende egenkapital

```python
async def get_equity(account: MT5Account) -> float:
    """Hent gjeldende egenkapital på kontoen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Bruk:
equity = await get_equity(account)
print(f"Gjeldende egenkapital: ${equity:.2f}")
```

### 3) Sjekk margin-nivå før handel

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Sjekk om margin-nivået er over minimumsterskelen.

    Argumenter:
        account: MT5Account-instans
        min_level: Minimum påkrevd margin-nivå (%)

    Returnerer:
        True hvis margin-nivået er tilstrekkelig

    Kaster:
        ValueError: Hvis margin-nivået er under minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin-nivå: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin-nivå {margin_level:.2f}% er under minimum {min_level:.2f}%"
        )

    return True

# Bruk:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Trygt å handle")
except ValueError as e:
    print(f"[ERROR] Kan ikke handle: {e}")
```

### 4) Hent ledig margin

```python
async def get_free_margin(account: MT5Account) -> float:
    """Hent tilgjengelig ledig margin"""
    # Ingen deadline - bruker standard tidsavbrudd
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Bruk:
free_margin = await get_free_margin(account)
print(f"Ledig margin: ${free_margin:.2f}")
```

### 5) Overvåk flytende fortjeneste/tap

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Overvåk flytende P/L hvert N. sekund"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Flytende P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Feil: {e}")

        await asyncio.sleep(interval)

# Bruk:
# await monitor_profit(account, interval=5.0)  # Oppdater hvert 5. sekund
```

### 6) Hent flere egenskaper etter hverandre

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Hent omfattende margin-informasjon"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent brukt margin
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Hent ledig margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Hent margin-nivå
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Bruk:
info = await get_margin_info(account)
print(f"Margin-info:")
print(f"  Brukt: ${info.used_margin:.2f}")
print(f"  Ledig: ${info.free_margin:.2f}")
print(f"  Nivå: {info.margin_level:.2f}%")

# Merknad: For bedre ytelse, bruk account_summary() i stedet
# for å hente alle egenskaper i ett kall
```

### 7) Med avbrytelseshendelse

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Hent saldo med støtte for avbrytelse"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operasjonen ble avbrutt")
        raise

# Bruk:
cancel_event = asyncio.Event()

# Start operasjonen
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Avbryt etter 1 sekund
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Avbrutt av brukeren")
```

---

## 🔧 Vanlige mønstre

### Sikker handelssjekk

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Sjekk om kontoen har nok ledig margin til å handle.

    Argumenter:
        account: MT5Account-instans
        required_margin: Påkrevd margin for handelen

    Returnerer:
        True hvis tilstrekkelig margin er tilgjengelig
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Utilstrekkelig margin: trenger ${required_margin:.2f}, har ${free_margin:.2f}")
        return False

    print(f"[OK] Tilstrekkelig margin: ${free_margin:.2f} tilgjengelig")
    return True
```

### Varselsystem for margin-nivå

```python
async def check_margin_warning(account: MT5Account):
    """Sjekk margin-nivå og varsle hvis det er for lavt"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margin-nivå {level:.2f}% - Stop out er nært forestående!")
    elif level < 200:
        print(f"[WARNING] Margin-nivå {level:.2f}% - Margin call-sone")
    elif level < 500:
        print(f"[CAUTION] Margin-nivå {level:.2f}% - Følg nøye med")
    else:
        print(f"[OK] Margin-nivå {level:.2f}%")
```

### Sjekk av kontotilstand

```python
async def check_account_health(account: MT5Account):
    """Omfattende sjekk av kontotilstand"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hent alle kritiske målinger
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Rapport om kontotilstand:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")
    print(f"  Flytende P/L: ${profit:+.2f}")
    print(f"  Margin-nivå: {margin_level:.2f}%")

    # Tilstandsscore
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaper i ett kall (ANBEFALT)
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltallsegenskaper for kontoen
* [account_info_string](./account_info_string.md) - Hent bestemte strengegenskaper for kontoen
