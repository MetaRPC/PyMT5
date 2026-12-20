# Számla egész számú tulajdonságok lekérése

> **Kérés:** egy konkrét egész típusú számlatulajdonság az **MT5** termináltól tulajdonság-azonosító alapján.

**API információk:**

* **Alacsony szintű API:** `MT5Account.account_info_integer(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountInformation`
* **Proto definíció:** `AccountInfoInteger` (definiálva: `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Alacsony szintű kliens (generált):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Egy konkrét egész típusú számlatulajdonság lekérése ID alapján (login, tőkeáttétel, kereskedési mód stb.).
* **Miért kell.** Egyedi számlabeállítások lekérése anélkül, hogy minden adatot lehúznál. Konfiguráció-ellenőrzéshez hasznos.
* **Mikor használd.** Több tulajdonsághoz `account_summary()`. Egyetlen értékhez ez a metódus.

---

## 🎯 Cél

Konkrét egész számú számlatulajdonságok lekérdezésére:

* Számla login szám
* Tőkeáttétel ellenőrzése
* Kereskedési jogosultságok (kereskedés engedélyezve, EA engedélyezve)
* Számla kereskedési mód (demo/real/contest)
* Függő megbízások maximális száma
* Margin számítási mód
* FIFO zárás és hedging beállítások

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [account_info_integer – hogyan működik](../HOW_IT_WORK/1.%20Account_information_HOW/account_info_integer_HOW.md)**

---

## Metódus szignatúra

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Kérés üzenet:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Válasz üzenet:**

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

## 🔽 Bemenet

| Paraméter     | Típus                              | Leírás                                             |
| ------------- | ---------------------------------- | -------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Melyik tulajdonságot kéred le |
| `deadline`    | `datetime` (opcionális)            | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény           |

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Deadline-dal (ajánlott)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Megszakítási eseménnyel
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Deadline nélkül (alap timeout, ha be van állítva)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Kimenet

| Mező             | Típus   | Python típus | Leírás                                      |
| ---------------- | ------- | ------------ | ------------------------------------------- |
| `requested_value` | `int64` | `int`        | A kért számlatulajdonság értéke            |

**Visszatérési érték:** A metódus közvetlenül `int`-et ad vissza (`AccountInfoIntegerData.requested_value` kinyerve).

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** A táblázatok egyszerűsített konstansneveket mutatnak az olvashatóságért.
> Pythonban használhatod a teljes vagy rövid formát:
>
> **Teljes formátum:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Rövid formátum:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Mindkettő érvényes Python protobuf-ban. Az egyszerűség miatt a **rövid formátumot** ajánljuk.

### `AccountInfoIntegerPropertyType`

Definiálva: `mt5-term-api-account-information.proto`.

| Konstans | Érték | Leírás |
|----------|-------|--------|
| `ACCOUNT_LOGIN` | 0 | Számlaszám |
| `ACCOUNT_TRADE_MODE` | 1 | Kereskedési mód (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Tőkeáttétel |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Aktív függő megbízások maximális száma |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Minimális megengedett margin beállítási módja |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Kereskedés engedélyezve az aktuális számlán |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisor kereskedés engedélyezve |
| `ACCOUNT_MARGIN_MODE` | 7 | Margin számítási mód |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Tizedesjegyek száma a számla pénznemében |
| `ACCOUNT_FIFO_CLOSE` | 9 | Pozíció csak FIFO szabály szerint zárható |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging engedélyezett |

**Használat Pythonban:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Konstansok közvetlen elérése
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# vagy teljes enum név
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Minden `MT5Account` metódusban beépített védelem átmeneti gRPC hibák ellen az `execute_with_reconnect` révén.
* **Alap timeout:** Ha a `deadline` `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Inkább account_summary:** Több tulajdonsághoz használd az `account_summary()`-t, hogy elkerüld a többszörös körutakat.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()` hívása kell.
* **Logikai értékek:** A `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` tulajdonságok 1 (igaz) vagy 0 (hamis) értéket adnak.
* **Szálbiztonság:** Az async metódusok biztonságosan hívhatók párhuzamosan több asyncio task-ból.
* **UUID kezelés:** A terminál példány UUID-jét a szerver automatikusan generálja, ha nincs megadva. Explicit vezérléshez (pl. streamelésnél) add át az `id_=uuid4()`-et a konstruktorban.

---

## 🔗 Használati példák

### 1) Számla tőkeáttétel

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

        # Tőkeáttétel lekérése
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Account Leverage: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Számla login szám

```python
async def get_account_login(account: MT5Account) -> int:
    """Számla login szám lekérése"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Használat:
login = await get_account_login(account)
print(f"Account Login: {login}")
```

### 3) Engedélyezett-e a kereskedés

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Engedélyezett-e a kereskedés ezen a számlán.

    Returns:
        True, ha engedélyezett, különben False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (igaz) vagy 0 (hamis)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading is allowed")
    else:
        print("[ERROR] Trading is disabled")

    return is_allowed

# Használat:
if await is_trading_allowed(account):
    # Megbízások küldése
    pass
else:
    print("Cannot trade on this account")
```

### 4) Expert Advisor jogosultságok

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Engedélyezett-e az EA kereskedés"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Használat:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors can trade")
else:
    print("[ERROR] Expert Advisors are disabled")
```

### 5) Függő megbízások maximális száma

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Engedélyezett függő megbízások maximális száma"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Használat:
max_orders = await get_max_pending_orders(account)
print(f"Maximum pending orders: {max_orders}")

if max_orders == 0:
    print("[WARNING] No limit on pending orders (or unlimited)")
```

### 6) Számlatípus (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Számla kereskedési mód.

    Returns:
        "DEMO", "CONTEST" vagy "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Olvasható nevek
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Account Type: {mode_name}")

    return mode_name

# Használat:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Running on demo account")
elif account_type == "REAL":
    print("[CRITICAL] Running on real account - be careful!")
```

### 7) Hedging beállítások

```python
async def check_hedging_settings(account: MT5Account):
    """Hedging és FIFO zárás engedélyezett-e"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Hedging engedélyezve
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFO zárás szabály
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Hedging Settings:")
    print(f"  Hedging allowed: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFO close: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Használat:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Can open opposite positions on same symbol")
else:
    print("[INFO] Cannot hedge - only netting mode")
```

---

## Gyakori minták

### Kereskedés előtti validálás

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    A számla készen áll-e kereskedésre.

    Returns:
        True, ha készen áll
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Kereskedés engedélyezve
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    # Ésszerű tőkeáttétel
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

### Számlatípus ellenőrző

```python
async def require_demo_account(account: MT5Account):
    """Demo számla kötelező (biztonsági ellenőrzés)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] This script requires DEMO account! Current mode: {trade_mode}"
        )

    print("[OK] Confirmed: Running on DEMO account")
```

---

## 📚 Lásd még

* [account_summary](./account_summary.md) – Minden számlatulajdonság egy hívásban (AJÁNLOTT)
* [account_info_double](./account_info_double.md) – Konkrét double számlatulajdonságok
* [account_info_string](./account_info_string.md) – Konkrét szöveges számlatulajdonságok