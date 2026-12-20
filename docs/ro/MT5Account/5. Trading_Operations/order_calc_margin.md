# Calculul marjei necesare

> Calculează marja necesară pentru o tranzacție planificată.

**Date despre API:**

* **API Python:** `MT5Account.order_calc_margin(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradeFunctions`
* **Definiție Protobuf:** `OrderCalcMargin` (definit în `mt5-term-api-trade-functions.proto`)
* **Enumerări:** Cererea folosește o enumerare cu nouă constante.

### RPC

* **Serviciu:** `mt5_term_api.TradeFunctions`
* **Metodă:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Client generat de nivel jos:** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Calculează marja necesară fără a executa tranzacția.
* **De ce e utilă.** Poți alege volumul poziției și planifica utilizarea marjei.
* **Moneda rezultatului.** Suma este exprimată în moneda contului, de exemplu USD sau EUR.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* calcula marja necesară înainte de tranzacționare;
* stabili volumul maxim în funcție de marja disponibilă;
* planifica deschiderea mai multor poziții;
* efectua calcule de gestionare a riscului;
* analiza marja la nivelul portofoliului;
* compara cerințele de marjă ale mai multor instrumente.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OrderCalcMargin— cum funcționează](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Calculează marja necesară pentru o tranzacție planificată.

        Rezultat:
            OrderCalcMarginData: Marja necesară în moneda contului.
        """
```

**Mesajul cererii:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Numele instrumentului
  ENUM_ORDER_TYPE_TF order_type = 2;  // Tipul ordinului
  double volume = 3;            // Volumul tranzacției, în loturi
  double open_price = 4;        // Prețul de deschidere
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request` | `OrderCalcMarginRequest` | Cererea de calcul al marjei |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

**Câmpurile cererii OrderCalcMarginRequest:**

| Câmp         | Tip                     | Descriere                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol` | `string` | Numele instrumentului, de exemplu EURUSD |
| `order_type` | `ENUM_ORDER_TYPE_TF` | Tipul ordinului (enumerare) |
| `volume` | `double` | Volumul tranzacției, în loturi |
| `open_price` | `double` | Prețul de deschidere al ordinului |

---

## ⬆️ Rezultat

Metoda returnează calculul marjei într-un obiect `OrderCalcMarginData`.

**Câmpurile obiectului OrderCalcMarginData:**

| Câmp     | Tip      | Descriere                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Marja necesară, în moneda contului |

---

## 🧱 Enumerări din definițiile Protobuf

### `ENUM_ORDER_TYPE_TF`

Enumerarea stabilește tipul ordinului în `OrderCalcMarginRequest`.

| Constantă                 | Value | Descriere                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY` | 0 | Ordin de cumpărare la piață |
| `ORDER_TYPE_TF_SELL` | 1 | Ordin de vânzare la piață |
| `ORDER_TYPE_TF_BUY_LIMIT` | 2 | Ordin în așteptare Buy Limit |
| `ORDER_TYPE_TF_SELL_LIMIT` | 3 | Ordin în așteptare Sell Limit |
| `ORDER_TYPE_TF_BUY_STOP` | 4 | Ordin în așteptare Buy Stop |
| `ORDER_TYPE_TF_SELL_STOP` | 5 | Ordin în așteptare Sell Stop |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6 | Ordin în așteptare Buy Stop Limit |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Ordin în așteptare Sell Stop Limit |
| `ORDER_TYPE_TF_CLOSE_BY` | 8 | Închidere prin poziție opusă |

**Utilizare:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Accesează valorile enumerării
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` gestionează erorile gRPC temporare.
* **Estimare:** Apelul calculează marja fără a plasa un ordin.
* **Date de intrare:** Transmite instrumentul, tipul ordinului, volumul și prețul de deschidere în `OrderCalcMarginRequest`.
* **Levier:** Rezultatul depinde de specificațiile instrumentului și de setările contului.
* **Preț:** Pentru o estimare la piață, transmite cotația curentă.
* **Validare completă:** Metoda returnează marja. Pentru a valida întreaga cerere, folosește `order_check`.

---

## 🔗 Exemple de utilizare

### 1) Calculează marja unei tranzacții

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
        # Calculează marja pentru 0,10 loturi EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[OK] Calculul marjei:")
        print(f"  Instrument: EURUSD")
        print(f"  Volum: 0,10 loturi")
        print(f"  Marjă necesară: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Compară cerințele de marjă pentru mai multe instrumente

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
        print(f"Marjă necesară pentru {volume} loturi:\n")
        print(f"{'Simbol':<10} {'Marjă':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Marja depinde de preț și de specificațiile instrumentului.
            # Folosește cotația curentă pentru estimare.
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

### 3) Calculează volumul maxim al poziției

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calculează volumul maxim folosind un procent din marja disponibilă."""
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
        # Citește marja disponibilă
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Calculez volumul maxim pentru {symbol}:")
        print(f"  Marjă disponibilă: ${summary.account_margin_free:,.2f}")
        print(f"  Procent folosit: {margin_percent}% = ${available_margin:,.2f}\n")

        # Pentru estimarea marjei, folosește cotația curentă a instrumentului.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Găsește volumul maxim prin căutare binară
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

        print(f"[REZULTAT] Volumul maxim al poziției: {best_volume:.2f} loturi")

        # Verifică rezultatul final
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Marjă necesară: ${final_result.margin:,.2f}")
        print(f"  Procent din marja disponibilă folosit: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Calculează marja unui portofoliu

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

    # Portofoliul planificat
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Citește starea curentă a contului
        summary = await account.account_summary()

        print(f"Analiza marjei portofoliului\n")
        print(f"Starea curentă a contului:")
        print(f"  Sold: ${summary.account_balance:,.2f}")
        print(f"  Marjă disponibilă: ${summary.account_margin_free:,.2f}\n")

        print(f"Tranzacții planificate:")
        print(f"{'Simbol':<10} {'Volum':<10} {'Marjă':<15}")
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

        # Verifică dacă marja disponibilă acoperă portofoliul
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Marja disponibilă acoperă portofoliul")
            print(f"  Procent de marjă utilizat: {usage_percent:.1f}%")
            print(f"  Marjă disponibilă rămasă: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[ATENȚIE] Marjă insuficientă")
            print(f"  Necesară: ${total_margin:,.2f}")
            print(f"  Disponibilă: ${summary.account_margin_free:,.2f}")
            print(f"  Deficit: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Alege volumul în funcție de marja utilizată

> Exemplul limitează marja utilizată la un procent din sold. Pentru a dimensiona poziția în funcție de pierderea potențială până la Stop Loss, folosește `order_calc_profit` cu prețul SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Alege volumul limitând marja utilizată la un procent din sold."""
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
        # Citește soldul contului
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Pentru estimarea marjei, folosește cotația curentă a instrumentului.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Calculul volumului pe baza marjei pentru {symbol}:")
        print(f"  Soldul contului: ${summary.account_balance:,.2f}")
        print(f"  Marjă utilizată maximă: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Încearcă mai multe volume
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volum':<10} {'Marjă':<15} {'% din sold':<15}")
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

            status = "[OK]" if margin_percent <= max_margin_percent else "[DEPĂȘIT]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Creează o clasă pentru calculul marjei

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Memorează rezultatele calculelor

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Calculează marja și memorează rezultatul."""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Pentru estimarea marjei, folosește cotația curentă a instrumentului.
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
        """Calculează levierul efectiv pentru instrument.

        contract_size reprezintă mărimea contractului. Pentru perechile valutare
        standard este 100.000, iar pentru alte instrumente transmite valoarea lor reală.
        """
        # Citește prețul curent. symbol_info_tick returnează direct cotația.
        tick = await self.account.symbol_info_tick(symbol)

        # Calculează marja pentru volumul dat
        margin = await self.get_margin(symbol, volume)

        # Valoarea contractului = preț × mărimea contractului × volum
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
        # Calculează marja
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marjă pentru 0,10 loturi EURUSD: ${margin:,.2f}")

        # Calculează levierul
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Levier efectiv: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vezi și

* [OrderCheck](./order_check.md) — validează întreaga cerere, inclusiv marja.
* [OrderCalcProfit](./order_calc_profit.md) — estimează profitul sau pierderea.
* [OrderSend](./order_send.md) — trimite ordine.
* [AccountSummary](../1.%20Account_Information/account_summary.md) — consultă marja contului.
