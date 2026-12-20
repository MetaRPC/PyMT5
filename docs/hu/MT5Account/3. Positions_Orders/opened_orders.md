# Nyitott megbízások és pozíciók

> **Kérés:** teljes pillanatkép minden jelenleg nyitott megbízásról és pozícióról, részletes adatokkal.

**API információk:**

* **Alacsony szintű API:** `MT5Account.opened_orders(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `OpenedOrders` (definiálva: `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Minden függő megbízás és nyitott pozíció teljes részletei.
* **Miért kell.** Aktuális kereskedési állapot áttekintése megbízás/pozíció adatokkal.
* **Mikor használd.** Teljes részletekhez. Csak darabszámhoz `positions_total()`, csak tickethez `opened_orders_tickets()`.

---

## 🎯 Cél

Részletes információ a jelenlegi megbízásokról és pozíciókról:

* Összes függő megbízás (Buy Limit, Sell Stop, stb.)
* Összes nyitott pozíció (Buy/Sell P/L-lel)
* Aktuális kereskedési állapot monitorozása
* Pozíciókezelési logika
* Megbízások/pozíciók megjelenítése UI-ban
* Teljes expozíció számítása

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [opened_orders – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Metódus szignatúra

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Kérés üzenet:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Válasz üzenet:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Bemenet

| Paraméter     | Típus                              | Leírás                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Megbízások rendezési módja (idő vagy ticket ID szerint) |
| `deadline`    | `datetime` (opcionális)             | A gRPC hívás határideje (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opcionális) | Művelet megszakítására szolgáló esemény                    |

**Deadline lehetőségek:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Rendezési mód és deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Alapértelmezett rendezés (nyitási idő növekvő)
data = await account.opened_orders()
```

---

## ⬆️ Kimenet – `OpenedOrdersData`

| Mező             | Típus                        | Python típus               | Leírás                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Függő megbízások listája                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Nyitott pozíciók listája                   |

**Visszatérési érték:** `OpenedOrdersData` objektum, mindkét lista attribútumként elérhető.

### `OpenedOrderInfo` (`opened_orders` eleme) — függő megbízás

| Mező                  | Típus                          | Leírás                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nullától induló index az eredményben                    |
| `ticket`               | `uint64`                      | Megbízás ticket (egyedi ID)                               |
| `price_current`        | `double`                      | Aktuális piaci ár                                   |
| `price_open`           | `double`                      | Kért/nyitó ár                      |
| `stop_limit`           | `double`                      | Stop-limit trigger ár                               |
| `stop_loss`            | `double`                      | Stop Loss ár                                        |
| `take_profit`          | `double`                      | Take Profit ár                                      |
| `volume_current`       | `double`                      | Hátralévő (nem teljesült) volumen lotban                    |
| `volume_initial`       | `double`                      | Kezdeti volumen lotban                                 |
| `magic_number`         | `int64`                       | Expert Advisor magic number                            |
| `reason`               | `int32`                       | Megbízás létrehozási ok kód                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Megbízás típus (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Megbízás állapot                          |
| `time_expiration`      | `Timestamp`                   | Lejárati idő (szerver idő)                          |
| `time_setup`           | `Timestamp`                   | Feladás ideje (szerver idő)                           |
| `time_done`            | `Timestamp`                   | Végrehajtás/törlés ideje (szerver idő)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Teljesítési szabály                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Lejárati szabály                                      |
| `position_id`          | `int64`                       | Pozíció ID, amelyhez a megbízás tartozik                      |
| `position_by_id`       | `int64`                       | Ellentétes pozíció ID (close-by)                    |
| `symbol`               | `string`                      | Kereskedési szimbólum                                         |
| `external_id`          | `string`                      | Bróker oldali külső ID                                |
| `comment`              | `string`                      | Megbízás megjegyzés                                          |
| `account_login`        | `int64`                       | Számla login (tulajdonos)                                  |
| `time_expiration_utc`  | `Timestamp`                   | Lejárat ideje (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | Feladás ideje (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Végrehajtás/törlés ideje (UTC)                      |

### `PositionInfo` (`position_infos` eleme) — nyitott pozíció

| Mező                   | Típus                        | Leírás                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nullától induló index az eredményben         |
| `ticket`                | `uint64`                    | Pozíció ticket (egyedi ID)                 |
| `open_time`             | `Timestamp`                 | Pozíció nyitási ideje (szerver idő)            |
| `volume`                | `double`                    | Pozíció volumen lotban                     |
| `price_open`            | `double`                    | Nyitó ár                                  |
| `stop_loss`             | `double`                    | Stop Loss ár                             |
| `take_profit`           | `double`                    | Take Profit ár                           |
| `price_current`         | `double`                    | Aktuális piaci ár                        |
| `swap`                  | `double`                    | Felhalmozott swap                            |
| `profit`                | `double`                    | Aktuális lebegő profit/loss                |
| `last_update_time`      | `Timestamp`                 | Utolsó frissítés ideje (szerver idő)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Pozíció típus (buy/sell)                    |
| `magic_number`          | `int64`                     | Expert Advisor magic number                 |
| `identifier`            | `int64`                     | Pozíció azonosító                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Pozíció nyitásának oka              |
| `symbol`                | `string`                    | Kereskedési szimbólum                              |
| `comment`               | `string`                    | Pozíció megjegyzés                            |
| `external_id`           | `string`                    | Bróker oldali külső ID                     |
| `position_commission`   | `double`                    | Pozíció jutaléka                 |
| `account_login`         | `int64`                     | Számla login (tulajdonos)                       |
| `open_time_utc`         | `Timestamp`                 | Pozíció nyitási ideje (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | Utolsó frissítés ideje (UTC)                      |

---

## 🧱 Kapcsolódó enumok (a proto-ból)

> **Megjegyzés:** Pythonban az `account_helper_pb2` modul enumjai használhatók. Ez a metódus **7 enumot** használ, összesen **40 konstanssal**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Nyitási idő szerint (legrégebbi elől) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Nyitási idő szerint (legújabb elől) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Ticket ID szerint növekvő |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Ticket ID szerint csökkenő |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piaci Buy megbízás (long pozíció) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piaci Sell megbízás (short pozíció) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit függő megbízás |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop függő megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit megbízás |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ellentétes pozícióval záró megbízás |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Megbízás típus ellenőrzése
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ellenőrizve, de a bróker még nem fogadta el |
| `BMT5_ORDER_STATE_PLACED` | 1 | Megbízás elfogadva |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ügyfél által törölve |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Részben végrehajtva |
| `BMT5_ORDER_STATE_FILLED` | 4 | Teljesen végrehajtva |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Elutasítva |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Lejárt |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Regisztrálás folyamatban (kereskedési rendszerbe helyezés) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Módosítás folyamatban (paraméterek változtatása) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Törlés folyamatban |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Megbízás állapot ellenőrzése
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is active")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill – teljes teljesítés vagy törlés |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel – elérhető volumen teljesítése |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return végrehajtási mód |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel – megbízás a könyvben |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Teljesítési típus ellenőrzése
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} uses Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Nap végéig |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Megadott időpontig |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Megadott nap végéig |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Időtípus ellenőrzése
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy pozíció (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell pozíció (short) |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Pozíció típus ellenőrzése
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` mezőhöz)

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Ügyfél által kézzel nyitott pozíció |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Mobilalkalmazásból nyitva |
| `BMT5_POSITION_REASON_WEB` | 2 | Webes felületről nyitva |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor nyitotta |
| `ORDER_REASON_SL` | 4 | Stop Loss miatt zárt pozíció |
| `ORDER_REASON_TP` | 5 | Take Profit miatt zárt pozíció |
| `ORDER_REASON_SO` | 6 | Stop Out miatt zárt pozíció |

