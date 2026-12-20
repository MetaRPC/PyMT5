# Geheel getal-eigenschappen van de account ophalen

> **Verzoek:** een specifieke account-eigenschap van het type geheel getal uit de **MT5**-terminal met behulp van de eigenschapsidentificatie.

**API-informatie:**

* **Low-level API:** `MT5Account.account_info_integer(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountInformation`
* **Proto-definitie:** `AccountInfoInteger` (gedefinieerd in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Low-level client (gegenereerd):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal een specifieke account-eigenschap van het type geheel getal op via de ID (login, hefboom, handelsmodus, enz.).
* **Waarom je het nodig hebt.** Haal afzonderlijke accountinstellingen op zonder alle gegevens op te halen. Handig voor configuratiecontroles.
* **Wanneer te gebruiken.** Gebruik `account_summary()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke geheel getal-eigenschappen van de account op te vragen:

* Haal het loginnummer van de account op
* Controleer de hefboom van de account
* Verifieer de handelsrechten (handelen toegestaan, expert toegestaan)
* Controleer de handelsmodus van de account (demo/real/contest)
* Haal de limiet voor het maximum aantal openstaande orders op
* Verifieer de modus voor margeberekening
* Controleer de FIFO-sluiting- en hedge-instellingen

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [account_info_integer - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Methodehandtekening

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Verzoekbericht:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                              | Beschrijving                                            |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Eigenschapsidentificatie die aangeeft welke eigenschap moet worden opgehaald |
| `deadline`    | `datetime` (optioneel)            | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren                 |

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Met deadline (aanbevolen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Met annuleringsgebeurtenis
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Zonder deadline (gebruikt de standaard timeout indien geconfigureerd)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Uitvoer

| Veld              | Type    | Python-type | Beschrijving                                     |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | De waarde van de opgevraagde account-eigenschap  |

**Retourwaarde:** De methode geeft direct een `int` terug (geëxtraheerd uit `AccountInfoIntegerData.requested_value`).

---

## 🧱 Gerelateerde enums (uit proto)

> **Opmerking:** De tabellen tonen vereenvoudigde constantennamen voor de leesbaarheid.
> In Python-code kun je zowel de volledige als de verkorte vorm gebruiken:
>
> **Volledige notatie:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Verkorte notatie:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Beide vormen zijn geldig in Python-protobuf. We raden de **verkorte notatie** aan vanwege de eenvoud.

### `AccountInfoIntegerPropertyType`

Gedefinieerd in `mt5-term-api-account-information.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Accountnummer |
| `ACCOUNT_TRADE_MODE` | 1 | Handelsmodus van de account (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Hefboom van de account |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maximaal toegestane aantal actieve openstaande orders |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Modus voor het instellen van de minimaal toegestane marge |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handelen toegestaan voor de huidige account |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handelen toegestaan voor een Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Modus voor margeberekening |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Aantal cijfers achter de komma voor de accountvaluta |
| `ACCOUNT_FIFO_CLOSE` | 9 | Markering dat een positie alleen volgens de FIFO-regel kan worden gesloten |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging is toegestaan |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Constanten direct benaderen
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# of gebruik de volledige enum-naam
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Geef de voorkeur aan account_summary:** Gebruik voor meerdere eigenschappen `account_summary()` om meerdere heen-en-weer-aanroepen te voorkomen.
* **Verbinding vereist:** Je moet `connect_by_host_port()` of `connect_by_server_name()` aanroepen voordat je deze methode gebruikt.
* **Booleaanse waarden:** Eigenschappen zoals `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` geven 1 (true) of 0 (false) terug.
* **Thread-veiligheid:** Alle async-methoden kunnen veilig gelijktijdig worden aangeroepen vanuit meerdere asyncio-taken.
* **UUID-afhandeling:** Het terminalinstantie-UUID wordt automatisch door de server gegenereerd als het niet wordt opgegeven. 
  Voor expliciete controle (bijv. in streamingscenario's) geef je `id_=uuid4()` door aan de constructor.

---

## 🔗 Gebruiksvoorbeelden

### 1) De hefboom van de account ophalen

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # Hefboom ophalen
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Hefboom van de account: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Het loginnummer van de account ophalen

```python
async def get_account_login(account: MT5Account) -> int:
    """Het loginnummer van de account ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Gebruik:
login = await get_account_login(account)
print(f"Account-login: {login}")
```

### 3) Controleren of handelen is toegestaan

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Controleert of handelen is toegestaan voor deze account.

    Retourneert:
        True als handelen is toegestaan, anders False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Geeft 1 (true) of 0 (false) terug
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handelen is toegestaan")
    else:
        print("[ERROR] Handelen is uitgeschakeld")

    return is_allowed

# Gebruik:
if await is_trading_allowed(account):
    # Orders plaatsen
    pass
else:
    print("Kan niet handelen op deze account")
```

### 4) De machtigingen van de Expert Advisor controleren

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Controleren of Expert Advisors mogen handelen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Gebruik:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors kunnen handelen")
else:
    print("[ERROR] Expert Advisors zijn uitgeschakeld")
```

### 5) De limiet voor het maximum aantal openstaande orders ophalen

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Het maximaal toegestane aantal openstaande orders ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Gebruik:
max_orders = await get_max_pending_orders(account)
print(f"Maximum aantal openstaande orders: {max_orders}")

if max_orders == 0:
    print("[WARNING] Geen limiet voor openstaande orders (of onbeperkt)")
```

### 6) Het accounttype controleren (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    De handelsmodus van de account ophalen.

    Retourneert:
        "DEMO", "CONTEST" of "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Toewijzen aan leesbare namen
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Accounttype: {mode_name}")

    return mode_name

# Gebruik:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Wordt uitgevoerd op een demo-account")
elif account_type == "REAL":
    print("[CRITICAL] Wordt uitgevoerd op een echte account - wees voorzichtig!")
```

### 7) De hedge-instellingen controleren

```python
async def check_hedging_settings(account: MT5Account):
    """Controleren of hedging en FIFO-sluiting zijn ingeschakeld"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controleren of hedging is toegestaan
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # De FIFO-sluitingsregel controleren
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedge-instellingen:")
    print(f"  Hedging toegestaan: {'Ja' if hedge_allowed else 'Nee'}")
    print(f"  FIFO-sluiting: {'Ingeschakeld' if fifo_close else 'Uitgeschakeld'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Gebruik:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Kan tegengestelde posities openen op hetzelfde symbool")
else:
    print("[INFO] Hedging niet mogelijk - alleen netting-modus")
```

---

## Veelvoorkomende patronen

### Validatie vóór de handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Valideert of de account klaar is om te handelen.

    Retourneert:
        True als de account klaar is om te handelen
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Controleren of handelen is toegestaan
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handelen is uitgeschakeld op deze account")
        return False

    # Controleren of de hefboom redelijk is
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ongeldige hefboominstelling")
        return False

    print(f"[OK] Account klaar om te handelen (Hefboom: 1:{leverage})")
    return True
```

### Accounttypecontrole

```python
async def require_demo_account(account: MT5Account):
    """Zorg ervoor dat we worden uitgevoerd op een demo-account (veiligheidscontrole)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Dit script vereist een DEMO-account! Huidige modus: {trade_mode}"
        )

    print("[OK] Bevestigd: wordt uitgevoerd op een DEMO-account")
```

---

## 📚 Zie ook

* [account_summary](./account_summary.md) - Alle account-eigenschappen in één aanroep ophalen (AANBEVOLEN)
* [account_info_double](./account_info_double.md) - Specifieke double-eigenschappen van de account ophalen
* [account_info_string](./account_info_string.md) - Specifieke tekst-eigenschappen van de account ophalen
