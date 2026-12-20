# Beregn nødvendig margin

> **Forespørsel:** Beregn marginen som trengs for en planlagt handelsoperasjon.

**API-informasjon:**

* **Python-API:** `MT5Account.order_calc_margin(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.TradeFunctions`
* **Proto-definisjon:** `OrderCalcMargin` (definert i `mt5-term-api-trade-functions.proto`)
* **Enum i denne metoden:** 1 enum med 9 konstanter (1 inndata)

### RPC

* **Tjeneste:** `mt5_term_api.TradeFunctions`
* **Metode:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Lavnivåklient (generert):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Beregner nødvendig margin for en handel uten å utføre den.
* **Hvorfor du trenger det.** Planlegg posisjonsstørrelse og risikostyring.
* **Kontovaluta.** Returnerer margin i kontovalutaen din (USD, EUR osv.).

---

## 🎯 Formål

Bruk den til å:

* Beregne margin-krav før handel
* Finne største posisjonsstørrelse for tilgjengelig margin
* Planlegge flere posisjoner
* Gjøre beregninger for risikostyring
* Analysere porteføljemargin
* Sammenligne margin-krav på tvers av symboler

---

## 📚 Veiledning

For en detaljert forklaring linje for linje med eksempler, se:
**[OrderCalcMargin - Slik virker det](../HOW_IT_WORK/5.%20Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Beregner marginen som trengs for en planlagt handelsoperasjon.

        Returnerer:
            OrderCalcMarginData: Nødvendig margin i kontovaluta.
        """
```

**Forespørselsmelding:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbolnavn
  ENUM_ORDER_TYPE_TF order_type = 2;  // Ordretype
  double volume = 3;            // Handelsvolum i lot
  double open_price = 4;        // Åpningspris for ordren
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Forespørsel om marginberegning                |
| `deadline`           | `Optional[datetime]`           | Deadline for operasjonen (valgfri)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte forespørselen (valgfri)|

**Felt i OrderCalcMarginRequest:**

| Felt         | Type                    | Beskrivelse                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symbolnavn (f.eks. "EURUSD")         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Ordretype (enum)                     |
| `volume`     | `double`                | Handelsvolum i lot                   |
| `open_price` | `double`                | Åpningspris for ordren               |

---

## ⬆️ Utdata

Returnerer et `OrderCalcMarginData`-objekt med marginberegningen.

**Felt i OrderCalcMarginData:**

| Felt     | Type     | Beskrivelse                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Nødvendig margin i kontovaluta       |

---

## 🧱 Relaterte enum (fra proto)

### `ENUM_ORDER_TYPE_TF`

Brukes i `OrderCalcMarginRequest` for å angi ordretype for marginberegning.

| Konstantnavn                  | Verdi | Beskrivelse                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Markedsordre for kjøp                |
| `ORDER_TYPE_TF_SELL`          | 1     | Markedsordre for salg                |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Ventende Buy Limit-ordre             |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Ventende Sell Limit-ordre            |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Ventende Buy Stop-ordre              |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Ventende Sell Stop-ordre             |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Ventende Buy Stop Limit-ordre        |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Ventende Sell Stop Limit-ordre       |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Lukk mot motsatt posisjon            |

**Bruk:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Få tilgang til enum-verdier
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle `MT5Account`-metoder har innebygd beskyttelse mot forbigående gRPC-feil med automatisk ny tilkobling via `execute_with_reconnect`.
* **Ingen utførelse:** Denne metoden beregner bare margin, den utfører IKKE ordre.
* **Samme forespørsel:** Bruker identisk forespørselsstruktur som `order_send`.
* **Leverage-påvirkning:** Resultatet avhenger av symbol-leverage og kontoinnstillinger.
* **Sanntidsberegning:** Bruker gjeldende markedspriser i beregningen.
* **Annerledes enn order_check:** Denne returnerer bare margin, `order_check` validerer hele ordren.

---

## 🔗 Brukseksempler

### 1) Beregn margin for én handel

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
        # Beregn margin for 0.10 lot EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Marginberegning:")
        print(f"  Symbol: EURUSD")
        print(f"  Volum: 0.10 lot")
        print(f"  Nødvendig margin: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Sammenlign margin på tvers av symboler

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
        print(f"Margin-krav for {volume} lot:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Margin avhenger av den faktiske prisen og symbolspesifikasjonen:
            # bruk gjeldende kurs, ikke en fast pris.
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

### 3) Beregn største posisjonsstørrelse

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Beregn største posisjonsstørrelse med X % av ledig margin"""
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
        # Hent tilgjengelig margin
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Beregner største posisjon for {symbol}:")
        print(f"  Ledig margin: ${summary.account_margin_free:,.2f}")
        print(f"  Bruker {margin_percent}% = ${available_margin:,.2f}\n")

        # Margin avhenger av symbolets faktiske pris; bruk gjeldende kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binærsøk etter største volum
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

        print(f"[RESULT] Største posisjonsstørrelse: {best_volume:.2f} lot")

        # Verifiser den endelige beregningen
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Nødvendig margin: ${final_result.margin:,.2f}")
        print(f"  Marginbruk: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Marginberegning for portefølje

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
        # Hent gjeldende kontotilstand
        summary = await account.account_summary()

        print(f"Analyse av porteføljemargin\n")
        print(f"Gjeldende tilstand:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Ledig margin: ${summary.account_margin_free:,.2f}\n")

        print(f"Planlagte handler:")
        print(f"{'Symbol':<10} {'Volum':<10} {'Margin':<15}")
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

        # Sjekk om porteføljen får plass
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Porteføljen får plass!")
            print(f"  Marginbruk: {usage_percent:.1f}%")
            print(f"  Gjenstående ledig margin: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Utilstrekkelig margin!")
            print(f"  Nødvendig: ${total_margin:,.2f}")
            print(f"  Tilgjengelig: ${summary.account_margin_free:,.2f}")
            print(f"  Mangel: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Posisjonsstørrelse etter marginbruk

> **Merknad:** nødvendig margin er **ikke** det maksimale tapet i handelen. Dette eksempelet begrenser **marginbruk** som prosent av saldo; for å dimensjonere etter reell risiko (potensielt tap til Stop Loss) bruker du `order_calc_profit` med SL-prisen din.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimensjoner posisjonen ved å begrense marginbruk til X % av saldo"""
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

        # Margin avhenger av symbolets faktiske pris; bruk gjeldende kurs.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Posisjonsstørrelse etter marginbruk for {symbol}:")
        print(f"  Kontosaldo: ${summary.account_balance:,.2f}")
        print(f"  Maks marginbruk: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Test ulike volumer
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volum':<10} {'Margin':<15} {'% av saldo':<15}")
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

### 6) Hjelpeklasse for marginberegning

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Hurtiglagre beregninger

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Hent margin med hurtiglager"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Margin avhenger av symbolets faktiske pris; bruk gjeldende kurs.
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
        """Beregn effektiv leverage for symbolet.

        contract_size er symbolets kontraktstørrelse (100000 bare for standard
        FX-par); for andre instrumenter sender du symbolets faktiske kontraktstørrelse.
        """
        # Gjeldende pris (symbol_info_tick returnerer ticken direkte)
        tick = await self.account.symbol_info_tick(symbol)

        # Beregn margin for det gitte volumet
        margin = await self.get_margin(symbol, volume)

        # Kontraktsverdi = pris * contract_size * volum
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
        print(f"Margin for 0.10 lot EURUSD: ${margin:,.2f}")

        # Beregn leverage
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Effektiv leverage: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Se også

* [OrderCheck](./order_check.md) - Full ordrevalidering (inkluderer margin)
* [OrderCalcProfit](./order_calc_profit.md) - Beregn potensiell fortjeneste/tap
* [OrderSend](./order_send.md) - Utfør ordre
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hent margininfo for kontoen
