# Wysyłanie zlecenia rynkowego lub oczekującego

> **Żądanie:** wyślij zlecenie rynkowe lub oczekujące do serwera handlowego.

**Informacje o API:**

* **API Python:** `MT5Account.order_send(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradingHelper`
* **Definicja proto:** `OrderSend` (zdefiniowana w `mt5-term-api-trading-helper.proto`)
* **Enumy w tej metodzie:** 2 enumy z 13 stałymi (2 wejściowe)

### RPC

* **Usługa:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Klient niskiego poziomu (generowany):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Wysyła zlecenia rynkowe lub oczekujące do serwera handlowego MT5.
* **Dlaczego jest potrzebne.** Główna metoda otwierania pozycji i składania zleceń oczekujących.
* **Kod powodzenia.** Kod zwrotny 10009 oznacza powodzenie.

---

## 🎯 Cel

Użyj tego, aby:

* Otwierać pozycje rynkowe (BUY lub SELL)
* Składać zlecenia oczekujące (LIMIT, STOP, STOP_LIMIT)
* Ustawiać poziomy Stop Loss i Take Profit
* Określać wygaśnięcie zlecenia
* Dodawać komentarze zleceń i numery magiczne

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OrderSend - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Wysyła zlecenie rynkowe lub oczekujące do serwera handlowego asynchronicznie.

        Returns:
            OrderSendData: Odpowiedź z danymi potwierdzenia transakcji/zlecenia.
        """
```

**Wiadomość żądania:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Żądanie zlecenia (patrz pola powyżej)         |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderSendData`.

**Pola OrderSendData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Kod zwrotny (10009 = powodzenie)     |
| `deal`                        | `uint32`  | Ticket transakcji (dla zleceń rynkowych) |
| `order`                       | `uint32`  | Ticket zlecenia (dla zleceń oczekujących) |
| `volume`                      | `double`  | Zrealizowany wolumen                 |
| `price`                       | `double`  | Cena wykonania                       |
| `bid`                         | `double`  | Bieżąca cena Bid                     |
| `ask`                         | `double`  | Bieżąca cena Ask                     |
| `comment`                     | `string`  | Komentarz brokera                    |
| `request_id`                  | `uint32`  | ID żądania                           |
| `ret_code_external`           | `uint64`  | Zewnętrzny kod zwrotny               |
| `returned_string_code`        | `string`  | Kod zwrotny w postaci łańcucha       |
| `returned_code_description`   | `string`  | Opis kodu zwrotnego                  |

---

## 🧱 Powiązane enumy (z proto)

### `TMT5_ENUM_ORDER_TYPE`

Używane w `OrderSendRequest` do określenia typu zlecenia.

| Constant Name                     | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Zlecenie Market Buy                  |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Zlecenie Market Sell                 |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Zlecenie oczekujące Buy Limit        |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Zlecenie oczekujące Sell Limit       |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Zlecenie oczekujące Buy Stop         |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Zlecenie oczekujące Sell Stop        |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Zlecenie oczekujące Buy Stop Limit   |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Zlecenie oczekujące Sell Stop Limit  |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Używane w `OrderSendRequest` do określenia czasu życia zlecenia.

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

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Kod zwrotny:** zawsze sprawdzaj `returned_code == 10009`, aby zweryfikować powodzenie.
* **Rynkowe vs oczekujące:** użyj operation 0 (BUY) lub 1 (SELL) dla zleceń rynkowych, innych kodów dla zleceń oczekujących.
* **Slippage:** ustaw odpowiedni slippage dla zleceń rynkowych, aby dopuścić ruch ceny.
* **Wolumen:** wolumen jest określany w lotach (np. 0.01 = 1 mikrolot).
* **SL/TP:** można ustawić podczas składania zlecenia lub zmodyfikować później.
* **Numer magiczny:** użyj `expert_id`, aby identyfikować zlecenia z Twojego EA.
* **Wynik (deal/order):** `order_send` zwraca `deal` (ID transakcji) i `order` (ticket zlecenia oczekującego). Aby zmodyfikować lub zamknąć powstałą **pozycję**, nie używaj `deal` jako ticketu pozycji: pobierz ticket z `opened_orders().position_infos`.
* **Walidacja:** użyj `order_check` przed wysłaniem, aby zwalidować zlecenie.

---

## 🔗 Przykłady użycia

### 1) Wyślij zlecenie rynkowe BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Utwórz żądanie zlecenia rynkowego BUY
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 mikrolot)
            price=0,      # 0 dla zleceń rynkowych
            slippage=20,  # 20 points maksymalny slippage
            stop_loss=0,  # Bez SL
            take_profit=0,  # Bez TP
            comment="Market BUY",
            expert_id=12345
        )

        # Wyślij zlecenie
        result = await account.order_send(request)

        # Sprawdź wynik
        if result.returned_code == 10009:
            print(f"[SUCCESS] Zlecenie wykonane!")
            print(f"  Deal: #{result.deal}")
            print(f"  Wolumen: {result.volume}")
            print(f"  Cena: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Opis: {result.returned_code_description}")
            print(f"  Komentarz: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Wyślij zlecenie rynkowe z SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Najpierw pobierz bieżącą cenę
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Oblicz poziomy SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips poniżej
        tp_price = current_ask + (50 * pip_size)  # 50 pips powyżej

        # Utwórz zlecenie BUY z SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Zlecenie z SL/TP wykonane!")
            print(f"  Wejście: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Złóż zlecenie oczekujące BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # Złóż BUY LIMIT 20 pips poniżej bieżącej ceny
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Utwórz zlecenie BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Nie używane dla zleceń oczekujących
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Zlecenie BUY LIMIT złożone!")
            print(f"  Zlecenie: #{result.order}")
            print(f"  Cena: {limit_price:.5f}")
            print(f"  Bieżąca: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Złóż zlecenie BUY STOP z wygaśnięciem

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # Złóż BUY STOP 20 pips powyżej bieżącej ceny
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Ustaw wygaśnięcie na 1 godzinę od teraz
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Utwórz zlecenie BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Zlecenie BUY STOP złożone!")
            print(f"  Zlecenie: #{result.order}")
            print(f"  Cena: {stop_price:.5f}")
            print(f"  Wygasa: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Wiele zleceń z obsługą błędów

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Udane: {successful}, Nieudane: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Zlecenie z logiką ponawiania

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # sekundy

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Zlecenie wykonane w próbie {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Cena: {result.price}")
                break
            else:
                print(f"[FAILED] Kod: {result.returned_code}")
                print(f"  Opis: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Ponawianie za {retry_delay} sekund...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Osiągnięto maksymalną liczbę ponowień. Rezygnacja.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Zobacz także

* [OrderCheck](./order_check.md) - Zweryfikuj zlecenie przed wysłaniem
* [OrderModify](./order_modify.md) - Modyfikuj istniejące zlecenia
* [OrderClose](./order_close.md) - Zamykaj pozycje
* [OrderCalcMargin](./order_calc_margin.md) - Oblicz wymagany depozyt
* [OrderCalcProfit](./order_calc_profit.md) - Oblicz potencjalny zysk/stratę
