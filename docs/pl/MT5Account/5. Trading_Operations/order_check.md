# Sprawdzanie ważności zlecenia

> **Żądanie:** sprawdź, czy żądanie transakcji może zostać wykonane w bieżących warunkach rynkowych.

**Informacje o API:**

* **API Python:** `MT5Account.order_check(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradeFunctions`
* **Definicja proto:** `OrderCheck` (zdefiniowana w `mt5-term-api-trade-functions.proto`)
* **Enumy w tej metodzie:** 4 enumy z 23 stałymi (4 wejściowe)

### RPC

* **Usługa:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Klient niskiego poziomu (generowany):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Waliduje żądania transakcji przed wykonaniem.
* **Dlaczego jest potrzebne.** Sprawdź, czy konto ma wystarczający depozyt i zweryfikuj parametry zlecenia.
* **Używaj przed wysłaniem.** Zawsze sprawdzaj zlecenia przed wysłaniem, aby uniknąć odrzuceń.

---

## 🎯 Cel

Użyj tego, aby:

* Zweryfikować wystarczający depozyt przed otwarciem pozycji
* Zwalidować parametry zlecenia (cena, wolumen, SL/TP)
* Sprawdzić ograniczenia brokera
* Obliczyć wymagania depozytu
* Oszacować zmiany salda/equity
* Zapobiec odrzuceniu zleceń


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Sprawdza, czy żądanie transakcji może zostać pomyślnie wykonane.

        Returns:
            OrderCheckData: Wynik sprawdzenia żądania transakcji.
        """
```

**Wiadomość żądania:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Żądanie transakcji do zwalidowania            |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderCheckData` z wynikami walidacji.

**Pola OrderCheckData:**

| Field                    | Type                          | Description                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Struktura wyniku walidacji           |

**Pola MrpcMqlTradeCheckResult:**

| Field                | Type      | Description                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Kod zwrotny (0 = powodzenie)         |
| `balance_after_deal` | `double`  | Saldo po wykonaniu zlecenia          |
| `equity_after_deal`  | `double`  | Equity po wykonaniu zlecenia         |
| `profit`             | `double`  | Szacowany zysk/strata                |
| `margin`             | `double`  | Wymagany depozyt                     |
| `free_margin`        | `double`  | Wolny depozyt po zleceniu            |
| `margin_level`       | `double`  | Poziom depozytu w procentach         |
| `comment`            | `string`  | Komentarz lub opis błędu             |

---

## 🧱 Powiązane enumy (z proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Używane w `MrpcMqlTradeRequest` do określenia typu operacji handlowej.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Złóż zlecenie rynkowe                |
| `TRADE_ACTION_PENDING`  | 1     | Złóż zlecenie oczekujące             |
| `TRADE_ACTION_SLTP`     | 2     | Modyfikuj SL/TP                      |
| `TRADE_ACTION_MODIFY`   | 3     | Modyfikuj zlecenie                   |
| `TRADE_ACTION_REMOVE`   | 4     | Usuń zlecenie                        |
| `TRADE_ACTION_CLOSE_BY` | 5     | Zamknij przez przeciwną pozycję      |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Używane w `MrpcMqlTradeRequest` do określenia typu zlecenia.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Zlecenie Market Buy                  |
| `ORDER_TYPE_TF_SELL`           | 1     | Zlecenie Market Sell                 |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Zlecenie oczekujące Buy Limit        |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Zlecenie oczekujące Sell Limit       |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Zlecenie oczekujące Buy Stop         |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Zlecenie oczekujące Sell Stop        |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Zlecenie oczekujące Buy Stop Limit   |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Zlecenie oczekujące Sell Stop Limit  |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Używane w `MrpcMqlTradeRequest` do określenia trybu realizacji zlecenia.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Zrealizuj dostępny wolumen, resztę pozostaw w systemie                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Używane w `MrpcMqlTradeRequest` do określenia czasu życia zlecenia.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OrderCheck - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Brak wykonania:** ta metoda NIE wykonuje zlecenia, tylko je waliduje.
* **Zagnieżdżona struktura:** żądanie używa `OrderCheckRequest`, które zawiera `MrpcMqlTradeRequest`.
* **Sprawdzenie depozytu:** zwraca wymagany depozyt i wolny depozyt po zleceniu.
* **Kod zwrotny:** sprawdź pole `returned_code` (0 = powodzenie).
* **Dobra praktyka:** zawsze sprawdzaj przed wysłaniem, zwłaszcza dla dużych wolumenów.
* **Brak gwarancji wykonania:** udane sprawdzenie nie gwarantuje realizacji; warunki rynkowe (cena, spread, depozyt) mogą się zmienić przed `order_send`.

---

## 🔗 Przykłady użycia

### 1) Podstawowa walidacja zlecenia

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # Utwórz żądanie sprawdzenia zlecenia
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Sprawdź zlecenie"

        # Sprawdź ważność zlecenia
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = prawidłowe
            print(f"[VALID] Zlecenie może zostać wykonane!")
            print(f"  Wymagany depozyt: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Wolny depozyt po: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Saldo po: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] Zlecenie nie może zostać wykonane!")
            print(f"  Kod: {result.mql_trade_check_result.returned_code}")
            print(f"  Komentarz: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Wzorzec sprawdź i wyślij

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # Utwórz żądanie sprawdzenia zlecenia
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Sprawdzone zlecenie"

        # Najpierw sprawdź zlecenie
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[SPRAWDZENIE ZALICZONE] Zlecenie jest prawidłowe")
            print(f"  Depozyt: ${check_result.mql_trade_check_result.margin:.2f}")

            # Teraz wyślij zlecenie jako zlecenie rynkowe.
            # OrderSendRequest jest płaska (bez mql_trade_request) i znajduje się w trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Sprawdzone zlecenie",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Zlecenie wykonane!")
                print(f"  Deal: #{send_result.deal}")
                print(f"  Cena: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[SPRAWDZENIE NIEUDANE] Nie można wysłać zlecenia")
            print(f"  Powód: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Sprawdź wiele wolumenów

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Sprawdzanie wolumenów dla EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Depozyt: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Wolny: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Znajdź maksymalny wolumen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # Wyszukiwanie binarne maksymalnego wolumenu
        current = 0.01

        while current <= 10.0:  # Sprawdzaj maksymalnie do 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] Maksymalny wolumen: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Kalkulator wykorzystania depozytu

> **Uwaga:** wymagany depozyt nie jest maksymalną stratą transakcji. To mierzy **wykorzystanie depozytu**, a nie ryzyko; dla rzeczywistego ryzyka (straty do poziomu SL) użyj `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # Pobierz bieżące saldo
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Sprawdź zlecenie
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[WYKORZYSTANIE DEPOZYTU]")
            print(f"  Wolumen: {volume:.2f} lots")
            print(f"  Bieżące saldo: ${current_balance:,.2f}")
            print(f"  Wymagany depozyt: ${margin_required:,.2f}")
            print(f"  Wykorzystanie depozytu: {margin_use_percent:.2f}% salda")
            print(f"  Wolny depozyt po: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Zwaliduj zlecenie przed handlem automatycznym

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Zwaliduj zlecenie przed wykonaniem"""

        # Sprawdź zlecenie
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Sprawdź próg wolnego depozytu (np. minimum 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Niewystarczający wolny depozyt (< 30%)'
            }

        # Wykonaj zlecenie. OrderSendRequest jest płaska (bez mql_trade_request) i znajduje się
        # w trading_helper; przenieś zwalidowane pola (typy zleceń TF i TMT5
        # mają te same wartości liczbowe, więc order_type -> operation jest bezpieczne).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Utwórz żądanie transakcji
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] Deal: #{result['deal']}, Cena: {result['price']}")
        else:
            print(f"[FAILED] Etap: {result['stage']}, Błąd: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zobacz także

* [OrderSend](./order_send.md) - Wysyłaj zlecenia po walidacji
* [OrderCalcMargin](./order_calc_margin.md) - Oblicz tylko depozyt
* [OrderCalcProfit](./order_calc_profit.md) - Oblicz potencjalny zysk/stratę
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Pobierz saldo/depozyt konta
