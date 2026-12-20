# Výpočet potenciálního zisku/ztráty

> **Požadavek:** Vypočítat potenciální zisk nebo ztrátu pro plánovanou obchodní operaci.

**Informace o API:**

* **Python API:** `MT5Account.order_calc_profit(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradeFunctions`
* **Proto definice:** `OrderCalcProfit` (definováno v `mt5-term-api-trade-functions.proto`)
* **Enumy v této metodě:** 1 enum s 9 konstantami (1 vstupní)

### RPC

* **Služba:** `mt5_term_api.TradeFunctions`
* **Metoda:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Nízkoúrovňový klient (vygenerovaný):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Vypočítá potenciální zisk/ztrátu pro obchod bez jeho provedení.
* **Proč to potřebujete.** Plánování obchodů, výpočet poměrů rizika/výnosu, dimenzování pozice.
* **Měna účtu.** Vrací zisk/ztrátu v měně vašeho účtu (USD, EUR atd.).

---

## 🎯 Účel

Použijte to k:

* Výpočtu zisku/ztráty před otevřením obchodu
* Určení poměru rizika/výnosu
* Plánování výstupních strategií
* Porovnání ziskovosti napříč symboly
* Výpočtu hodnoty pipu pro různé velikosti lotů
* Projekcím zisku/ztráty portfolia

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OrderCalcProfit - Jak to funguje](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        Vypočítá potenciální zisk/ztrátu pro plánovanou obchodní operaci.

        Returns:
            OrderCalcProfitData: Potenciální zisk/ztráta v měně účtu.
        """
```

**Zpráva požadavku:**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // Order type
  string symbol = 2;                  // Symbol name
  double volume = 3;                  // Trade volume in lots
  double open_price = 4;              // Entry price
  double close_price = 5;             // Exit price
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Požadavek na výpočet zisku                    |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event pro zrušení požadavku (volitelné)       |

**Pole OrderCalcProfitRequest:**

| Pole          | Typ                  | Popis                                |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Typ pokynu (enum)                    |
| `symbol`      | `string`             | Název symbolu (např. "EURUSD")       |
| `volume`      | `double`             | Objem obchodu v lotech               |
| `open_price`  | `double`             | Vstupní cena                         |
| `close_price` | `double`             | Výstupní cena                        |

---

## ⬆️ Výstup

Vrací objekt `OrderCalcProfitData`.

**Pole OrderCalcProfitData:**

| Pole     | Typ      | Popis                                         |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Zisk/ztráta v měně účtu (záporné = ztráta)    |

---

## 🧱 Související enumy (z proto)

### `ENUM_ORDER_TYPE_TF`

Používá se v `OrderCalcProfitRequest` ke specifikaci typu pokynu.

| Název konstanty          | Hodnota | Popis                                |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Tržní pokyn k nákupu                 |
| `ORDER_TYPE_TF_SELL`        | 1     | Tržní pokyn k prodeji               |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Čekající pokyn buy limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Čekající pokyn sell limit           |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Čekající pokyn buy stop             |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Čekající pokyn sell stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Čekající pokyn buy stop limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Čekající pokyn sell stop limit      |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Zavření protilehlou pozicí          |

**Použití:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Přístup k hodnotám enumu
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Návratový kód:** Pro úspěch kontrolujte `returned_code == 0` (validační metody používají 0, ne 10009).
* **Kladné/záporné:** Kladný zisk = výdělek, záporný zisk = ztráta.
* **Měna účtu:** Výsledek je vždy v měně účtu (USD, EUR atd.).
* **Spread není zahrnut:** Tato metoda počítá teoretický zisk - skutečný zisk se může lišit kvůli spreadu a komisím.
* **Použití pro plánování:** Skvělé pro výpočet rizika/výnosu před vstupem do obchodů.
* **Hodnota pipu:** Použijte k výpočtu, kolik je 1 pip pro vaši velikost lotu.

---

## 🔗 Příklady použití

### 1) Výpočet zisku pro obchod BUY

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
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
        # Vypočítat zisk pro BUY 0.10 lotů EURUSD
        # Vstup: 1.10000, Výstup: 1.10100 (zisk 10 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[VÝPOČET ZISKU]")
        print(f"  Vstup: 1.10000")
        print(f"  Výstup: 1.10100")
        print(f"  Objem: 0.10 lotů")
        print(f"  Zisk: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Výpočet ztráty pro obchod SELL

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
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
        # Vypočítat ztrátu pro SELL 0.01 lotů EURUSD
        # Vstup: 1.10000, Výstup: 1.10050 (ztráta 5 pips)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Cena šla proti nám
        )

        result = await account.order_calc_profit(request)

        print(f"[VÝPOČET ZTRÁTY]")
        print(f"  Vstup: 1.10000")
        print(f"  Výstup: 1.10050")
        print(f"  Objem: 0.01 lotů")
        print(f"  Ztráta: ${result.profit:.2f}")  # Bude záporná

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Výpočet poměru rizika/výnosu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips
        take_profit = 1.10100  # TP 10 pips

        # Vypočítat potenciální ztrátu (dosažení SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Vypočítat potenciální zisk (dosažení TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[VAROVÁNÍ] Vypočítané riziko je 0; nelze spočítat poměr R:R.")
            return

        rr_ratio = reward / risk

        print(f"[ANALÝZA RIZIKA/VÝNOSU]")
        print(f"  Vstup: {entry}")
        print(f"  SL: {stop_loss} (Riziko: ${risk:.2f})")
        print(f"  TP: {take_profit} (Výnos: ${reward:.2f})")
        print(f"  Poměr R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Výpočet hodnoty pipu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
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
        # Vypočítat hodnotu 1 pipu pro 0.10 lotů EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # Pohyb o 1 pip
        )

        result = await account.order_calc_profit(request)

        print(f"[VÝPOČET HODNOTY PIPU]")
        print(f"  Symbol: EURUSD")
        print(f"  Objem: 0.10 lotů")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Porovnání ziskovosti napříč symboly

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[POROVNÁNÍ ZISKOVOSTI]")
        print("Stejný pohyb v pipech (10 pips), stejná velikost lotu (0.10)")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"{symbol}: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6) Dimenzování pozice na základě rizika

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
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
        max_risk = 100.00  # Maximální riziko $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 5 pips

        # Vyzkoušet různé velikosti lotů pro nalezení vhodné velikosti
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"Objem: {volume} lotů -> Riziko: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[VAROVÁNÍ] I minimální objem překračuje max riziko ${max_risk}")
        else:
            print(f"\n[DOPORUČENÍ] Použijte {recommended_size} lotů pro max riziko ${max_risk}")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Viz také

* [OrderCalcMargin](./order_calc_margin.md) - Výpočet potřebné marže
* [OrderCheck](./order_check.md) - Validace pokynu před odesláním
* [OrderSend](./order_send.md) - Posílání tržních nebo čekajících pokynů
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Získání aktuálních cen
