# Obliczanie wymaganego depozytu

> **Żądanie:** oblicz depozyt wymagany dla planowanej operacji handlowej.

**Informacje o API:**

* **API Python:** `MT5Account.order_calc_margin(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradeFunctions`
* **Definicja proto:** `OrderCalcMargin` (zdefiniowana w `mt5-term-api-trade-functions.proto`)
* **Enumy w tej metodzie:** 1 enum z 9 stałymi (1 wejściowy)

### RPC

* **Usługa:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Klient niskiego poziomu (generowany):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Oblicza wymagany depozyt dla transakcji bez jej wykonywania.
* **Dlaczego jest potrzebne.** Planuj wielkość pozycji i zarządzanie ryzykiem.
* **Waluta konta.** Zwraca depozyt w walucie Twojego konta (USD, EUR itp.).

---

## 🎯 Cel

Użyj tego, aby:

* Obliczyć wymagania depozytu przed handlem
* Określić maksymalną wielkość pozycji dla dostępnego depozytu
* Zaplanować wiele pozycji
* Wykonać obliczenia zarządzania ryzykiem
* Analizować depozyt portfela
* Porównać wymagania depozytu między symbolami

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OrderCalcMargin - How it works](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Oblicza depozyt wymagany dla planowanej operacji handlowej.

        Returns:
            OrderCalcMarginData: Wymagany depozyt w walucie konta.
        """
```

**Wiadomość żądania:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Żądanie obliczenia depozytu                   |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

**Pola OrderCalcMarginRequest:**

| Field        | Type                    | Description                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Nazwa symbolu (np. "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Typ zlecenia (enum)                  |
| `volume`     | `double`                | Wolumen transakcji w lotach          |
| `open_price` | `double`                | Cena otwarcia zlecenia               |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `OrderCalcMarginData` z obliczeniem depozytu.

**Pola OrderCalcMarginData:**

| Field    | Type     | Description                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Wymagany depozyt w walucie konta     |

---

## 🧱 Powiązane enumy (z proto)

### `ENUM_ORDER_TYPE_TF`

Używane w `OrderCalcMarginRequest` do określenia typu zlecenia dla obliczenia depozytu.

| Constant Name                 | Value | Description                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Zlecenie Market Buy                  |
| `ORDER_TYPE_TF_SELL`          | 1     | Zlecenie Market Sell                 |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Zlecenie oczekujące Buy Limit        |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Zlecenie oczekujące Sell Limit       |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Zlecenie oczekujące Buy Stop         |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Zlecenie oczekujące Sell Stop        |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Zlecenie oczekujące Buy Stop Limit   |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Zlecenie oczekujące Sell Stop Limit  |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Zamknięcie przez przeciwną pozycję   |

**Użycie:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Brak wykonania:** ta metoda tylko oblicza depozyt, NIE wykonuje zleceń.
* **To samo żądanie:** używa identycznej struktury żądania co `order_send`.
* **Wpływ dźwigni:** wynik zależy od dźwigni symbolu i ustawień konta.
* **Obliczenie w czasie rzeczywistym:** używa bieżących cen rynkowych do obliczenia.
* **Różni się od order_check:** ta metoda zwraca tylko depozyt, `order_check` waliduje całe zlecenie.

---

## 🔗 Przykłady użycia

### 1) Oblicz depozyt dla pojedynczej transakcji

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # Oblicz depozyt dla 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Obliczenie depozytu:")
        print(f"  Symbol: EURUSD")
        print(f"  Wolumen: 0.10 lots")
        print(f"  Wymagany depozyt: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Porównaj depozyt między symbolami

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Wymagania depozytu dla {volume} lots:\n")
        print(f"{'Symbol':<10} {'Depozyt':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Depozyt zależy od rzeczywistej ceny i specyfikacji symbolu:
            # użyj bieżącego notowania, a nie stałej ceny.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Oblicz maksymalną wielkość pozycji

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Oblicz maksymalną wielkość pozycji przy użyciu X% wolnego depozytu"""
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
        # Pobierz dostępny depozyt
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Obliczanie maksymalnej pozycji dla {symbol}:")
        print(f"  Wolny depozyt: ${summary.account_margin_free:,.2f}")
        print(f"  Używając {margin_percent}% = ${available_margin:,.2f}\n")

        # Depozyt zależy od rzeczywistej ceny symbolu; użyj bieżącego notowania.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Wyszukiwanie binarne maksymalnego wolumenu
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Maksymalna wielkość pozycji: {best_volume:.2f} lots")

        # Zweryfikuj końcowe obliczenie
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Wymagany depozyt: ${final_result.margin:,.2f}")
        print(f"  Wykorzystanie depozytu: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Obliczenie depozytu portfela

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Planowany portfel
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Pobierz bieżący stan konta
        summary = await account.account_summary()

        print(f"Analiza depozytu portfela\n")
        print(f"Bieżący stan:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Wolny depozyt: ${summary.account_margin_free:,.2f}\n")

        print(f"Planowane transakcje:")
        print(f"{'Symbol':<10} {'Wolumen':<10} {'Depozyt':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Sprawdź, czy portfel się mieści
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portfel się mieści!")
            print(f"  Wykorzystanie depozytu: {usage_percent:.1f}%")
            print(f"  Pozostały wolny depozyt: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Niewystarczający depozyt!")
            print(f"  Wymagane: ${total_margin:,.2f}")
            print(f"  Dostępne: ${summary.account_margin_free:,.2f}")
            print(f"  Niedobór: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Ustalanie wielkości pozycji według wykorzystania depozytu

> **Uwaga:** wymagany depozyt **nie jest** maksymalną stratą transakcji. Ten przykład ogranicza **wykorzystanie depozytu** jako procent salda; aby ustalać wielkość według rzeczywistego ryzyka (potencjalnej straty do poziomu Stop Loss), użyj `order_calc_profit` z ceną SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Ustal wielkość pozycji, ograniczając wykorzystanie depozytu do X% salda"""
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
        # Pobierz saldo konta
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Depozyt zależy od rzeczywistej ceny symbolu; użyj bieżącego notowania.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Ustalanie wielkości pozycji według wykorzystania depozytu dla {symbol}:")
        print(f"  Saldo konta: ${summary.account_balance:,.2f}")
        print(f"  Maksymalne wykorzystanie depozytu: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Przetestuj różne wolumeny
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Wolumen':<10} {'Depozyt':<15} {'% salda':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Klasa pomocnicza kalkulatora depozytu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Buforuj obliczenia

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Pobierz depozyt z buforowaniem"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Depozyt zależy od rzeczywistej ceny symbolu; użyj bieżącego notowania.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Oblicz efektywną dźwignię dla symbolu.

        contract_size to rozmiar kontraktu symbolu (100000 tylko dla standardowych
        par FX); dla innych instrumentów przekaż rzeczywisty rozmiar kontraktu symbolu.
        """
        # Bieżąca cena (symbol_info_tick zwraca tick bezpośrednio)
        tick = await self.account.symbol_info_tick(symbol)

        # Oblicz depozyt dla podanego wolumenu
        margin = await self.get_margin(symbol, volume)

        # Wartość kontraktu = cena * rozmiar kontraktu * wolumen
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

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

    calc = MarginCalculator(account)

    try:
        # Oblicz depozyt
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Depozyt dla 0.10 lots EURUSD: ${margin:,.2f}")

        # Oblicz dźwignię
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Efektywna dźwignia: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zobacz także

* [OrderCheck](./order_check.md) - Pełna walidacja zlecenia (uwzględnia depozyt)
* [OrderCalcProfit](./order_calc_profit.md) - Oblicz potencjalny zysk/stratę
* [OrderSend](./order_send.md) - Wykonuj zlecenia
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Pobierz informacje o depozycie konta
