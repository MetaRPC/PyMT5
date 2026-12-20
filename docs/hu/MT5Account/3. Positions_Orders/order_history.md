# Megbízás előzmények

> **Kérés:** megbízás előzmények megadott időtartományban, lapozással.

**API információk:**

* **Alacsony szintű API:** `MT5Account.order_history(...)` (definiálva: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC szolgáltatás:** `mt5_term_api.AccountHelper`
* **Proto definíció:** `OrderHistory` (definiálva: `mt5-term-api-account-helper.proto`)
* **Enumok ebben a metódusban:** 8 enum, összesen 66 konstans (1 bemenet, 7 kimenet)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Alacsony szintű kliens (generált):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 Lényeg röviden

* **Mi ez.** Megbízás és deal előzmények időtartományban, rendezéssel és lapozással.
* **Miért kell.** Kereskedési előzmények elemzése, statisztika, audit.
* **Mikor használd.** Megbízás előzményhez. Lezárt pozíciókhoz `positions_history()`.

---

## 🎯 Cél

Kereskedési előzményadatok lekérése:

* Korábbi megbízások és dealek dátumtartományban
* Kereskedési teljesítmény elemzése
* Profit/loss statisztikák
* Kereskedési tevékenység auditálása
* Előzmények exportja
* Lapozás nagy adathalmazoknál

---

## 📚 Oktatóanyag

Részletes, sorról sorra magyarázat példákkal:
**-> [order_history – hogyan működik](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Metódus szignatúra

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Kérés üzenet:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Válasz üzenet:**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Bemenet

| Paraméter       | Típus                                 | Leírás                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (kötelező)                | Előzmény lekérdezés kezdete (szerver idő)           |
| `to_dt`         | `datetime` (kötelező)                | Előzmény lekérdezés vége (szerver idő)             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Rendezési mód (idő vagy ticket ID szerint)           |
| `page_number`   | `int` (opcionális)                     | Lap szám lapozáshoz (alapértelmezett 0)               |
| `items_per_page`| `int` (opcionális)                     | Tétel oldalanként (alapértelmezett 0 = mind)                     |
| `deadline`      | `datetime` (opcionális)                | A gRPC hívás határideje (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (opcionális)      | Művelet megszakítására szolgáló esemény                        |

**Használat:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Utolsó 7 nap előzménye
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Kimenet – `OrdersHistoryData`

| Mező           | Típus                    | Python típus           | Leírás                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Összes rekord (minden lap)      |
| `pageNumber`    | `int32`                 | `int`                 | Aktuális lap szám                      |
| `itemsPerPage`  | `int32`                 | `int`                 | Tétel oldalanként                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Megbízás/deal előzmény rekordok    |
| `next_page_token` | `string`              | `str`                 | Következő lap kurzor (utolsónál üres) |

**Minden HistoryData tartalmazza:**

| Mező           | Típus               | Leírás                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index az eredményben                              |
| `history_order` | `OrderHistoryData` | Megbízás részletei (ha van)                        |
| `history_deal`  | `DealHistoryData`  | Deal részletei (ha van)                         |

**OrderHistoryData mezők:**

- `ticket` (uint64) – Megbízás ticket szám
- `setup_time` (Timestamp) – Megbízás feladási ideje
- `done_time` (Timestamp) – Végrehajtás ideje
- `state` (BMT5_ENUM_ORDER_STATE) – Megbízás állapot
- `price_current` (double) – Aktuális ár
- `price_open` (double) – Megbízás nyitó ára
- `stop_limit` (double) – Stop limit ár
- `stop_loss` (double) – Stop loss szint
- `take_profit` (double) – Take profit szint
- `volume_current` (double) – Aktuális volumen
- `volume_initial` (double) – Kezdeti volumen
- `magic_number` (int64) – Expert Advisor ID
- `type` (BMT5_ENUM_ORDER_TYPE) – Megbízás típus
- `time_expiration` (Timestamp) – Lejárati idő
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) – Teljesítési típus
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) – Megbízás élettartam
- `position_id` (uint64) – Pozíció ticket
- `symbol` (string) – Szimbólumnév
- `external_id` (string) – Külső ID
- `comment` (string) – Megbízás megjegyzés
- `account_login` (int64) – Számla login
- `setup_time_utc` (Timestamp) – Feladás ideje (UTC)
- `done_time_utc` (Timestamp) – Végrehajtás ideje (UTC)
- `time_expiration_utc` (Timestamp) – Lejárat ideje (UTC)

**DealHistoryData mezők:**

- `ticket` (uint64) – Deal ticket szám
- `profit` (double) – Deal profit
- `commission` (double) – Jutalék
- `fee` (double) – További díj
- `price` (double) – Deal ár
- `stop_loss` (double) – Stop loss a deal időpontjában
- `take_profit` (double) – Take profit a deal időpontjában
- `swap` (double) – Swap
- `volume` (double) – Deal volumen
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) – Belépési típus
- `time` (Timestamp) – Deal ideje
- `type` (BMT5_ENUM_DEAL_TYPE) – Deal típus
- `reason` (BMT5_ENUM_DEAL_REASON) – Deal oka
- `position_id` (uint64) – Pozíció ID
- `comment` (string) – Deal megjegyzés
- `symbol` (string) – Szimbólumnév
- `external_id` (string) – Külső ID
- `account_login` (int64) – Számla login
- `time_utc` (Timestamp) – Deal ideje (UTC)
- `order` (uint64) – A dealhez vezető megbízás ticket
- `magic` (int64) – Expert Advisor magic number

