# Double-eigenschappen van de account ophalen

> **Verzoek:** een specifieke account-eigenschap van het type double uit de **MT5**-terminal met behulp van de eigenschapsidentificatie.

**API-informatie:**

* **Low-level API:** `MT5Account.account_info_double(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.AccountInformation`
* **Proto-definitie:** `AccountInfoDouble` (gedefinieerd in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Methode:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Low-level client (gegenereerd):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Alleen het essentiële

* **Wat het is.** Haal een specifieke account-eigenschap van het type double op via de ID (saldo, equity, marge, enz.).
* **Waarom je het nodig hebt.** Haal afzonderlijke accountgegevens op zonder alle gegevens op te halen. Handig voor gerichte controles.
* **Wanneer te gebruiken.** Gebruik `account_summary()` voor meerdere eigenschappen. Gebruik deze methode voor het opvragen van één eigenschap.

---

## 🎯 Doel

Gebruik het om specifieke numerieke account-eigenschappen op te vragen:

* Controleer het accountsaldo vóór het handelen
* Bewaak het margegebruik en het margeniveau
* Controleer de beschikbaarheid van vrije marge
* Volg de zwevende winst/verlies
* Bewaak de margin call- en stop out-niveaus

---

## 📚 Tutorial

Voor een gedetailleerde uitleg regel voor regel met voorbeelden, zie:
**-> [account_info_double - Hoe het werkt](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Methodehandtekening

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Verzoekbericht:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Antwoordbericht:**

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

## 🔽 Invoer

| Parameter     | Type                              | Beschrijving                                            |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Eigenschapsidentificatie die aangeeft welke eigenschap moet worden opgehaald |
| `deadline`    | `datetime` (optioneel)            | Deadline voor de gRPC-aanroep (UTC-datetime)          |
| `cancellation_event` | `asyncio.Event` (optioneel) | Gebeurtenis om de operatie te annuleren                 |

**Deadline-opties:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Met deadline (aanbevolen)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Met annuleringsgebeurtenis
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Later: cancel_event.set()

# 3. Zonder deadline (gebruikt de standaard timeout indien geconfigureerd)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Uitvoer

| Veld              | Type      | Python-type | Beschrijving                                     |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | De waarde van de opgevraagde account-eigenschap  |

**Retourwaarde:** De methode geeft direct een `float` terug (geëxtraheerd uit `AccountInfoDoubleData.requested_value`).

---

## 🧱 Gerelateerde enums (uit proto)

> **💡 Opmerking:** De tabellen tonen vereenvoudigde constantennamen voor de leesbaarheid.
> In Python-code kun je zowel de volledige als de verkorte vorm gebruiken:
>
> **Volledige notatie:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Verkorte notatie:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Beide vormen zijn geldig in Python-protobuf. We raden de **verkorte notatie** aan vanwege de eenvoud.

### `AccountInfoDoublePropertyType`

Gedefinieerd in `mt5-term-api-account-information.proto`.

| Constante | Waarde | Beschrijving |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Accountsaldo in de stortingsvaluta |
| `ACCOUNT_CREDIT` | 1 | Accountkrediet in de stortingsvaluta |
| `ACCOUNT_PROFIT` | 2 | Huidige winst van een account in de stortingsvaluta |
| `ACCOUNT_EQUITY` | 3 | Equity van de account in de stortingsvaluta |
| `ACCOUNT_MARGIN` | 4 | Gebruikte marge van de account in de stortingsvaluta |
| `ACCOUNT_MARGIN_FREE` | 5 | Vrije marge van een account in de stortingsvaluta |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Margeniveau van de account in procenten |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call-niveau (in % of stortingsvaluta) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Stop out-niveau van de marge (in % of stortingsvaluta) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initiële marge (gereserveerd voor openstaande orders) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Onderhoudsmarge (minimale gereserveerde equity) |
| `ACCOUNT_ASSETS` | 11 | Huidige activa van een account |
| `ACCOUNT_LIABILITIES` | 12 | Huidige passiva op een account |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Huidig geblokkeerd commissiebedrag |

**Gebruik in Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Constanten direct benaderen
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# of gebruik de volledige enum-naam
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Opmerkingen en tips

* **Automatische herverbinding:** Alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Standaard timeout:** Als `deadline` `None` is, wacht de methode voor onbepaalde tijd (of totdat de server-timeout verstrijkt).
* **Eigenschapstypen:** Margin call- en stop out-niveaus kunnen worden uitgedrukt in procenten of in de stortingsvaluta, afhankelijk van de accountinstellingen.
* **Thread-veiligheid:** Alle async-methoden kunnen veilig gelijktijdig worden aangeroepen vanuit meerdere asyncio-taken.

---

## 🔗 Gebruiksvoorbeelden

### 1) Het accountsaldo ophalen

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

        # Saldo ophalen
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Accountsaldo: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) De huidige equity ophalen

```python
async def get_equity(account: MT5Account) -> float:
    """De huidige equity van de account ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Gebruik:
equity = await get_equity(account)
print(f"Huidige equity: ${equity:.2f}")
```

### 3) Het margeniveau controleren vóór het handelen

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Controleert of het margeniveau boven de minimumdrempel ligt.

    Argumenten:
        account: MT5Account-instantie
        min_level: Minimaal vereist margeniveau (%)

    Retourneert:
        True als het margeniveau voldoende is

    Veroorzaakt:
        ValueError: Als het margeniveau onder het minimum ligt
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margeniveau: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margeniveau {margin_level:.2f}% ligt onder het minimum {min_level:.2f}%"
        )

    return True

