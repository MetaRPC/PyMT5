# Hämta double-egenskaper för kontot

> **Begäran:** en specifik kontoegenskap av typen double från **MT5**-terminalen med hjälp av egenskapsidentifieraren.

**API-information:**

* **Lågnivå-API:** `MT5Account.account_info_double(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountInformation`
* **Proto-definition:** `AccountInfoDouble` (definierad i `mt5-term-api-account-information.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountInformation`
* **Metod:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Lågnivåklient (genererad):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta en specifik kontoegenskap av typen double via dess ID (saldo, equity, marginal, osv.).
* **Varför du behöver det.** Hämta enskilda kontomått utan att hämta alla data. Användbart för riktade kontroller.
* **När du ska använda det.** Använd `account_summary()` för flera egenskaper. Använd den här metoden för frågor om en enskild egenskap.

---

## 🎯 Syfte

Använd den för att fråga efter specifika numeriska kontoegenskaper:

* Kontrollera kontots saldo före handel
* Övervaka marginalanvändning och marginalnivå
* Verifiera tillgången på fri marginal
* Följ flytande vinst/förlust
* Övervaka margin call- och stop out-nivåer

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [account_info_double - Så fungerar det](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Metodsignatur

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Begäranmeddelande:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                               | Beskrivning                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Egenskapsidentifierare som anger vilken egenskap som ska hämtas |
| `deadline`    | `datetime` (optional)             | Deadline för gRPC-anropet (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | Event för att avbryta operationen                       |

**Deadline-alternativ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Med deadline (rekommenderas)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Med avbrytningshändelse
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Senare: cancel_event.set()

# 3. Ingen deadline (använder standard-timeout om konfigurerad)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Utdata

| Fält              | Typ       | Python-typ  | Beskrivning                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Värdet på den begärda kontoegenskapen            |

**Returvärde:** Metoden returnerar direkt `float` (extraherat från `AccountInfoDoubleData.requested_value`).

---

## 🧱 Relaterade enums (från proto)

> **💡 Obs:** Tabellerna visar förenklade konstantnamn för läsbarhet.
> I Python-kod kan du använda antingen den fullständiga eller den korta formen:
>
> **Fullständigt format:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Kort format:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Båda formerna är giltiga i Python-protobuf. Vi rekommenderar det **korta formatet** för enkelhetens skull.

### `AccountInfoDoublePropertyType`

Definierad i `mt5-term-api-account-information.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Kontots saldo i insättningsvalutan |
| `ACCOUNT_CREDIT` | 1 | Kontots kredit i insättningsvalutan |
| `ACCOUNT_PROFIT` | 2 | Kontots aktuella vinst i insättningsvalutan |
| `ACCOUNT_EQUITY` | 3 | Kontots equity i insättningsvalutan |
| `ACCOUNT_MARGIN` | 4 | Kontots använda marginal i insättningsvalutan |
| `ACCOUNT_MARGIN_FREE` | 5 | Kontots fria marginal i insättningsvalutan |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Kontots marginalnivå i procent |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call-nivå (i % eller insättningsvaluta) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Stop out-nivå för marginal (i % eller insättningsvaluta) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initial marginal (reserverad för väntande order) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Underhållsmarginal (minimum reserverad equity) |
| `ACCOUNT_ASSETS` | 11 | Kontots aktuella tillgångar |
| `ACCOUNT_LIABILITIES` | 12 | Kontots aktuella skulder |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Aktuellt blockerat provisionsbelopp |

**Användning i Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Åtkomst till konstanterna direkt
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# eller använd det fullständiga enum-namnet
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Anmärkningar & tips

* **Automatisk återanslutning:** Alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standard-timeout:** Om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout löper ut).
* **Egenskapstyper:** Margin call- och stop out-nivåer kan anges i procent eller insättningsvaluta beroende på kontoinställningarna.
* **Trådsäkerhet:** Alla asynkrona metoder är säkra att anropa samtidigt från flera asyncio-tasks.

---

## 🔗 Användningsexempel

### 1) Hämta kontots saldo

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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
        # Ange deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hämta saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Kontosaldo: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Hämta aktuellt equity

```python
async def get_equity(account: MT5Account) -> float:
    """Hämta kontots aktuella equity"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Användning:
equity = await get_equity(account)
print(f"Aktuellt Equity: ${equity:.2f}")
```

### 3) Kontrollera marginalnivån före handel

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Kontrollera om marginalnivån är över minimitröskeln.

    Argument:
        account: MT5Account-instans
        min_level: Lägsta nödvändiga marginalnivå (%)

    Returnerar:
        True om marginalnivån är tillräcklig

    Utlöser:
        ValueError: Om marginalnivån är under minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Marginalnivå: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Marginalnivån {margin_level:.2f}% är under minimum {min_level:.2f}%"
        )

    return True

# Användning:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Säkert att handla")
except ValueError as e:
    print(f"[ERROR] Kan inte handla: {e}")
```

### 4) Hämta fri marginal

```python
async def get_free_margin(account: MT5Account) -> float:
    """Hämta tillgänglig fri marginal"""
    # Ingen deadline - använder standard-timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Användning:
free_margin = await get_free_margin(account)
print(f"Fri marginal: ${free_margin:.2f}")
```

### 5) Övervaka flytande vinst/förlust

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Övervaka flytande P/L var N:e sekund"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Flytande P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_profit(account, interval=5.0)  # Uppdatera var 5:e sekund
```

### 6) Kontrollera flera egenskaper sekventiellt

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Hämta fullständig marginalinformation"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Hämta använd marginal
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Hämta fri marginal
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Hämta marginalnivå
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Användning:
info = await get_margin_info(account)
print(f"Marginalinformation:")
print(f"  Använd: ${info.used_margin:.2f}")
print(f"  Fri: ${info.free_margin:.2f}")
print(f"  Nivå: {info.margin_level:.2f}%")

# Obs: För bättre prestanda, använd account_summary() i stället
# för att hämta alla egenskaper i ett anrop
```

### 7) Med avbrytningshändelse

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Hämta saldo med stöd för avbrytning"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operationen avbröts")
        raise

# Användning:
cancel_event = asyncio.Event()

# Starta operationen
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Avbryt efter 1 sekund
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Avbruten av användaren")
```

---

## 🔧 Vanliga mönster

### Säker handelskontroll

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Kontrollera om kontot har tillräckligt med fri marginal för att handla.

    Argument:
        account: MT5Account-instans
        required_margin: Nödvändig marginal för handeln

    Returnerar:
        True om tillräcklig marginal är tillgänglig
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Otillräcklig marginal: behöver ${required_margin:.2f}, har ${free_margin:.2f}")
        return False

    print(f"[OK] Tillräcklig marginal: ${free_margin:.2f} tillgänglig")
    return True
```

### Varningssystem för marginalnivå

```python
async def check_margin_warning(account: MT5Account):
    """Kontrollera marginalnivån och varna om den är för låg"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Marginalnivå {level:.2f}% - Stop out är nära förestående!")
    elif level < 200:
        print(f"[WARNING] Marginalnivå {level:.2f}% - Margin call-zon")
    elif level < 500:
        print(f"[CAUTION] Marginalnivå {level:.2f}% - Övervaka noga")
    else:
        print(f"[OK] Marginalnivå {level:.2f}%")
```

### Kontroll av kontots hälsa

```python
async def check_account_health(account: MT5Account):
    """Fullständig kontroll av kontots hälsa"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hämta alla kritiska mått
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

    print(f"Rapport om kontots hälsa:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Flytande P/L: ${profit:+.2f}")
    print(f"  Marginalnivå: {margin_level:.2f}%")

    # Hälsopoäng
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Se även

* [account_summary](./account_summary.md) - Hämta alla kontoegenskaper i ett anrop (REKOMMENDERAS)
* [account_info_integer](./account_info_integer.md) - Hämta specifika heltals-kontoegenskaper
* [account_info_string](./account_info_string.md) - Hämta specifika sträng-kontoegenskaper