---

## 🧱 Kapcsolódó enumok (a proto-ból)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Nyitási idő szerint növekvő |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Nyitási idő szerint csökkenő |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Zárási idő szerint növekvő |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Zárási idő szerint csökkenő |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Ticket ID szerint növekvő |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Ticket ID szerint csökkenő |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Definiálva: `mt5-term-api-account-helper.proto`. Az `OrderHistoryData` állapot mezőjéhez.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Módosítás folyamatban |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Törlés folyamatban |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Állapot ellenőrzése előzményben
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"Order {item.history_order.ticket} was filled")
```

### `BMT5_ENUM_ORDER_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`. Az `OrderHistoryData` típus mezőjéhez.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Piaci Buy megbízás |
| `BMT5_ORDER_TYPE_SELL` | 1 | Piaci Sell megbízás |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit függő megbízás |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop függő megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop függő megbízás |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit függő megbízás |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit függő megbízás |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ellentétes pozícióval zárás |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy megbízások szűrése
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Buy order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Definiálva: `mt5-term-api-account-helper.proto`. Teljesítési típus az `OrderHistoryData`-ban.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Teljesítési típus ellenőrzése
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK order: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Definiálva: `mt5-term-api-account-helper.proto`. Megbízás élettartam az `OrderHistoryData`-ban.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Az aktuális kereskedési nap végéig |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Megadott dátumig |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Megadott nap végéig |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Időtípus ellenőrzése
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC order: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`. Belépési típus a `DealHistoryData`-ban.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Belépés (in) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Kilépés (out) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Fordítás |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Deal belépési típus
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Entry in deal: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Definiálva: `mt5-term-api-account-helper.proto`. Deal típus a `DealHistoryData`-ban.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Egyenleg |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Hitel |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | További terhelés |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Korrekció |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bónusz |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | További jutalék |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Napi jutalék |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Havi jutalék |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Napi ügynöki jutalék |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Havi ügynöki jutalék |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Kamat |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Törölt buy deal |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Törölt sell deal |
| `BMT5_DEAL_DIVIDEND` | 15 | Osztalék |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Franked osztalék |
| `BMT5_DEAL_TAX` | 17 | Adó |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Buy/sell dealek szűrése
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Buy deal: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Balance operation: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Definiálva: `mt5-term-api-account-helper.proto`. Deal oka a `DealHistoryData`-ban.

| Konstans | Érték | Leírás |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Kézi deal |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Mobilalkalmazásból |
| `BMT5_DEAL_REASON_WEB` | 2 | Webes felületről |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Expert Advisor (EA) |
| `BMT5_DEAL_REASON_SL` | 4 | Stop Loss miatt |
| `BMT5_DEAL_REASON_TP` | 5 | Take Profit miatt |
| `BMT5_DEAL_REASON_SO` | 6 | Stop Out miatt |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Rollover miatt |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Variation margin miatt |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Split miatt |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Vállalati esemény miatt |

**Használat:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Deal ok ellenőrzése
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Stop Loss deal: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA deal: {item.history_deal.ticket}")
```

---

## 🧩 Megjegyzések és tippek

* **Szerver idő:** A `from_dt` és `to_dt` szerver időt használ, nem UTC-t.
* **Lapozás:** Nagy adathalmaznál `page_number` és `items_per_page`. `items_per_page=0` → minden eredmény.
* **Összesített darabszám:** Az `arrayTotal` az összes lap összes rekordját mutatja.
* **Automatikus újracsatlakozás:** Beépített védelem átmeneti gRPC hibák ellen.
* **Kapcsolat szükséges:** Előbb `connect_by_host_port()` vagy `connect_by_server_name()`.
* **Szálbiztonság:** Párhuzamos asyncio hívások engedélyezettek.
* **UUID:** Szerver generálja; streameléshez explicit `id_=uuid4()`.
  
---

## 🔗 Használati példák

### 1) Utolsó 7 nap előzménye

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
        # Last 7 days
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total records: {data.arrayTotal}")
        print(f"Returned: {len(data.history_data)} records")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Deal #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Előzmények lapozással

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Minden előzmény rekord lapozással"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Page {page + 1}: {len(data.history_data)} records")

        all_records.extend(data.history_data)

        # Check if we got all records
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total records retrieved: {len(all_records)}")
    return all_records

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Összes profit időszakra

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Összes profit adott időszakra"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Mind
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Total profit ({from_dt.date()} to {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# Használat:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Mai kereskedési előzmények

```python
async def get_today_history(account: MT5Account):
    """Mai nap összes kereskedése"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nToday's trading activity:")
    print(f"Total records: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Használat:
await get_today_history(account)
```

### 5) Előzmények exportja CSV-be

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Megbízás előzmények exportja CSV fájlba"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] Exported {data.arrayTotal} records to {filename}")

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Nyerő vs vesztes kereskedések

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Nyerő és vesztes kereskedések elemzése"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nTrading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result

# Használat:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## 🔧 Gyakori minták

### Előzmények adott szimbólumhoz

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Előzmények szűrése szimbólum szerint"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Napi profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Profit naponta"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Lásd még

* [positions_history](./positions_history.md) – lezárt pozíciók előzményei
* [opened_orders](./opened_orders.md) – jelenleg nyitott megbízások és pozíciók
* [positions_total](./positions_total.md) – nyitott pozíciók száma
