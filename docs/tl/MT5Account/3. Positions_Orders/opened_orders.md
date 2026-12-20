# Kunin ang Kasalukuyang Bukas na Order at Posisyon

> **Request:** buong snapshot ng lahat ng kasalukuyang bukas na order at posisyon na may kumpletong detalye.

**Impormasyon sa API:**

* **Low-level API:** `MT5Account.opened_orders(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Definisyon ng Proto:** `OpenedOrders` (tinukoy sa `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Low-level client (generated):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Ang mahalaga lang

* **Ano ito.** Kunin ang komprehensibong detalye ng lahat ng pending order at bukas na posisyon.
* **Bakit mo kailangan ito.** Buong larawan ng kasalukuyang kalagayan ng trading na may kumpletong detalye ng order/posisyon.
* **Kailan gamitin.** Para sa buong detalye. `positions_total()` para sa bilang lang; `opened_orders_tickets()` para sa ticket ID lang.

---

## 🎯 Layunin

Gamitin para makuha ang detalyadong impormasyon tungkol sa kasalukuyang order at posisyon:

* Kunin ang lahat ng pending order (Buy Limit, Sell Stop, atbp.)
* Kunin ang lahat ng bukas na posisyon (Buy/Sell na may P/L)
* Subaybayan ang kasalukuyang kalagayan ng trading
* Ipatupad ang logic ng pamamahala ng posisyon
* Ipakita ang kasalukuyang order/posisyon sa UI
* Kalkulahin ang kabuuang exposure

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**-> [opened_orders - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Method signature

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Request message:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Reply message:**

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

## 🔽 Input

| Parameter     | Type                              | Paglalarawan                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sort mode para sa order (ayon sa oras o ticket ID) |
| `deadline`    | `datetime` (opsyonal)             | Deadline para sa gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opsyonal) | Event para kanselahin ang operasyon                    |

**Mga opsyon sa deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# With sort mode and deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Default sort (by open time ascending)
data = await account.opened_orders()
```

---

## ⬆️ Output - `OpenedOrdersData`

| Field             | Type                        | Python Type               | Paglalarawan                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | List ng pending order                   |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | List ng bukas na posisyon                   |

**Return value:** Nagbabalik ang method ng object na `OpenedOrdersData` na maa-access ang parehong list bilang attribute.

### `OpenedOrderInfo` (item ng `opened_orders`) — pending order

| Field                  | Type                          | Paglalarawan                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Zero-based index in the result list                    |
| `ticket`               | `uint64`                      | Order ticket (unique id)                               |
| `price_current`        | `double`                      | Current market price                                   |
| `price_open`           | `double`                      | Requested/open price of the order                      |
| `stop_limit`           | `double`                      | Stop-limit trigger price                               |
| `stop_loss`            | `double`                      | Stop Loss price                                        |
| `take_profit`          | `double`                      | Take Profit price                                      |
| `volume_current`       | `double`                      | Remaining (unfilled) volume in lots                    |
| `volume_initial`       | `double`                      | Initial volume in lots                                 |
| `magic_number`         | `int64`                       | Expert Advisor magic number                            |
| `reason`               | `int32`                       | Order creation reason code                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Order type (buy/sell/limit/stop/…)                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Order state (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | Expiration time (server time)                          |
| `time_setup`           | `Timestamp`                   | Placement time (server time)                           |
| `time_done`            | `Timestamp`                   | Execution/cancellation time (server time)              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Filling policy                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Expiration policy                                      |
| `position_id`          | `int64`                       | Position id this order belongs to                      |
| `position_by_id`       | `int64`                       | Opposite position id (for close-by)                    |
| `symbol`               | `string`                      | Trading symbol                                         |
| `external_id`          | `string`                      | Broker-side external id                                |
| `comment`              | `string`                      | Order comment                                          |
| `account_login`        | `int64`                       | Account login (owner)                                  |
| `time_expiration_utc`  | `Timestamp`                   | Expiration time (UTC)                                  |
| `time_setup_utc`       | `Timestamp`                   | Placement time (UTC)                                   |
| `time_done_utc`        | `Timestamp`                   | Execution/cancellation time (UTC)                      |

### `PositionInfo` (item ng `position_infos`) — bukas na posisyon

| Field                   | Type                        | Paglalarawan                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Zero-based index in the result list         |
| `ticket`                | `uint64`                    | Position ticket (unique id)                 |
| `open_time`             | `Timestamp`                 | Position open time (server time)            |
| `volume`                | `double`                    | Position volume in lots                     |
| `price_open`            | `double`                    | Open price                                  |
| `stop_loss`             | `double`                    | Stop Loss price                             |
| `take_profit`           | `double`                    | Take Profit price                           |
| `price_current`         | `double`                    | Current market price                        |
| `swap`                  | `double`                    | Accumulated swap                            |
| `profit`                | `double`                    | Current floating profit/loss                |
| `last_update_time`      | `Timestamp`                 | Last update time (server time)              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Position type (buy/sell)                    |
| `magic_number`          | `int64`                     | Expert Advisor magic number                 |
| `identifier`            | `int64`                     | Position identifier                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Reason the position was opened              |
| `symbol`                | `string`                    | Trading symbol                              |
| `comment`               | `string`                    | Position comment                            |
| `external_id`           | `string`                    | Broker-side external id                     |
| `position_commission`   | `double`                    | Commission for the position                 |
| `account_login`         | `int64`                     | Account login (owner)                       |
| `open_time_utc`         | `Timestamp`                 | Position open time (UTC)                     |
| `last_update_time_utc`  | `Timestamp`                 | Last update time (UTC)                      |

---

## 🧱 Kaugnay na enum (mula sa proto)

> **Tandaan:** Sa Python code, puwede mong gamitin ang enum mula sa module na account_helper_pb2. Gumagamit ang method na ito ng **7 enum** na may **40 na constant**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | I-sort ayon sa open time (pinakaluma muna) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | I-sort ayon sa open time (pinakabago muna) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sort by ticket ID (ascending) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sort by ticket ID (descending) |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (for field `OpenedOrderInfo.type`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy order (long position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell order (short position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit pending order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit pending order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop pending order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop pending order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order to close by opposite position |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order type
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (for field `OpenedOrderInfo.state`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order checked, but not yet accepted by broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order accepted |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order canceled by client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order partially executed |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order fully executed |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order rejected |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order expired |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Order is being registered (placing to trading system) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Order is being modified (changing parameters) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Order is being deleted (deleting from trading system) |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check order state
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} is active")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (for field `OpenedOrderInfo.type_filling`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - fill completely or cancel |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fill available volume |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return execution mode |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - place order in book |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check filling type
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} uses Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (for field `OpenedOrderInfo.type_time`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (until end of day) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (until end of specified day) |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check time type
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} is GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (for field `PositionInfo.type`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy position (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell position (short) |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position type
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Long position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (for field `PositionInfo.reason`)

Tinukoy sa `mt5-term-api-account-helper.proto`.

| Constant | Value | Paglalarawan |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Position opened manually by client |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Position opened via mobile application |
| `BMT5_POSITION_REASON_WEB` | 2 | Position opened via web platform |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Position opened by Expert Advisor |
| `ORDER_REASON_SL` | 4 | Position closed by Stop Loss |
| `ORDER_REASON_TP` | 5 | Position closed by Take Profit |
| `ORDER_REASON_SO` | 6 | Position closed by Stop Out |

**Paggamit:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Check position reason
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} opened by EA")
```

