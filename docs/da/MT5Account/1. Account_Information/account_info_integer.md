# Hentning af heltals-kontoegenskaber

> **Anmodning:** en bestemt kontoegenskab af typen integer fra **MT5**-terminalen ved hjælp af en property-identifikator.

**API-information:**

* **Lavniveau-API:** `MT5Account.account_info_integer(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoInteger` (defineret i `mt5-term-api-account-information.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.AccountInformation`
* **Metode:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Lavniveau-klient (genereret):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Kun det væsentlige

* **Hvad det er.** Hent en bestemt kontoegenskab af typen integer efter ID (login, gearing, handelstilstand osv.).
* **Hvorfor du har brug for det.** Hent individuelle kontoindstillinger uden at hente alle data. Nyttigt til konfigurationstjek.
* **Hvornår du skal bruge det.** Brug `account_summary()` til flere egenskaber. Brug denne metode til forespørgsler på en enkelt egenskab.

---

## 🎯 Formål

Brug den til at forespørge på bestemte heltals-kontoegenskaber:

* Hent kontoens login-nummer
* Tjek kontoens gearing
* Verificér handelstilladelser (handel tilladt, expert tilladt)
* Tjek kontoens handelstilstand (demo/real/contest)
* Hent grænsen for maksimalt antal afventende ordrer
* Verificér marginberegningstilstand
* Tjek indstillinger for FIFO-lukning og hedging

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**-> [account_info_integer - Sådan virker det](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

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

**Anmodningsbesked:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Svarbesked:**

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

## 🔽 Input

| Parameter     | Type                              | Beskrivelse                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Property-identifikator, der angiver, hvilken egenskab der skal hentes |
| `deadline`    | `datetime` (valgfri)              | Deadline for gRPC-kaldet (UTC-datetime)                |
| `cancellation_event` | `asyncio.Event` (valgfri)  | Event til at annullere operationen                      |

**Deadline-muligheder:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (anbefales)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Med cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Ingen deadline (bruger standard-timeout, hvis konfigureret)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Output

| Felt              | Type    | Python-type | Beskrivelse                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Værdien af den forespurgte kontoegenskab         |

**Returværdi:** Metoden returnerer direkte en `int` (udtrukket fra `AccountInfoIntegerData.requested_value`).

---

## 🧱 Relaterede enums (fra proto)

> **Bemærk:** Tabellerne viser forenklede konstantnavne for læsbarhedens skyld.
> I Python-kode kan du bruge enten den fulde eller den korte form:
>
> **Fuldt format:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Kort format:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Begge former er gyldige i Python-protobuf. Vi anbefaler det **korte format** for enkelhedens skyld.

### `AccountInfoIntegerPropertyType`

Defineret i `mt5-term-api-account-information.proto`.

| Konstant | Værdi | Beskrivelse |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Kontonummer |
| `ACCOUNT_TRADE_MODE` | 1 | Kontoens handelstilstand (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Kontoens gearing |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maksimalt tilladte antal aktive afventende ordrer |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Tilstand for fastsættelse af den mindst tilladte margin |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handel tilladt for den aktuelle konto |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handel tilladt for en Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Marginberegningstilstand |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Antal cifre efter decimaltegnet for kontoens valuta |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flag om, at en position kun kan lukkes efter FIFO-reglen |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging er tilladt |

**Brug i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Tilgå konstanter direkte
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# eller brug det fulde enum-navn
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Bemærkninger & tips

* **Automatisk genoprettelse af forbindelsen:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genoprettelse af forbindelsen via `execute_with_reconnect`.
* **Standard-timeout:** Hvis `deadline` er `None`, venter metoden i det uendelige (eller indtil server-timeout).
* **Foretræk account_summary:** Til flere egenskaber bør du bruge `account_summary()` i stedet for at undgå flere round-trips.
* **Forbindelse påkrævet:** Du skal kalde `connect_by_host_port()` eller `connect_by_server_name()`, før du bruger denne metode.
* **Boolske værdier:** Egenskaber som `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` returnerer 1 (true) eller 0 (false).
* **Trådsikkerhed:** Alle async-metoder er sikre at kalde samtidigt fra flere asyncio-tasks.
* **UUID-håndtering:** Terminalinstansens UUID genereres automatisk af serveren, hvis den ikke angives.
  For eksplicit kontrol (f.eks. i streaming-scenarier) kan du sende `id_=uuid4()` til konstruktøren.

---

## 🔗 Brugseksempler

### 1) Hent kontoens gearing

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

        # Hent gearing
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Kontoens gearing: 1:{leverage}")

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

# Brug:
login = await get_account_login(account)
print(f"Kontoens login: {login}")
```

### 3) Tjek om handel er tilladt

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Tjek om handel er tilladt for denne konto.

    Returnerer:
        True hvis handel er tilladt, ellers False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Returnerer 1 (true) eller 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handel er tilladt")
    else:
        print("[FEJL] Handel er deaktiveret")

    return is_allowed

# Brug:
if await is_trading_allowed(account):
    # Placer ordrer
    pass
else:
    print("Kan ikke handle på denne konto")
```

### 4) Tjek Expert Advisor-tilladelser

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Tjek om Expert Advisors har lov til at handle"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Brug:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors kan handle")
else:
    print("[FEJL] Expert Advisors er deaktiveret")
```

### 5) Hent grænsen for maksimalt antal afventende ordrer

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Hent maksimalt tilladte antal afventende ordrer"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Brug:
max_orders = await get_max_pending_orders(account)
print(f"Maksimalt antal afventende ordrer: {max_orders}")

if max_orders == 0:
    print("[ADVARSEL] Ingen grænse for afventende ordrer (eller ubegrænset)")
```

### 6) Tjek kontotype (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Hent kontoens handelstilstand.

    Returnerer:
        "DEMO", "CONTEST" eller "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Oversæt til læsbare navne
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Kontotype: {mode_name}")

    return mode_name

# Brug:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[ADVARSEL] Kører på demokonto")
elif account_type == "REAL":
    print("[KRITISK] Kører på rigtig konto - vær forsigtig!")
```

### 7) Tjek hedging-indstillinger

```python
async def check_hedging_settings(account: MT5Account):
    """Tjek om hedging og FIFO-lukning er aktiveret"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tjek om hedging er tilladt
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Tjek FIFO-lukningsreglen
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging-indstillinger:")
    print(f"  Hedging tilladt: {'Ja' if hedge_allowed else 'Nej'}")
    print(f"  FIFO-lukning: {'Aktiveret' if fifo_close else 'Deaktiveret'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Brug:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Kan åbne modsatte positioner på samme symbol")
else:
    print("[INFO] Kan ikke hedge - kun netting-tilstand")
```

---

## Almindelige mønstre

### Validering før handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Validér, at kontoen er klar til handel.

    Returnerer:
        True hvis kontoen er klar til at handle
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tjek at handel er tilladt
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[FEJL] Handel er deaktiveret på denne konto")
        return False

    # Tjek at gearingen er rimelig
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[FEJL] Ugyldig gearingsindstilling")
        return False

    print(f"[OK] Konto klar til handel (Gearing: 1:{leverage})")
    return True
```

### Kontotype-tjekker

```python
async def require_demo_account(account: MT5Account):
    """Sikr, at vi kører på en demokonto (sikkerhedstjek)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[KRITISK] Dette script kræver en DEMO-konto! Aktuel tilstand: {trade_mode}"
        )

    print("[OK] Bekræftet: Kører på DEMO-konto")
```

---

## 📚 Se også

* [account_summary](./account_summary.md) - Hent alle kontoegenskaber i ét kald (ANBEFALET)
* [account_info_double](./account_info_double.md) - Hent bestemte double-kontoegenskaber
* [account_info_string](./account_info_string.md) - Hent bestemte streng-kontoegenskaber
