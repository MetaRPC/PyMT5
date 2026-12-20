# Beregn påkrævet margin

> **Anmodning:** Beregn den margin, der kræves til en planlagt handelsoperation.

**API-information:**

* **Python API:** `MT5Account.order_calc_margin(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definition:** `OrderCalcMargin` (defineret i `mt5-term-api-trade-functions.proto`)
* **Enums i denne metode:** 1 enum med 9 konstanter (1 input)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Lav-niveau-klient (genereret):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Beregner den påkrævede margin for en handel uden at udføre den.
* **Hvorfor du har brug for det.** Planlæg positionsstørrelse og risikostyring.
* **Kontovaluta.** Returnerer margin i din kontovaluta (USD, EUR osv.).

---

## 🎯 Formål

Brug det til at:

* Beregne marginkrav før handel
* Fastslå maksimal positionsstørrelse for tilgængelig margin
* Planlægge flere positioner
* Risikostyringsberegninger
* Analysere porteføljemargin
* Sammenligne marginkrav på tværs af symboler

---

## 📚 Vejledning

For en detaljeret linje-for-linje-forklaring med eksempler, se:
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
        Calculates the margin required for a planned trade operation.

        Returns:
            OrderCalcMarginData: The required margin in account currency.
        """
```

**Anmodningsbesked:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Anmodning om marginberegning                  |
| `deadline`           | `Optional[datetime]`           | Deadline for operationen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere anmodningen (valgfri)  |

**OrderCalcMarginRequest-felter:**

| Felt         | Type                    | Beskrivelse                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symbolnavn (f.eks. "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Ordretype (enum)                     |
| `volume`     | `double`                | Handelsvolumen i lots                |
| `open_price` | `double`                | Ordrens åbningspris                  |

---

## ⬆️ Output

Returnerer et `OrderCalcMarginData`-objekt med marginberegningen.

**OrderCalcMarginData-felter:**

| Felt     | Type     | Beskrivelse                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Påkrævet margin i kontovaluta        |

---

## 🧱 Relaterede enums (fra proto)

### `ENUM_ORDER_TYPE_TF`

Bruges i `OrderCalcMarginRequest` til at angive ordretype for marginberegning.

| Konstantnavn                  | Værdi | Beskrivelse                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Markeds-BUY-ordre                    |
| `ORDER_TYPE_TF_SELL`          | 1     | Markeds-SELL-ordre                   |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Afventende BUY LIMIT-ordre           |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Afventende SELL LIMIT-ordre          |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Afventende BUY STOP-ordre            |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Afventende SELL STOP-ordre           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Afventende BUY STOP LIMIT-ordre      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Afventende SELL STOP LIMIT-ordre     |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Luk med modsat position              |

**Brug:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Tilgå enum-værdier
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Noter og tips

* **Automatisk genopkobling:** Alle `MT5Account`-metoder har indbygget beskyttelse mod forbigående gRPC-fejl med automatisk genopkobling via `execute_with_reconnect`.
* **Ingen udførelse:** Denne metode beregner kun margin, den udfører IKKE ordrer.
* **Samme anmodning:** Bruger identisk anmodningsstruktur som `order_send`.
* **Leverage-indvirkning:** Resultatet afhænger af symbolets leverage og kontoindstillinger.
* **Realtidsberegning:** Bruger aktuelle markedspriser til beregningen.
* **Forskellig fra order_check:** Denne returnerer kun margin, `order_check` validerer hele ordren.

---

## 🔗 Brugseksempler

### 1) Beregn margin for en enkelt handel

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
        # Beregn margin for 0.10 lots EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCES] Marginberegning:")
        print(f"  Symbol: EURUSD")
        print(f"  Volumen: 0.10 lots")
        print(f"  Påkrævet margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Sammenlign margin på tværs af symboler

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
        print(f"Marginkrav for {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin afhænger af den reelle pris og symbolspecifikationen:
            # brug den aktuelle kurs, ikke en fast pris.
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

### 3) Beregn maksimal positionsstørrelse

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Beregn maks. positionsstørrelse med X% af fri margin"""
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
        # Hent tilgængelig margin
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Beregner maks. position for {symbol}:")
        print(f"  Fri margin: ${summary.account_margin_free:,.2f}")
        print(f"  Bruger {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin afhænger af symbolets reelle pris; brug den aktuelle kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binær søgning efter maks. volumen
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

        print(f"[RESULTAT] Maksimal positionsstørrelse: {best_volume:.2f} lots")

        # Verificer den endelige beregning
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Påkrævet margin: ${final_result.margin:,.2f}")
        print(f"  Marginforbrug: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Beregning af porteføljemargin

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

    # Planlagt portefølje
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Hent aktuel kontotilstand
        summary = await account.account_summary()

        print(f"Analyse af porteføljemargin\n")
        print(f"Aktuel tilstand:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Fri margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Planlagte handler:")
        print(f"{'Symbol':<10} {'Volumen':<10} {'Margin':<15}")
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
        print(f"{'I ALT':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Tjek om porteføljen passer
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Porteføljen passer!")
            print(f"  Marginforbrug: {usage_percent:.1f}%")
            print(f"  Resterende fri margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[ADVARSEL] Utilstrækkelig margin!")
            print(f"  Påkrævet: ${total_margin:,.2f}")
            print(f"  Tilgængelig: ${summary.account_margin_free:,.2f}")
            print(f"  Mangel: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Positionsstørrelse efter marginforbrug

> **Bemærk:** påkrævet margin er **ikke** handlens maksimale tab. Dette eksempel begrænser **marginforbrug** som en procentdel af saldoen; for at dimensionere efter reel risiko (potentielt tab til Stop Loss) skal du bruge `order_calc_profit` med din SL-pris.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimensionér positionen ved at begrænse marginforbruget til X% af saldoen"""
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
        # Hent kontosaldo
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Margin afhænger af symbolets reelle pris; brug den aktuelle kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Positionsstørrelse efter marginforbrug for {symbol}:")
        print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
        print(f"  Maks. marginforbrug: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Test forskellige volumener
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volumen':<10} {'Margin':<15} {'% af saldo':<15}")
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

### 6) Hjælpeklasse til marginberegner

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache beregninger

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Hent margin med caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin afhænger af symbolets reelle pris; brug den aktuelle kurs.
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
        """Beregn effektiv leverage for symbol.

        contract_size er symbolets kontraktstørrelse (100000 kun for standard
        FX-par); for andre instrumenter skal du angive symbolets reelle kontraktstørrelse.
        """
        # Aktuel pris (symbol_info_tick returnerer tick'et direkte)
        tick = await self.account.symbol_info_tick(symbol)

        # Beregn margin for den givne volumen
        margin = await self.get_margin(symbol, volume)

        # Kontraktværdi = pris * contract_size * volumen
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
        # Beregn margin
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margin for 0.10 lots EURUSD: ${margin:,.2f}")

        # Beregn leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effektiv leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OrderCheck](./order_check.md) - Fuld ordrevalidering (inkluderer margin)
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potentiel fortjeneste/tab
* [OrderSend](./order_send.md) - Udfør ordrer
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent kontoens margininformation