---

## 🧩 Mga tala at tip

* **Awtomatikong reconnect:** Lahat ng method ng `MT5Account` ay may built-in na proteksyon laban sa pansamantalang gRPC error na may awtomatikong reconnect sa pamamagitan ng `execute_with_reconnect`.
* **Default na timeout:** Kung `deadline` ay `None`, maghihintay ang method nang walang hanggan (o hanggang sa timeout ng server).
* **Dalawang hiwalay na list:** Nasa hiwalay na list ang order at posisyon — suriin ang pareho.
* **Kailangan ng koneksyon:** Dapat munang tawagin ang `connect_by_host_port()` o `connect_by_server_name()` bago gamitin ang method na ito.
* **Buong detalye:** Ibinabalik ng method na ito ang kumpletong impormasyon ng order/posisyon — gamitin ang `opened_orders_tickets()` para sa mas magaang payload.
* **Thread safety:** Ligtas tawagin ang lahat ng async method nang sabay-sabay mula sa maraming asyncio task.
* **Pag-handle ng UUID:** Awtomatikong ginagawa ng server ang UUID ng terminal instance kung hindi ibinigay. Para sa eksplicitong kontrol (hal. sa streaming), ipasa ang `id_=uuid4()` sa constructor.

---

## 🔗 Mga halimbawa ng paggamit

### 1) Get all opened orders and positions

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

        # Show positions
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Show orders
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Count orders and positions separately

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Get summary of opened orders and positions"""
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

# Usage:
summary = await get_opened_summary(account)
```

### 3) Calculate total floating P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculate total floating profit/loss from all positions"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Total floating P/L: ${total_profit:+.2f}")
    return total_profit

# Usage:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] Account in loss: ${profit:.2f}")
```

### 4) Find positions by symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Get all open positions for specific symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Found {len(positions)} position(s) for {symbol}")
    return positions

# Usage:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Display positions with details

```python
async def display_positions(account: MT5Account):
    """Display all positions with formatted output"""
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

# Usage:
await display_positions(account)
```

### 6) Monitor for new orders/positions

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in orders/positions"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Collect all current tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Detect new items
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

# Usage:
# await monitor_opened(account, interval=5.0)
```

### 7) Get positions sorted by profit

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Get positions with worst performance"""
    data = await account.opened_orders()

    # Sort by profit (worst first)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Usage:
worst = await get_worst_positions(account, limit=5)
```

### 8) Check if symbol has open position

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Check if symbol has open position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position found for {symbol}")
    else:
        print(f"[INFO] No position for {symbol}")

    return has_pos

# Usage:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Can open new EURUSD position")
```

---

## Karaniwang pattern

### Quick position lookup

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Find specific position by ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Calculate exposure by symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculate total volume per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Tingnan din

* [positions_total](./positions_total.md) - Bilang lang (mas mabilis)
* [opened_orders_tickets](./opened_orders_tickets.md) - Ticket ID lang
* [positions_history](./positions_history.md) - Makasaysayang saradong posisyon
* [order_history](./order_history.md) - Get historical orders
