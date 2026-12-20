# Számla szöveges tulajdonságok lekérése

> **Kérés:** egy konkrét szöveges (string) számlatulajdonság az **MT5** termináltól tulajdonság-azonosító alapján.

**API információk:**

* **Alacsony szintű API:** `MT5Account.account_info_string(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountInformation`
* **Proto definíció:** `AccountInfoString` (definiálva: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Alacsony szintű kliens (generált):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egy konkrét szöveges számlatulajdonság lekérése ID alapján (név, szerver, pénznem, bróker).
* **Miért kell.** Egyedi szöveges mezők anélkül, hogy minden adatot lehúznál. Naplózáshoz és konfigurációhoz praktikus.
* **Mikor használd.** Több tulajdonsághoz `account_summary()`. Egyetlen értékhez ez a metódus.

---

## 🎯 Cél

Konkrét szöveges számlatulajdonságok lekérdezésére:

* Számlatulajdonos neve
* Kereskedési szerver neve
* Számla pénzneme (USD, EUR stb.)
* Bróker / cég neve
* Szerverkapcsolat ellenőrzése
* Számlarészletek naplózása

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [account_info_string – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_string_HOW.md)**

---

## Metódus szignatúra

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Kérés üzenet:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Válasz üzenet:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Bemenet

| Paraméter     | Típus                              | Leírás                                             |
| ------------- | ---------------------------------- | -------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Melyik tulajdonságot kéred le |
| `deadline`    | `datetime` (opcionális)            | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény           |

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline-dal (ajánlott)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Megszakítási eseménnyel
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Deadline nélkül (alap timeout, ha be van állítva)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Kimenet

| Mező             | Típus     | Python típus | Leírás                                      |
| ---------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | A kért számlatulajdonság értéke      |

**Visszatérési érték:** A metódus közvetlenül `str`-t ad vissza (`AccountInfoStringData.requested_value` kinyerve).

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban a teljes enum útvonalat érdemes használni a típusbiztonság és az áttekinthetőség miatt:
>
> **Ajánlott:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Szintén érvényes:** `account_info_pb2.ACCOUNT_CURRENCY` (közvetlen elérés)
>
> Az **ajánlott formátum** jobb IDE-támogatást ad, és elkerüli a különböző tulajdonságtípusok közti összekeverést.

### `AccountInfoStringPropertyType`

Definiálva: `mt5-term-api-account-information.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Ügyfél neve |
| `ACCOUNT_SERVER` | 1 | Kereskedési szerver neve |
| `ACCOUNT_CURRENCY` | 2 | Számla pénzneme (USD, EUR stb.) |
| `ACCOUNT_COMPANY` | 3 | A számlát kiszolgáló cég neve |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Ajánlott: teljes enum osztály útvonal
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Szintén érvényes: közvetlen elérés (kevésbé egyértelmű)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Megjegyzések és tippek

* **Előnyben `account_summary`:** Több tulajdonsághoz használd az `account_summary()`-t, ne több külön hívást.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Pénznem formátum:** 3 betűs kód (USD, EUR, GBP stb.).

---

## 🔗 Használati példák

### 1) Számla pénzneme

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # Pénznem
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Account Currency: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Számlatulajdonos neve

```python
async def get_account_name(account: MT5Account) -> str:
    """Számlatulajdonos neve"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Használat:
name = await get_account_name(account)
print(f"Account Name: {name}")
```

### 3) Kereskedési szerver neve

```python
async def get_server_name(account: MT5Account) -> str:
    """Kereskedési szerver neve"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Használat:
server = await get_server_name(account)
print(f"Trading Server: {server}")
```

### 4) Bróker / cég neve

```python
async def get_broker_name(account: MT5Account) -> str:
    """Bróker / cég neve"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Használat:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Számlarészletek naplózása

```python
async def log_account_details(account: MT5Account):
    """Minden szöveges számlatulajdonság naplózása"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Minden szöveges mező
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Részletek
    print(f"=" * 50)
    print(f"Account Details:")
    print(f"  Owner: {name}")
    print(f"  Server: {server}")
    print(f"  Currency: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Használat:
await log_account_details(account)
```

### 6) Szerverkapcsolat ellenőrzése

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Ellenőrzi, hogy a várt szerverhez csatlakoztunk-e.

    Args:
        account: MT5Account példány
        expected_server: Elvárt szervernév

    Returns:
        True, ha a helyes szerveren vagyunk
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True

# Használat:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Wrong server!")
```

### 7) Formázás a pénznem alapján

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Egyenleg formázása a számla pénznemének szimbólumával.

    Args:
        account: MT5Account példány
        balance: Egyenleg összege

    Returns:
        Formázott egyenleg szöveg
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Pénznemkód → szimbólum
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formázás pénznem szerint
    if currency == "JPY":
        # JPY: nincs tizedes
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Használat:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Balance: {formatted}")  # Output: Balance: $10000.50
```

### 8) Munkamenet fejléc generálása

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Munkamenet adatok naplózáshoz"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Minden szöveges mező
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Használat:
session = await get_session_info(account)
print(f"Session started: {session.timestamp}")
print(f"Account: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Currency: {session.currency}")
```

---

## 🔧 Gyakori minták

### Számla azonosító

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Egyedi számlaazonosító naplózáshoz.

    Returns:
        Azonosító: "név@szerver (bróker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Használat:
account_id = await get_account_identifier(account)
print(f"Trading as: {account_id}")
# Output: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Pénznem validátor

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Ellenőrzi, hogy a számla pénzneme engedélyezett-e.

    Args:
        account: MT5Account példány
        allowed_currencies: Engedélyezett pénznemkódok (pl. ["USD", "EUR"])

    Returns:
        True, ha a pénznem engedélyezett
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Currency {currency} not allowed. Allowed: {allowed_currencies}")
        return False

    print(f"[OK] Currency {currency} is valid")
    return True

# Használat:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Account currency not supported")
```

### Szerverkörnyezet felismerése

```python
async def get_environment(account: MT5Account) -> str:
    """
    Környezet (éles/demo) a szervernév alapján.

    Returns:
        "PRODUCTION", "DEMO" vagy "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Használat:
env = await get_environment(account)
print(f"Environment: {env}")

if env == "PRODUCTION":
    print("[WARNING] Trading on PRODUCTION server!")
```

---

## 📚 Lásd még

* [account_summary](./account_summary.md) – teljes számla egy hívásban (AJÁNLOTT)
* [account_info_double](./account_info_double.md) – konkrét double számlatulajdonságok
* [account_info_integer](./account_info_integer.md) – konkrét egész számú számlatulajdonságok