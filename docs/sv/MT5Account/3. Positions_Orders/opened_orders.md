# Hämta för närvarande öppnade order och positioner

> **Begäran:** komplett ögonblicksbild av alla för närvarande öppnade order och positioner, med fullständiga detaljer.

**API-information:**

* **Lågnivå-API:** `MT5Account.opened_orders(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.AccountHelper`
* **Proto-definition:** `OpenedOrders` (definierad i `mt5-term-api-account-helper.proto`)

### RPC

* **Tjänst:** `mt5_term_api.AccountHelper`
* **Metod:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Lågnivåklient (genererad):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 Bara det väsentliga

* **Vad det är.** Hämta heltäckande detaljer om alla väntande order och öppna positioner.
* **Varför du behöver det.** Komplett överblick över det aktuella trading-tillståndet med fullständiga order-/positionsdetaljer.
* **När du ska använda det.** Använd detta för fullständiga detaljer. Använd `positions_total()` för enbart antal, `opened_orders_tickets()` för endast ticket-ID:n.

---

## 🎯 Syfte

Använd den för att hämta detaljerad information om aktuella order och positioner:

* Hämta alla väntande order (Buy Limit, Sell Stop osv.)
* Hämta alla öppna positioner (Buy/Sell med P/L)
* Övervaka det aktuella trading-tillståndet
* Implementera logik för positionshantering
* Visa aktuella order/positioner i gränssnittet
* Beräkna total exponering

---

## 📚 Handledning

