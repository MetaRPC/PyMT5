# Számla double tulajdonságok lekérése

> **Kérés:** egy konkrét double típusú számlatulajdonság az **MT5** termináltól tulajdonság-azonosító alapján.

**API információk:**

* **Alacsony szintű API:** `MT5Account.account_info_double(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountInformation`
* **Proto definíció:** `AccountInfoDouble` (definiálva: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Alacsony szintű kliens (generált):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egy konkrét double típusú számlatulajdonság lekérése ID alapján (egyenleg, equity, margin stb.).
* **Miért kell.** Egyedi számlametrikák lekérése anélkül, hogy minden adatot lehúznál. Célzott ellenőrzésekhez hasznos.
* **Mikor használd.** Több tulajdonsághoz `account_summary()`. Egyetlen értékhez ez a metódus.

---

## 🎯 Cél

Konkrét numerikus számlatulajdonságok lekérdezésére:

* Egyenleg ellenőrzése kereskedés előtt
* Margin használat és margin szint monitorozása
* Szabad margin ellenőrzése
* Lebegő profit/veszteség követése
* Margin call és stop out szintek figyelése

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [account_info_double – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_double_HOW.md)**

---

## Metódus szignatúra

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Kérés üzenet:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                              | Leírás                                             |
| ------------- | ---------------------------------- | -------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Melyik tulajdonságot kéred le |
| `deadline`    | `datetime` (opcionális)            | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény           |

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline-dal (ajánlott)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Megszakítási eseménnyel
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Később: cancel_event.set()

# 3. Deadline nélkül (alap timeout, ha be van állítva)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Kimenet

| Mező             | Típus     | Python típus | Leírás                                      |
| ---------------- | --------- | ------------ | ------------------------------------------- |
| `requested_value` | `double` | `float`      | A kért számlatulajdonság értéke            |

**Visszatérési érték:** A metódus közvetlenül `float`-ot ad vissza (`AccountInfoDoubleData.requested_value` kinyerve).

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **💡 Megjegyzés:** A táblázatok egyszerűsített konstansneveket mutatnak az olvashatóságért.
> Pythonban használhatod a teljes vagy rövid formát:
>
> **Teljes formátum:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Rövid formátum:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Mindkettő érvényes Python protobuf-ban. Az egyszerűség miatt a **rövid formátumot** ajánljuk.

### `AccountInfoDoublePropertyType`

Definiálva: `mt5-term-api-account-information.proto`.

| Konstans | Érték | Leírás |
|----------|-------|--------|
| `ACCOUNT_BALANCE` | 0 | Számlaegyenleg a befizetési pénznemben |
| `ACCOUNT_CREDIT` | 1 | Számlahitel a befizetési pénznemben |
| `ACCOUNT_PROFIT` | 2 | Számla aktuális profitja a befizetési pénznemben |
| `ACCOUNT_EQUITY` | 3 | Számla equity a befizetési pénznemben |
| `ACCOUNT_MARGIN` | 4 | Használt margin a befizetési pénznemben |
| `ACCOUNT_MARGIN_FREE` | 5 | Szabad margin a befizetési pénznemben |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Margin szint százalékban |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Margin call szint (% vagy befizetési pénznem) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Margin stop out szint (% vagy befizetési pénznem) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Kezdeti margin (függő megbízásokhoz lefoglalva) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Fenntartó margin (minimum equity tartalék) |
| `ACCOUNT_ASSETS` | 11 | Számla aktuális eszközei |
| `ACCOUNT_LIABILITIES` | 12 | Számla aktuális kötelezettségei |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Aktuálisan zárolt jutalék összege |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Konstansok közvetlen elérése
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# vagy teljes enum név
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Minden `MT5Account` metódusban beépített védelem átmeneti gRPC hibák ellen, automatikus újracsatlakozással az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Tulajdonságtípusok:** A margin call és stop out szint lehet százalék vagy befizetési pénznem — számlabeállítástól függ.
* **Szálbiztonság:** Az async metódusok biztonságosan hívhatók párhuzamosan több asyncio task-ból.

---

## 🔗 Használati példák

### 1) Számlaegyenleg lekérése

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Számlapéldány létrehozása
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Először csatlakozás
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Deadline beállítása
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Egyenleg lekérése
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Account Balance: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Aktuális equity

```python
async def get_equity(account: MT5Account) -> float:
    """Aktuális számla equity lekérése"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Használat:
equity = await get_equity(account)
print(f"Current Equity: ${equity:.2f}")
```

### 3) Margin szint ellenőrzése kereskedés előtt

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Margin szint a minimum küszöb felett van-e.

    Args:
        account: MT5Account példány
        min_level: Minimum szükséges margin szint (%)

    Returns:
        True, ha elegendő a margin szint

    Raises:
        ValueError: Ha a margin szint a minimum alatt van
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# Használat:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Safe to trade")
except ValueError as e:
    print(f"[ERROR] Cannot trade: {e}")
```

### 4) Szabad margin

```python
async def get_free_margin(account: MT5Account) -> float:
    """Rendelkezésre álló szabad margin"""
    # Deadline nélkül – alap timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Használat:
free_margin = await get_free_margin(account)
print(f"Free Margin: ${free_margin:.2f}")
```

### 5) Lebegő profit/veszteség monitorozása

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Lebegő P/L figyelése N másodpercenként"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Floating P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_profit(account, interval=5.0)  # 5 másodpercenként frissít
```

### 6) Több tulajdonság sorban

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Átfogó margin információ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Használt margin
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Szabad margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Margin szint
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Használat:
info = await get_margin_info(account)
print(f"Margin Info:")
print(f"  Used: ${info.used_margin:.2f}")
print(f"  Free: ${info.free_margin:.2f}")
print(f"  Level: {info.margin_level:.2f}%")

# Megjegyzés: Jobb teljesítményhez használd az account_summary()-t
# minden tulajdonsághoz egy hívásban
```

### 7) Megszakítási eseménnyel

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Egyenleg lekérése megszakítás támogatással"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operation cancelled")
        raise

# Használat:
cancel_event = asyncio.Event()

# Művelet indítása
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Megszakítás 1 másodperc után
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Cancelled by user")
```

---

## 🔧 Gyakori minták

### Biztonságos kereskedés-ellenőrzés

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Van-e elég szabad margin a kereskedéshez.

    Args:
        account: MT5Account példány
        required_margin: A kereskedéshez szükséges margin

    Returns:
        True, ha elegendő a szabad margin
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Insufficient margin: need ${required_margin:.2f}, have ${free_margin:.2f}")
        return False

    print(f"[OK] Sufficient margin: ${free_margin:.2f} available")
    return True
```

### Margin szint figyelmeztető rendszer

```python
async def check_margin_warning(account: MT5Account):
    """Margin szint ellenőrzése és figyelmeztetés, ha túl alacsony"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Margin level {level:.2f}% - Stop out imminent!")
    elif level < 200:
        print(f"[WARNING] Margin level {level:.2f}% - Margin call zone")
    elif level < 500:
        print(f"[CAUTION] Margin level {level:.2f}% - Monitor closely")
    else:
        print(f"[OK] Margin level {level:.2f}%")
```

### Számla állapot ellenőrzése

```python
async def check_account_health(account: MT5Account):
    """Átfogó számlaállapot-ellenőrzés"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kritikus metrikák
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

    print(f"Account Health Report:")
    print(f"  Balance: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Floating P/L: ${profit:+.2f}")
    print(f"  Margin Level: {margin_level:.2f}%")

    # Állapot pontszám
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Lásd még

* [account_summary](./account_summary.md) – Minden számlatulajdonság egy hívásban (AJÁNLOTT)
* [account_info_integer](./account_info_integer.md) – Konkrét egész számú számlatulajdonságok
* [account_info_string](./account_info_string.md) – Konkrét szöveges számlatulajdonságok