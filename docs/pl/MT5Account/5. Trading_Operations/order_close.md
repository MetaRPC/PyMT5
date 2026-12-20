# Zamykanie pozycji lub zlecenia

> **Żądanie:** zamknij pozycję rynkową lub usuń zlecenie oczekujące.

**Informacje o API:**

* **API Python:** `MT5Account.order_close(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradingHelper`
* **Definicja proto:** `OrderClose` (zdefiniowana w `mt5-term-api-trading-helper.proto`)
* **Enumy w tej metodzie:** 1 enum z 3 stałymi (1 wyjściowy)

### RPC

* **Usługa:** `mt5_term_api.TradingHelper`
* **Metoda:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Klient niskiego poziomu (generowany):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Tylko najważniejsze

* **Co to jest.** Zamyka pozycje rynkowe lub usuwa zlecenia oczekujące.
* **Dlaczego jest potrzebne.** Wychodź z pozycji lub anuluj zlecenia oczekujące.
* **Częściowe zamknięcie.** Ustaw volume < wolumenu pozycji, aby zamknąć częściowo, lub 0, aby zamknąć wszystko.

---

## 🎯 Cel

Użyj tego, aby:

* Zamykać pozycje rynkowe całkowicie lub częściowo
* Usuwać zlecenia oczekujące
* Szybko wychodzić ze stratnych pozycji
* Realizować zyski na zyskownych pozycjach
* Anulować niezrealizowane zlecenia oczekujące


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Zamyka zlecenie rynkowe lub oczekujące asynchronicznie.

        Returns:
            OrderCloseData: Wynik zamknięcia i kody zwrotne.
        """
```

**Wiadomość żądania:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Żądanie zamknięcia (patrz pola powyżej)       |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderCloseData`.

**Pola OrderCloseData:**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Kod zwrotny (10009 = powodzenie)     |
| `returned_string_code`        | `string`  | Kod zwrotny w postaci łańcucha       |
| `returned_code_description`   | `string`  | Opis kodu zwrotnego                  |
| `close_mode`                  | `int32`   | Użyty tryb zamknięcia                |

---

## 🧱 Powiązane enumy (z proto)

### `MRPC_ORDER_CLOSE_MODE`

Używane w `OrderCloseData` do wskazania trybu zamknięcia.

| Constant Name                      | Value | Description                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Pełne zamknięcie pozycji             |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Częściowe zamknięcie pozycji         |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Usunięcie zlecenia oczekującego      |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OrderClose - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Kod zwrotny:** zawsze sprawdzaj `returned_code == 10009`, aby zweryfikować powodzenie.
* **Zamknij wszystko:** ustaw `volume = 0`, aby zamknąć całą pozycję.
* **Częściowe zamknięcie:** ustaw `volume` na konkretną wartość, aby zamknąć częściowo.
* **Slippage:** ustaw odpowiedni slippage dla pozycji rynkowych, aby dopuścić ruch ceny.
* **Zlecenia oczekujące:** slippage jest ignorowany przy zamykaniu zleceń oczekujących.
* **Numer ticketu:** aby zamknąć **pozycję**, użyj ticketu pozycji (`opened_orders().position_infos`); aby usunąć **zlecenie oczekujące**, ticketu zlecenia (`opened_orders().opened_orders`). To nie jest `deal` z `order_send`.
  
---

## 🔗 Przykłady użycia

### 1) Zamknij całą pozycję

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Zamknij pozycję z ticketem 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = zamknij wszystko
            slippage=20  # 20 points maksymalny slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Pozycja zamknięta!")
            print(f"  Tryb: {result.close_mode}")
        else:
            print(f"[FAILED] Kod: {result.returned_code}")
            print(f"  Opis: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Zamknij wszystkie otwarte pozycje

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Pobierz wszystkie otwarte pozycje
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Zamknij każdą pozycję
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Zamknij wszystko
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Pozycja #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Pozycja #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Zamknięte: {closed_count}, Nieudane: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Częściowe zamknięcie pozycji

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Zamknij połowę pozycji 0.10 lota
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Zamknij 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Częściowe zamknięcie wykonane!")
            print(f"  Zamknięty wolumen: 0.05 lots")
            print(f"  Pozostało: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Usuń zlecenie oczekujące

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Usuń zlecenie oczekujące
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage nie jest używany dla zleceń oczekujących
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Zlecenie oczekujące usunięte!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Zamknij pozycje według symbolu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Pobierz wszystkie otwarte pozycje
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Zamknij pozycje dla konkretnego symbolu
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] Pozycja {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Zamknięte: {len(closed)}, Nieudane: {len(failed)}")

    finally:
        await account.channel.close()

# Zamknij wszystkie pozycje EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Zamknięcie z ponawianiem i obsługą błędów

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Przed (ponownym) wysłaniem zamknięcia potwierdź, że pozycja jest nadal otwarta
            # (zabezpieczenie przed już zamkniętym lub nieaktualnym ticketem).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Pozycja #{ticket} nie jest już otwarta; nic do zamknięcia.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Dopuść większy slippage dla ponowień
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Pozycja zamknięta w próbie {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Kod: {result.returned_code}")
                    print(f"  Opis: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Ponawianie za 1 sekundę...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Nie udało się zamknąć pozycji po {max_retries} próbach")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Zobacz także

* [OrderSend](./order_send.md) - Otwieraj pozycje
* [OrderModify](./order_modify.md) - Modyfikuj pozycje/zlecenia
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pobierz otwarte pozycje