**Használat:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Pozíció nyitás okának ellenőrzése
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} opened by EA")
```

---

## 🧩 Megjegyzések és tippek

* **Automatikus újracsatlakozás:** Minden `MT5Account` metódus védelmet nyújt átmeneti gRPC hibák ellen az `execute_with_reconnect` segítségével.
* **Alapértelmezett timeout:** Ha `deadline` értéke `None`, a metódus határozatlan ideig vár (vagy a szerver timeoutjáig).
* **Két külön lista:** Megbízások és pozíciók külön listában – mindkettőt nézd.
* **Kapcsolat szükséges:** Használat előtt `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Teljes részletek:** Teljes megbízás/pozíció információ – könnyebb payloadhoz `opened_orders_tickets()`.
* **Szálbiztonság:** Az async metódusok párhuzamosan hívhatók több asyncio taskból.
* **UUID:** A terminál példány UUID-t a szerver generálja, ha nincs megadva. Streameléshez explicit `id_=uuid4()`.

---

## 🔗 Használati példák

### 1) Minden nyitott megbízás és pozíció

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Pending orders: {len(data.opened_orders)}")
        print(f"Open positions: {len(data.position_infos)}")

        # Pozíciók kiírása
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Megbízások kiírása
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Megbízások és pozíciók külön számlálása

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Összefoglaló nyitott megbízásokról és pozíciókról"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Pending orders: {summary['orders_count']}")
    print(f"[OK] Open positions: {summary['positions_count']}")
    print(f"[OK] Total: {summary['total_count']}")

    return summary

# Használat:
summary = await get_opened_summary(account)
```

### 3) Összes lebegő P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Összes lebegő profit/loss az összes pozícióból"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total floating P/L: ${total_profit:+.2f}")
    return total_profit

# Használat:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Account in loss: ${profit:.2f}")
```

### 4) Pozíciók szimbólum szerint

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Minden nyitott pozíció adott szimbólumhoz"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Found {len(positions)} position(s) for {symbol}")
    return positions

# Használat:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Pozíciók részletes megjelenítése

```python
async def display_positions(account: MT5Account):
    """Minden pozíció formázott kiírása"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] No open positions")
        return

    print(f"\n{'='*80}")
    print(f"OPEN POSITIONS ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volume':<8} {'Price':<10} {'Current':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Használat:
await display_positions(account)
```

### 6) Új megbízások/pozíciók monitorozása

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Változások a megbízásokban/pozíciókban"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Aktuális ticketek összegyűjtése
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

                # Új/zárt elemek észlelése
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] New {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Closed {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Használat:
# await monitor_opened(account, interval=5.0)
```

### 7) Pozíciók profit szerinti rendezése

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Legrosszabb teljesítményű pozíciók"""
    data = await account.opened_orders()

    # Profit szerint (legrosszabb elől)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Használat:
worst = await get_worst_positions(account, limit=5)
```

### 8) Van-e nyitott pozíció a szimbólumon

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Van-e nyitott pozíció adott szimbólumon"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position found for {symbol}")
    else:
        print(f"[INFO] No position for {symbol}")

    return has_pos

# Használat:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Can open new EURUSD position")
```

---

## 🔧 Gyakori minták

### Gyors pozíció keresés

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Konkrét pozíció ticket alapján"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Expozíció szimbólumonként

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Összes volumen szimbólumonként"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Lásd még

* [positions_total](./positions_total.md) – csak darabszám (gyorsabb)
* [opened_orders_tickets](./opened_orders_tickets.md) – csak ticket ID-k
* [positions_history](./positions_history.md) – lezárt pozíciók előzményei
* [order_history](./order_history.md) – megbízás előzmények
