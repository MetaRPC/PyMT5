# Order of positie wijzigen

> **Verzoek:** Stop Loss, Take Profit, prijs of vervaldatum van een order/positie wijzigen.

**API-informatie:**

* **Python API:** `MT5Account.order_modify(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.TradingHelper`
* **Proto-definitie:** `OrderModify` (gedefinieerd in `mt5-term-api-trading-helper.proto`)
* **Enums in deze methode:** 1 enum met 4 constanten (1 invoer)

### RPC

* **Service:** `mt5_term_api.TradingHelper`
* **Methode:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Low-level client (gegenereerd):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Alleen het essentiële

* **Wat het is.** Wijzigt SL/TP, prijs of vervaldatum van bestaande orders/posities.
* **Waarom je het nodig hebt.** Risicobeheer-niveaus of parameters van pending orders aanpassen.
* **Op nul zetten.** Gebruik 0 om SL of TP te verwijderen.

---

## 🎯 Doel

Gebruik het om:

* Stop Loss-niveaus toe te voegen of te wijzigen
* Take Profit-niveaus toe te voegen of te wijzigen
* Prijzen van pending orders te wijzigen
* Vervaltijden van orders bij te werken
* Trailing stops aan te passen
* SL/TP te verwijderen (op 0 zetten)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Wijzigt een bestaande order of positie asynchroon.

        Returns:
            OrderModifyData: antwoord met bijgewerkte order-/dealinformatie.
        """
```

**Verzoekbericht:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Wijzigingsverzoek (zie de velden hierboven)   |
| `deadline`           | `Optional[datetime]`           | Deadline voor de operatie (optioneel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om het verzoek te annuleren (optioneel) |

---

## ⬆️ Uitvoer

Geeft een `OrderModifyData`-object terug.

**OrderModifyData-velden:**

| Veld                          | Type      | Beschrijving                         |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Returncode (10009 = succes)          |
| `returned_string_code`        | `string`  | Returncode als string                |
| `returned_code_description`   | `string`  | Beschrijving van de returncode       |
| `deal`                        | `uint64`  | Deal-ticket (indien uitgevoerd)      |
| `order`                       | `uint64`  | Order-ticket                         |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Uitvoeringsprijs                     |
| `bid`                         | `double`  | Huidige bid-prijs                    |
| `ask`                         | `double`  | Huidige ask-prijs                    |
| `comment`                     | `string`  | Broker-commentaar                    |
| `request_id`                  | `uint64`  | Verzoek-ID                           |
| `ret_code_external`           | `uint32`  | Externe returncode                   |

---

## 🧱 Gerelateerde enums (uit proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Wordt in `OrderModifyRequest` gebruikt om het type vervaltijd op te geven.

| Naam constante                  | Waarde | Beschrijving                         |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Gebruik:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# De enum-waarden opvragen
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OrderModify - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle `MT5Account`-methoden hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_with_reconnect`.
* **Nul om te verwijderen:** stel `stop_loss=0` of `take_profit=0` in om ze te verwijderen.
* **Een niveau behouden:** aangezien 0 het niveau verwijdert, verzend je om er één te wijzigen en de ander te behouden de huidige waarde van degene die je wilt behouden opnieuw (lees die uit `opened_orders().position_infos`).
* **Tickets:** gebruik voor een positie het positie-ticket; voor een pending order het order-ticket. De `deal` van `order_send` is op zichzelf geen positie-ticket.
* **Pending orders:** je kunt de prijs en vervaldatum van pending orders wijzigen.
* **Market-posities:** voor market-posities kun je alleen SL/TP wijzigen.
* **Minimale afstand:** de broker handhaaft een minimale afstand tot de huidige prijs voor SL/TP.
* **Freeze level:** je kunt orders die te dicht bij de marktprijs liggen niet wijzigen (broker-instelling).

---

## 🔗 Gebruiksvoorbeelden

### 1) Stop Loss toevoegen aan een positie

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # De SL 50 pips onder de huidige prijs instellen
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # De positie wijzigen om de SL toe te voegen
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 verwijdert de TP (geef de huidige waarde door om hem te behouden)
            price=0         # Niet gebruikt voor market-posities
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss toegevoegd op {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Zowel SL als TP wijzigen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP gewijzigd!")
        print(f"  Nieuwe SL: {new_sl:.5f}")
        print(f"  Nieuwe TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss verwijderen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De SL op 0 zetten om hem te verwijderen
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL verwijderen
            take_profit=0,   # 0 verwijdert de TP (geef de huidige waarde door om hem te behouden)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss verwijderd!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) De prijs van een pending order wijzigen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De huidige prijs ophalen
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nieuwe BUY LIMIT-prijs (15 pips onder de huidige)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket van de pending order
            stop_loss=0,
            take_profit=0,
            price=new_price  # Nieuwe entry-prijs
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Prijs van pending order bijgewerkt naar {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementatie van een trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # De huidige prijs ophalen
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # De nieuwe SL berekenen
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Alleen updaten als de nieuwe SL hoger is (voor BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL bijgewerkt naar {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Elke seconde controleren

    except KeyboardInterrupt:
        print("\nTrailing stop gestopt")

    finally:
        await account.channel.close()

# Trailing stop 30 pips achter de prijs houden
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even stop loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # De positiedetails ophalen
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Positie #{ticket} niet gevonden")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # De winst in pips hangt af van de richting van de positie
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # De SL naar break-even verplaatsen
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # De SL op de entry-prijs instellen
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL verplaatst naar de entry-prijs {entry_price:.5f}")
            print(f"  Huidige winst: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Winst {profit_pips:.1f} pips < trigger {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Naar break-even verplaatsen wanneer de winst 20 pips bereikt
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Zie ook

* [OrderSend](./order_send.md) - Posities openen
* [OrderClose](./order_close.md) - Posities sluiten
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Positiedetails ophalen
