# Modyfikacja zlecenia lub pozycji

> **Żądanie:** zmodyfikuj Stop Loss, Take Profit, cenę lub wygaśnięcie zlecenia/pozycji.

**Informacje o API:**

* **API Python:** `MT5Account.order_modify(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradingHelper`
* **Definicja proto:** `OrderModify` (zdefiniowana w `mt5-term-api-trading-helper.proto`)
* **Enumy w tej metodzie:** 1 enum z 4 stałymi (1 wejściowy)

### RPC

* **Usługa:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Klient niskiego poziomu (generowany):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Tylko najważniejsze

* **Co to jest.** Modyfikuje SL/TP, cenę lub wygaśnięcie istniejących zleceń/pozycji.
* **Dlaczego jest potrzebne.** Dostosuj poziomy zarządzania ryzykiem lub parametry zleceń oczekujących.
* **Ustaw na zero.** Użyj 0, aby usunąć SL lub TP.

---

## 🎯 Cel

Użyj tego, aby:

* Dodawać lub modyfikować poziomy Stop Loss
* Dodawać lub modyfikować poziomy Take Profit
* Zmieniać ceny zleceń oczekujących
* Aktualizować czasy wygaśnięcia zleceń
* Dostosowywać trailing stops
* Usuwać SL/TP (ustawiając na 0)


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
        Modyfikuje istniejące zlecenie lub pozycję asynchronicznie.

        Returns:
            OrderModifyData: Odpowiedź zawierająca zaktualizowane informacje o zleceniu/transakcji.
        """
```

**Wiadomość żądania:**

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

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Żądanie modyfikacji (patrz pola powyżej)      |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderModifyData`.

**Pola OrderModifyData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Kod zwrotny (10009 = powodzenie)     |
| `returned_string_code`        | `string`  | Kod zwrotny w postaci łańcucha       |
| `returned_code_description`   | `string`  | Opis kodu zwrotnego                  |
| `deal`                        | `uint64`  | Ticket transakcji (jeśli wykonano)   |
| `order`                       | `uint64`  | Ticket zlecenia                      |
| `volume`                      | `double`  | Wolumen                              |
| `price`                       | `double`  | Cena wykonania                       |
| `bid`                         | `double`  | Bieżąca cena Bid                     |
| `ask`                         | `double`  | Bieżąca cena Ask                     |
| `comment`                     | `string`  | Komentarz brokera                    |
| `request_id`                  | `uint64`  | ID żądania                           |
| `ret_code_external`           | `uint32`  | Zewnętrzny kod zwrotny               |

---

## 🧱 Powiązane enumy (z proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Używane w `OrderModifyRequest` do określenia typu czasu wygaśnięcia.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OrderModify - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Zero, aby usunąć:** ustaw `stop_loss=0` lub `take_profit=0`, aby je usunąć.
* **Zachowaj poziom:** ponieważ 0 usuwa poziom, aby zmienić jeden i zachować drugi, wyślij ponownie bieżącą wartość tego, który chcesz zachować (odczytaj ją z `opened_orders().position_infos`).
* **Tickety:** dla pozycji użyj ticketu pozycji; dla zlecenia oczekującego - ticketu zlecenia. `deal` z `order_send` sam w sobie nie jest ticketem pozycji.
* **Zlecenia oczekujące:** można modyfikować cenę i wygaśnięcie zleceń oczekujących.
* **Pozycje rynkowe:** dla pozycji rynkowych można modyfikować tylko SL/TP.
* **Minimalna odległość:** broker wymusza minimalną odległość od bieżącej ceny dla SL/TP.
* **Freeze level:** nie można modyfikować zleceń zbyt blisko ceny rynkowej (ustawienie brokera).

---

## 🔗 Przykłady użycia

### 1) Dodaj Stop Loss do pozycji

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
        # Pobierz bieżącą cenę
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Ustaw SL 50 pips poniżej bieżącej ceny
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Zmodyfikuj pozycję, aby dodać SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 usuwa TP (aby go zachować, przekaż jego bieżącą wartość)
            price=0         # Nie używane dla pozycji rynkowych
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss dodany przy {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Zmodyfikuj zarówno SL, jak i TP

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
        # Pobierz bieżącą cenę
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 30 pips
        new_tp = current_bid + (60 * pip_size)  # TP 60 pips (R:R 2:1)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Zmodyfikowano SL/TP!")
        print(f"  Nowy SL: {new_sl:.5f}")
        print(f"  Nowy TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Usuń Stop Loss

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
        # Ustaw SL na 0, aby go usunąć
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Usuń SL
            take_profit=0,   # 0 usuwa TP (aby go zachować, przekaż jego bieżącą wartość)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss usunięty!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Zmodyfikuj cenę zlecenia oczekującego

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
        # Pobierz bieżącą cenę
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # Nowa cena BUY LIMIT (15 pips poniżej bieżącej)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Ticket zlecenia oczekującego
            stop_loss=0,
            take_profit=0,
            price=new_price  # Nowa cena wejścia
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Cena zlecenia oczekującego zaktualizowana do {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Implementacja trailing stop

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
            # Pobierz bieżącą cenę
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Oblicz nowy SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Aktualizuj tylko, jeśli nowy SL jest wyższy (dla BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL zaktualizowany do {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Sprawdzaj co sekundę

    except KeyboardInterrupt:
        print("\nTrailing stop zatrzymany")

    finally:
        await account.channel.close()

# Utrzymuj trailing stop 30 pips za ceną
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss na poziomie break-even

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
        # Pobierz szczegóły pozycji
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Pozycja #{ticket} nie znaleziona")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Zysk w pipach zależy od kierunku pozycji
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Przenieś SL na break-even
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Ustaw SL na cenę wejścia
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL przeniesiony do ceny wejścia {entry_price:.5f}")
            print(f"  Bieżący zysk: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Zysk {profit_pips:.1f} pips < wyzwalacz {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Przenieś na break-even, gdy zysk osiągnie 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Zobacz także

* [OrderSend](./order_send.md) - Otwieraj pozycje
* [OrderClose](./order_close.md) - Zamykaj pozycje
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pobierz szczegóły pozycji