För en detaljerad rad-för-rad-förklaring med exempel, se:
**-> [opened_orders - Hur det fungerar](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Metodsignatur

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Begäranmeddelande:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Svarsmeddelande:**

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

## 🔽 Indata

| Parameter     | Typ                               | Beskrivning                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Sorteringsläge för order (efter tid eller ticket-ID) |
| `deadline`    | `datetime` (valfri)               | Tidsgräns för gRPC-anropet (UTC-datetime)              |
| `cancellation_event` | `asyncio.Event` (valfri)   | Händelse för att avbryta operationen             |

**Deadline-alternativ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Med sorteringsläge och deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Standardsortering (efter öppningstid, stigande)
data = await account.opened_orders()
```

---

## ⬆️ Utdata - `OpenedOrdersData`

| Fält              | Typ                         | Python-typ                | Beskrivning                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Lista med väntande order                 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Lista med öppna positioner               |

**Returvärde:** metoden returnerar ett `OpenedOrdersData`-objekt med båda listorna åtkomliga som attribut.

### `OpenedOrderInfo` (element i `opened_orders`) — väntande order

| Fält                   | Typ                           | Beskrivning                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Nollbaserat index i resultatlistan                     |
| `ticket`               | `uint64`                      | Order-ticket (unikt id)                                |
| `price_current`        | `double`                      | Aktuellt marknadspris                                  |
| `price_open`           | `double`                      | Begärt/öppningspris för ordern                         |
| `stop_limit`           | `double`                      | Utlösningspris för Stop Limit                          |
| `stop_loss`            | `double`                      | Stop Loss-pris                                         |
| `take_profit`          | `double`                      | Take Profit-pris                                       |
| `volume_current`       | `double`                      | Återstående (ej fyllt) volym i lots                    |
| `volume_initial`       | `double`                      | Ursprunglig volym i lots                               |
| `magic_number`         | `int64`                       | Magic number för Expert Advisor                        |
| `reason`               | `int32`                       | Kod för orderns skapandeorsak                          |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Ordertyp (buy/sell/limit/stop/…)                       |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | Orderstatus (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | Förfallotid (servertid)                                |
| `time_setup`           | `Timestamp`                   | Placeringstid (servertid)                              |
| `time_done`            | `Timestamp`                   | Tid för utförande/avbrytande (servertid)               |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Fyllningspolicy                                        |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Förfallopolicy                                         |
| `position_id`          | `int64`                       | Positions-id som ordern tillhör                        |
| `position_by_id`       | `int64`                       | Motsatt positions-id (för close-by)                    |
| `symbol`               | `string`                      | Trading-symbol                                         |
| `external_id`          | `string`                      | Externt id på broker-sidan                             |
| `comment`              | `string`                      | Orderkommentar                                         |
| `account_login`        | `int64`                       | Kontoinloggning (ägare)                                |
| `time_expiration_utc`  | `Timestamp`                   | Förfallotid (UTC)                                      |
| `time_setup_utc`       | `Timestamp`                   | Placeringstid (UTC)                                    |
| `time_done_utc`        | `Timestamp`                   | Tid för utförande/avbrytande (UTC)                     |

### `PositionInfo` (element i `position_infos`) — öppen position

| Fält                    | Typ                         | Beskrivning                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Nollbaserat index i resultatlistan          |
| `ticket`                | `uint64`                    | Positions-ticket (unikt id)                 |
| `open_time`             | `Timestamp`                 | Positionens öppningstid (servertid)         |
| `volume`                | `double`                    | Positionsvolym i lots                       |
| `price_open`            | `double`                    | Öppningspris                                |
| `stop_loss`             | `double`                    | Stop Loss-pris                              |
| `take_profit`           | `double`                    | Take Profit-pris                            |
| `price_current`         | `double`                    | Aktuellt marknadspris                       |
| `swap`                  | `double`                    | Ackumulerad swap                            |
| `profit`                | `double`                    | Aktuell flytande vinst/förlust              |
| `last_update_time`      | `Timestamp`                 | Tid för senaste uppdatering (servertid)     |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Positionstyp (buy/sell)                     |
| `magic_number`          | `int64`                     | Magic number för Expert Advisor             |
| `identifier`            | `int64`                     | Positionsidentifierare                      |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Orsak till att positionen öppnades          |
| `symbol`                | `string`                    | Trading-symbol                              |
| `comment`               | `string`                    | Positionskommentar                          |
| `external_id`           | `string`                    | Externt id på broker-sidan                  |
| `position_commission`   | `double`                    | Kommission för positionen                   |
| `account_login`         | `int64`                     | Kontoinloggning (ägare)                     |
| `open_time_utc`         | `Timestamp`                 | Positionens öppningstid (UTC)               |
| `last_update_time_utc`  | `Timestamp`                 | Tid för senaste uppdatering (UTC)           |

---

## 🧱 Relaterade enums (från proto)

> **Obs:** i Python-kod kan du använda enum från modulen account_helper_pb2. Den här metoden använder **7 enums** med totalt **40 konstanter**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Sortera efter öppningstid (äldsta först) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Sortera efter öppningstid (nyaste först) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Sortera efter ticket-ID (stigande) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Sortera efter ticket-ID (fallande) |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (för fältet `OpenedOrderInfo.type`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy-order (lång position) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell-order (kort position) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Väntande Buy Limit-order |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Väntande Sell Limit-order |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Väntande Buy Stop-order |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Väntande Sell Stop-order |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit-order |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit-order |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Order för att stänga med motsatt position |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera ordertyp
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit-order: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (för fältet `OpenedOrderInfo.state`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Order kontrollerad, men ännu inte accepterad av broker |
| `BMT5_ORDER_STATE_PLACED` | 1 | Order accepterad |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Order avbruten av klienten |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Order delvis utförd |
| `BMT5_ORDER_STATE_FILLED` | 4 | Order helt utförd |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Order avvisad |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Order förfallen |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | Ordern registreras (läggs till i handelssystemet) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | Ordern modifieras (ändrar parametrar) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | Ordern tas bort (raderas från handelssystemet) |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera orderstatus
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"Order {order.ticket} är aktiv")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (för fältet `OpenedOrderInfo.type_filling`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - fyll helt eller avbryt |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - fyll tillgänglig volym |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return-exekveringsläge |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - lägg order i orderboken |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera fyllningstyp
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Order {order.ticket} använder Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (för fältet `OpenedOrderInfo.type_time`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (till slutet av dagen) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (till slutet av den angivna dagen) |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera tidstyp
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Order {order.ticket} är GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (för fältet `PositionInfo.type`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy-position (lång) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell-position (kort) |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera positionstyp
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Lång position: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (för fältet `PositionInfo.reason`)

Definierad i `mt5-term-api-account-helper.proto`.

| Konstant | Värde | Beskrivning |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Position öppnad manuellt av klienten |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Position öppnad via mobilapplikation |
| `BMT5_POSITION_REASON_WEB` | 2 | Position öppnad via webbplattform |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Position öppnad av Expert Advisor |
| `ORDER_REASON_SL` | 4 | Position stängd av Stop Loss |
| `ORDER_REASON_TP` | 5 | Position stängd av Take Profit |
| `ORDER_REASON_SO` | 6 | Position stängd av Stop Out |

**Användning:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Kontrollera positionens orsak
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} öppnad av EA")
```

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_with_reconnect`.
* **Standardtidsgräns:** om `deadline` är `None` väntar metoden på obestämd tid (eller tills serverns timeout).
* **Två separata listor:** order och positioner returneras i separata listor - kontrollera båda.
* **Anslutning krävs:** du måste anropa `connect_by_host_port()` eller `connect_by_server_name()` innan du använder den här metoden.
* **Fullständiga detaljer:** den här metoden returnerar fullständig order-/positionsinformation - använd `opened_orders_tickets()` för en lättare payload.
* **Trådsäkerhet:** alla async-metoder är säkra att anropa samtidigt från flera asyncio-tasks.
* **UUID-hantering:** terminalinstansens UUID genereras automatiskt av servern om det inte anges. För explicit kontroll (t.ex. i streaming-scenarier), skicka `id_=uuid4()` till konstruktorn.

---

## 🔗 Användningsexempel

### 1) Hämta alla öppnade order och positioner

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

        print(f"Väntande order: {len(data.opened_orders)}")
        print(f"Öppna positioner: {len(data.position_infos)}")

        # Visa positioner
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Visa order
        for order in data.opened_orders:
            print(f"Order #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Räkna order och positioner separat

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Hämta en sammanfattning av öppnade order och positioner"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Väntande order: {summary['orders_count']}")
    print(f"[OK] Öppna positioner: {summary['positions_count']}")
    print(f"[OK] Totalt: {summary['total_count']}")

    return summary

# Användning:
summary = await get_opened_summary(account)
```

### 3) Beräkna total flytande P/L

```python
async def get_total_profit(account: MT5Account) -> float:
    """Beräkna total flytande vinst/förlust från alla positioner"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"Totalt flytande P/L: ${total_profit:+.2f}")
    return total_profit

# Användning:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[VARNING] Kontot går med förlust: ${profit:.2f}")
```

### 4) Hitta positioner efter symbol

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Hämta alla öppna positioner för en specifik symbol"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] Hittade {len(positions)} position(er) för {symbol}")
    return positions

