# Výpočet potřebné marže

> **Požadavek:** Vypočítat marži potřebnou pro plánovanou obchodní operaci.

**Informace o API:**

* **Python API:** `MT5Account.order_calc_margin(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradeFunctions`
* **Proto definice:** `OrderCalcMargin` (definováno v `mt5-term-api-trade-functions.proto`)
* **Enumy v této metodě:** 1 enum s 9 konstantami (1 vstupní)

### RPC

* **Služba:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Vypočítá potřebnou marži pro obchod bez jeho provedení.
* **Proč to potřebujete.** Plánování velikosti pozice a řízení rizika.
* **Měna účtu.** Vrací marži v měně vašeho účtu (USD, EUR atd.).

---

## 🎯 Účel

Použijte to k:

* Výpočtu požadavků na marži před obchodováním
* Určení maximální velikosti pozice pro dostupnou marži
* Plánování více pozic
* Výpočtům pro řízení rizika
* Analýze marže portfolia
* Porovnání požadavků na marži napříč symboly

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderCalcMargin - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Vypočítá marži potřebnou pro plánovanou obchodní operaci.

        Returns:
            OrderCalcMarginData: Potřebná marže v měně účtu.
        """
```

**Zpráva požadavku:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Požadavek na výpočet marže                    |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

**Pole OrderCalcMarginRequest:**

| Pole         | Typ                     | Popis                                |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Název symbolu (např. "EURUSD")       |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Typ pokynu (enum)                    |
| `volume`     | `double`                | Objem obchodu v lotech               |
| `open_price` | `double`                | Otevírací cena pokynu                |

---

## ⬆️ Výstup

Vrací objekt `OrderCalcMarginData` s výpočtem marže.

**Pole OrderCalcMarginData:**

| Pole     | Typ      | Popis                                |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Potřebná marže v měně účtu           |

---

## 🧱 Související enumy (z proto)

### `ENUM_ORDER_TYPE_TF`

Používá se v `OrderCalcMarginRequest` ke specifikaci typu pokynu pro výpočet marže.

| Název konstanty               | Hodnota | Popis                                |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Tržní pokyn k nákupu                 |
| `ORDER_TYPE_TF_SELL`          | 1     | Tržní pokyn k prodeji               |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Čekající pokyn buy limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Čekající pokyn sell limit           |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Čekající pokyn buy stop             |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Čekající pokyn sell stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Čekající pokyn buy stop limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Čekající pokyn sell stop limit      |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Zavření protilehlou pozicí          |

**Použití:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Žádné provedení:** Tato metoda pouze počítá marži, NEPROVÁDÍ pokyny.
* **Stejný požadavek:** Používá identickou strukturu požadavku jako `order_send`.
* **Vliv pákového efektu:** Výsledek závisí na pákovém efektu symbolu a nastavení účtu.
* **Výpočet v reálném čase:** Pro výpočet používá aktuální tržní ceny.
* **Rozdíl oproti order_check:** Tato metoda vrací pouze marži, `order_check` validuje celý pokyn.

---

## 🔗 Příklady použití

### 1) Výpočet marže pro jeden obchod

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
        # Vypočítat marži pro 0.10 lotů EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[ÚSPĚCH] Výpočet marže:")
        print(f"  Symbol: EURUSD")
        print(f"  Objem: 0.10 lotů")
        print(f"  Potřebná marže: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Porovnání marže napříč symboly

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
        print(f"Požadavky na marži pro {volume} lotů:\n")
        print(f"{'Symbol':<10} {'Marže':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Marže závisí na reálné ceně a specifikaci symbolu:
            # použijte aktuální kotaci, ne fixní cenu.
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

### 3) Výpočet maximální velikosti pozice

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Vypočítat max velikost pozice s využitím X % volné marže"""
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
        # Získat dostupnou marži
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Výpočet max pozice pro {symbol}:")
        print(f"  Volná marže: ${summary.account_margin_free:,.2f}")
        print(f"  Použití {margin_percent}% = ${available_margin:,.2f}\n")

        # Marže závisí na reálné ceně symbolu; použijte aktuální kotaci.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binární vyhledávání max objemu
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

        print(f"[VÝSLEDEK] Maximální velikost pozice: {best_volume:.2f} lotů")

        # Ověřit konečný výpočet
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Potřebná marže: ${final_result.margin:,.2f}")
        print(f"  Využití marže: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Výpočet marže portfolia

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

    # Plánované portfolio
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Získat aktuální stav účtu
        summary = await account.account_summary()

        print(f"Analýza marže portfolia\n")
        print(f"Aktuální stav:")
        print(f"  Zůstatek: ${summary.account_balance:,.2f}")
        print(f"  Volná marže: ${summary.account_margin_free:,.2f}\n")

        print(f"Plánované obchody:")
        print(f"{'Symbol':<10} {'Objem':<10} {'Marže':<15}")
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
        print(f"{'CELKEM':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Zkontrolovat, zda se portfolio vejde
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Portfolio se vejde!")
            print(f"  Využití marže: {usage_percent:.1f}%")
            print(f"  Zbývající volná marže: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[VAROVÁNÍ] Nedostatečná marže!")
            print(f"  Potřeba: ${total_margin:,.2f}")
            print(f"  Dostupné: ${summary.account_margin_free:,.2f}")
            print(f"  Schodek: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Dimenzování pozice podle využití marže

> **Poznámka:** potřebná marže **není** maximální ztráta obchodu. Tento příklad omezuje **využití marže** jako procento zůstatku; pro dimenzování podle skutečného rizika (potenciální ztráta ke Stop Lossu) použijte `order_calc_profit` s cenou vašeho SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimenzovat pozici omezením využití marže na X % zůstatku"""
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
        # Získat zůstatek účtu
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Marže závisí na reálné ceně symbolu; použijte aktuální kotaci.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Dimenzování pozice podle využití marže pro {symbol}:")
        print(f"  Zůstatek účtu: ${summary.account_balance:,.2f}")
        print(f"  Max využití marže: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Vyzkoušet různé objemy
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Objem':<10} {'Marže':<15} {'% zůstatku':<15}")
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

### 6) Pomocná třída pro výpočet marže

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache výpočtů

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Získat marži s cachováním"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Marže závisí na reálné ceně symbolu; použijte aktuální kotaci.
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
        """Vypočítat efektivní páku pro symbol.

        contract_size je velikost kontraktu symbolu (100000 pouze pro standardní
        FX páry); pro ostatní instrumenty předejte skutečnou velikost kontraktu symbolu.
        """
        # Aktuální cena (symbol_info_tick vrací tick přímo)
        tick = await self.account.symbol_info_tick(symbol)

        # Vypočítat marži pro daný objem
        margin = await self.get_margin(symbol, volume)

        # Hodnota kontraktu = cena * velikost kontraktu * objem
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
        # Vypočítat marži
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marže pro 0.10 lotů EURUSD: ${margin:,.2f}")

        # Vypočítat páku
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Efektivní páka: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Viz také

* [OrderCheck](./order_check.md) - Plná validace pokynu (zahrnuje marži)
* [OrderCalcProfit](./order_calc_profit.md) - Výpočet potenciálního zisku/ztráty
* [OrderSend](./order_send.md) - Provádění pokynů
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Získání informací o marži účtu
