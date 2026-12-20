# Hentning af double-kontoegenskaber

> **Anmodning:** en bestemt kontoegenskab af typen double fra **MT5**-terminalen ved hjælp af en property-identifikator.

**API-information:**

* **Lavniveau-API:** `MT5Account.account_info_double(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoDouble` (defineret i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Lavniveau-klient (genereret):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent en bestemt kontoegenskab af typen double efter ID (saldo, egenkapital, margin osv.).
* **Hvorfor du har brug for det.** Hent individuelle kontomålinger uden at hente alle data. Nyttigt til fokuserede tjek.
* **Hvornår du skal bruge det.** Brug `account_summary()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug den til at forespørge på bestemte numeriske kontoegenskaber:

* Tjek kontoens saldo før handel
* Overvåg marginforbrug og margin-niveau
* Verificér tilgængeligheden af fri margin
* Følg flydende fortjeneste/tab
* Overvåg margin call- og stop out-niveauer

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [account_info_double - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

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

**Anmodningsbesked:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Property-identifikator, der angiver, hvilken egenskab der skal hentes |
| `deadline`    | `datetime` (valgfri)              | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri)  | Event til at annullere operationen                      |

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefales)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Med cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Senere: cancel_event.set()

# 3. Ingen deadline (bruger standard-timeout, hvis konfigureret)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Output

| Felt              | Type      | Python-type | Beskrivelse                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Værdien af den forespurgte kontoegenskab         |

**Returværdi:** Metoden returnerer direkte en `float` (udtrukket fra `AccountInfoDoubleData.requested_value`).

---

## 🧱 Relaterede enums (fra proto)

> **💡 Bemærk:** Tabellerne viser forenklede konstantnavne for læsbarhedens skyld.
> I Python-kode kan du bruge enten den fulde eller den korte form:
>
> **Fuldt format:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Kort format:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Begge former er gyldige i Python-protobuf. Vi anbefaler det **korte format** for enkelhedens skyld.

### `AccountInfoDoublePropertyType`

Defineret i `mt5-term-api-account-information.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Kontosaldo i indskudsvalutaen |
| `ACCOUNT_CREDIT` | 1 | Kontokredit i indskudsvalutaen |
| `ACCOUNT_PROFIT` | 2 | Aktuel fortjeneste på en konto i indskudsvalutaen |
| `ACCOUNT_EQUITY` | 3 | Kontoens egenkapital i indskudsvalutaen |
| `ACCOUNT_MARGIN` | 4 | Kontoens anvendte margin i indskudsvalutaen |
| `ACCOUNT_MARGIN_FREE` | 5 | Fri margin på en konto i indskudsvalutaen |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Kontoens margin-niveau i procent |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call-niveau (i % eller indskudsvaluta) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin stop out-niveau (i % eller indskudsvaluta) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initial margin (reserveret til afventende ordrer) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Vedligeholdelsesmargin (minimumsegenkapital reserveret) |
| `ACCOUNT_ASSETS` | 11 | Aktuelle aktiver på en konto |
| `ACCOUNT_LIABILITIES` | 12 | Aktuelle forpligtelser på en konto |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Aktuelt blokeret kommissionsbeløb |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Tilgå konstanter direkte
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# eller brug det fulde enum-navn
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Bemærkninger & tips

* **Automatisk genoprettelse af forbindelsen:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genoprettelse af forbindelsen via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Property-typer:** Margin call- og stop out-niveauer kan være i procent eller indskudsvaluta afhængigt af kontoens indstillinger.
* **Trådsikkerhed:** Alle async-metoder er sikre at kalde samtidigt fra flere asyncio-tasks.

---

## 🔗 Brugseksempler

### 1) Hent kontoens saldo

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

### 2) Hent aktuel egenkapital

```python
async def get_equity(account: MT5Account) -> float:
    """Hent kontoens aktuelle egenkapital"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Brug:
equity = await get_equity(account)
print(f"Aktuel egenkapital: ${equity:.2f}")
```

### 3) Tjek margin-niveau før handel

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Tjek om margin-niveauet er over minimumstærsklen.

    Args:
        account: MT5Account-instans
        min_level: Mindste krævede margin-niveau (%)

    Returnerer:
        True hvis margin-niveauet er tilstrækkeligt

    Raises:
        ValueError: Hvis margin-niveauet er under minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin-niveau: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin-niveau {margin_level:.2f}% er under minimum {min_level:.2f}%"
        )

    return True