# Gebruik:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Veilig om te handelen")
except ValueError as e:
    print(f"[ERROR] Kan niet handelen: {e}")
```

### 4) De vrije marge ophalen

```python
async def get_free_margin(account: MT5Account) -> float:
    """De beschikbare vrije marge ophalen"""
    # Geen deadline - gebruikt de standaard timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Gebruik:
free_margin = await get_free_margin(account)
print(f"Vrije marge: ${free_margin:.2f}")
```

### 5) De zwevende winst/verlies bewaken

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """De zwevende P/L elke N seconden bewaken"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Zwevende P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Fout: {e}")

        await asyncio.sleep(interval)

# Gebruik:
# await monitor_profit(account, interval=5.0)  # Elke 5 seconden bijwerken
```

### 6) Meerdere eigenschappen opeenvolgend controleren

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Volledige marge-informatie ophalen"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Gebruikte marge ophalen
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Vrije marge ophalen
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Margeniveau ophalen
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Gebruik:
info = await get_margin_info(account)
print(f"Marge-info:")
print(f"  Gebruikt: ${info.used_margin:.2f}")
print(f"  Vrij: ${info.free_margin:.2f}")
print(f"  Niveau: {info.margin_level:.2f}%")

# Opmerking: Gebruik voor betere prestaties account_summary()
# om alle eigenschappen in één aanroep op te halen
```

### 7) Met annuleringsgebeurtenis

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Saldo ophalen met ondersteuning voor annulering"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operatie geannuleerd")
        raise

# Gebruik:
cancel_event = asyncio.Event()

# Operatie starten
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Annuleren na 1 seconde
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Geannuleerd door de gebruiker")
```

---

## 🔧 Veelvoorkomende patronen

### Veilige handelscontrole

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Controleert of de account genoeg vrije marge heeft om te handelen.

    Argumenten:
        account: MT5Account-instantie
        required_margin: Vereiste marge voor de trade

    Retourneert:
        True als er voldoende marge beschikbaar is
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Onvoldoende marge: nodig ${required_margin:.2f}, beschikbaar ${free_margin:.2f}")
        return False

    print(f"[OK] Voldoende marge: ${free_margin:.2f} beschikbaar")
    return True
```

### Waarschuwingssysteem voor margeniveau

```python
async def check_margin_warning(account: MT5Account):
    """Het margeniveau controleren en waarschuwen als het te laag is"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margeniveau {level:.2f}% - Stop out dreigt!")
    elif level < 200:
        print(f"[WARNING] Margeniveau {level:.2f}% - Margin call-zone")
    elif level < 500:
        print(f"[CAUTION] Margeniveau {level:.2f}% - Nauwlettend bewaken")
    else:
        print(f"[OK] Margeniveau {level:.2f}%")
```

### Accountgezondheidscontrole

```python
async def check_account_health(account: MT5Account):
    """Volledige controle van de accountgezondheid"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Alle kritieke metrieken ophalen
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

    print(f"Rapport accountgezondheid:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Zwevende P/L: ${profit:+.2f}")
    print(f"  Margeniveau: {margin_level:.2f}%")

    # Gezondheidsscore
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Zie ook

* [account_summary](./account_summary.md) - Alle account-eigenschappen in één aanroep ophalen (AANBEVOLEN)
* [account_info_integer](./account_info_integer.md) - Specifieke geheel getal-eigenschappen van de account ophalen
* [account_info_string](./account_info_string.md) - Specifieke tekst-eigenschappen van de account ophalen