# Användning:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Visa positioner med detaljer

```python
async def display_positions(account: MT5Account):
    """Visa alla positioner med formaterad utdata"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Inga öppna positioner")
        return

    print(f"\n{'='*80}")
    print(f"ÖPPNA POSITIONER ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbol':<10} {'Volym':<8} {'Pris':<10} {'Aktuell':<10} {'Vinst':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Användning:
await display_positions(account)
```

### 6) Övervaka nya order/positioner

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Övervaka ändringar i order/positioner"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Samla alla aktuella tickets
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Upptäck nya objekt
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Ny {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Stängd {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Användning:
# await monitor_opened(account, interval=5.0)
```

### 7) Hämta positioner sorterade efter vinst

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Hämta positioner med sämst resultat"""
    data = await account.opened_orders()

    # Sortera efter vinst (sämst först)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nDe {limit} sämsta positionerna:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Användning:
worst = await get_worst_positions(account, limit=5)
```

### 8) Kontrollera om symbolen har en öppen position

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Kontrollera om symbolen har en öppen position"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position hittad för {symbol}")
    else:
        print(f"[INFO] Ingen position för {symbol}")

    return has_pos

# Användning:
if not await has_position_for_symbol(account, "EURUSD"):
    print("Kan öppna en ny EURUSD-position")
```

---

## Vanliga mönster

### Snabb positionssökning

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Hitta en specifik position efter ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Beräkna exponering per symbol

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Beräkna total volym per symbol"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Se även

* [positions_total](./positions_total.md) - Hämta endast antal (snabbare)
* [opened_orders_tickets](./opened_orders_tickets.md) - Hämta endast ticket-ID:n
* [positions_history](./positions_history.md) - Hämta historiska stängda positioner
* [order_history](./order_history.md) - Hämta historiska order