# Brug:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Sikkert at handle")
except ValueError as e:
    print(f"[FEJL] Kan ikke handle: {e}")
```

### 4) Hent fri margin

```python
async def get_free_margin(account: MT5Account) -> float:
    """Hent tilgængelig fri margin"""
    # Ingen deadline - bruger standard-timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Brug:
free_margin = await get_free_margin(account)
print(f"Fri margin: ${free_margin:.2f}")
```

### 5) Overvåg flydende fortjeneste/tab

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Overvåg flydende P/L hvert N sekund"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Flydende P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Fejl: {e}")

        await asyncio.sleep(interval)

# Brug:
# await monitor_profit(account, interval=5.0)  # Opdatér hvert 5. sekund
```

### 6) Tjek flere egenskaber sekventielt

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Hent omfattende margin-information"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hent anvendt margin
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Hent fri margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Hent margin-niveau
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Brug:
info = await get_margin_info(account)
print(f"Margin-info:")
print(f"  Anvendt: ${info.used_margin:.2f}")
print(f"  Fri: ${info.free_margin:.2f}")
print(f"  Niveau: {info.margin_level:.2f}%")

# Bemærk: For bedre ydeevne, brug account_summary() i stedet
# for at hente alle egenskaber i ét kald
```

### 7) Med cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Hent saldo med understøttelse af annullering"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operation annulleret")
        raise

# Brug:
cancel_event = asyncio.Event()

# Start operation
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Annullér efter 1 sekund
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Annulleret af brugeren")
```

---

## 🔧 Almindelige mønstre

### Sikkert handelstjek

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Tjek om kontoen har nok fri margin til at handle.

    Args:
        account: MT5Account-instans
        required_margin: Krævet margin til handlen

    Returnerer:
        True hvis der er tilstrækkelig margin til rådighed
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[FEJL] Utilstrækkelig margin: skal bruge ${required_margin:.2f}, har ${free_margin:.2f}")
        return False

    print(f"[OK] Tilstrækkelig margin: ${free_margin:.2f} til rådighed")
    return True
```

### Advarselssystem for margin-niveau

```python
async def check_margin_warning(account: MT5Account):
    """Tjek margin-niveau og advar, hvis det er for lavt"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[KRITISK] Margin-niveau {level:.2f}% - Stop out nært forestående!")
    elif level < 200:
        print(f"[ADVARSEL] Margin-niveau {level:.2f}% - Margin call-zone")
    elif level < 500:
        print(f"[FORSIGTIG] Margin-niveau {level:.2f}% - Overvåg nøje")
    else:
        print(f"[OK] Margin-niveau {level:.2f}%")
```

### Tjek af kontoens tilstand

```python
async def check_account_health(account: MT5Account):
    """Omfattende tjek af kontoens tilstand"""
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

    print(f"Rapport om kontoens tilstand:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")
    print(f"  Flydende P/L: ${profit:+.2f}")
    print(f"  Margin-niveau: {margin_level:.2f}%")

    # Sundhedsscore
    if margin_level > 500 and equity >= balance:
        print("  Status: [SUND]")
    elif margin_level > 200:
        print("  Status: [MODERAT]")
    else:
        print("  Status: [RISIKABEL]")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaber i ét kald (ANBEFALET)
* [account_info_integer](./account_info_integer.md) - Hent bestemte heltals-kontoegenskaber
* [account_info_string](./account_info_string.md) - Hent bestemte streng-kontoegenskaber
