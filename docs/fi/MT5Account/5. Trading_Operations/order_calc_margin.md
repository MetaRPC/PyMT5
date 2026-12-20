# Laske vaadittu marginaali

> **Pyyntö:** Laske marginaali, joka vaaditaan suunnitellulle kaupankäyntioperaatiolle.

**API-tiedot:**

* **Python API:** `MT5Account.order_calc_margin(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradeFunctions`
* **Proto-määritelmä:** `OrderCalcMargin` (määritelty tiedostossa `mt5-term-api-trade-functions.proto`)
* **Tämän metodin enumit:** 1 enum, jossa 9 vakiota (1 syöte)

### RPC

* **Palvelu:** `mt5_term_api.TradeFunctions`
* **Metodi:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Matalan tason asiakas (generoitu):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Vain olennaiset

* **Mikä se on.** Laskee kaupan vaatiman marginaalin suorittamatta sitä.
* **Miksi tarvitset sitä.** Suunnittele position koko ja riskienhallinta.
* **Tilin valuutta.** Palauttaa marginaalin tilisi valuutassa (USD, EUR jne.).

---

## 🎯 Tarkoitus

Käytä sitä:

* Marginaalivaatimusten laskemiseen ennen kaupankäyntiä
* Käytettävissä olevan marginaalin mukaisen enimmäisposition koon määrittämiseen
* Useiden positioiden suunnitteluun
* Riskienhallintalaskelmiin
* Salkun marginaalianalyysiin
* Marginaalivaatimusten vertailuun eri symbolien välillä

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderCalcMargin - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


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
        Laskee marginaalin, joka vaaditaan suunnitellulle kaupankäyntioperaatiolle.

        Returns:
            OrderCalcMarginData: Vaadittu marginaali tilin valuutassa.
        """
```

**Pyyntöviesti:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Marginaalin laskentapyyntö                    |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

**OrderCalcMarginRequest-kentät:**

| Kenttä       | Tyyppi                  | Kuvaus                               |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Symbolin nimi (esim. "EURUSD")       |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Toimeksiannon tyyppi (enum)          |
| `volume`     | `double`                | Kaupan volyymi loteissa              |
| `open_price` | `double`                | Toimeksiannon avaushinta             |

---

## ⬆️ Tuloste

Palauttaa `OrderCalcMarginData`-objektin, joka sisältää marginaalin laskennan.

**OrderCalcMarginData-kentät:**

| Kenttä   | Tyyppi   | Kuvaus                               |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Vaadittu marginaali tilin valuutassa |

---

## 🧱 Liittyvät enumit (protosta)

### `ENUM_ORDER_TYPE_TF`

Käytetään `OrderCalcMarginRequest`-pyynnössä määrittämään toimeksiannon tyyppi marginaalin laskentaa varten.

| Vakion nimi                   | Arvo  | Kuvaus                               |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Markkinaostotoimeksianto             |
| `ORDER_TYPE_TF_SELL`          | 1     | Markkinamyyntitoimeksianto           |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Buy Limit -odottava toimeksianto     |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Sell Limit -odottava toimeksianto    |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Buy Stop -odottava toimeksianto      |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Sell Stop -odottava toimeksianto     |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Buy Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Sell Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Ei suoritusta:** Tämä metodi vain laskee marginaalin, EI suorita toimeksiantoja.
* **Sama pyyntö:** Käyttää samaa pyyntörakennetta kuin `order_send`.
* **Vipuvaikutuksen merkitys:** Tulos riippuu symbolin vipuvaikutuksesta ja tilin asetuksista.
* **Reaaliaikainen laskenta:** Käyttää laskentaan nykyisiä markkinahintoja.
* **Eroaa order_checkistä:** Tämä palauttaa vain marginaalin, `order_check` validoi koko toimeksiannon.

---

## 🔗 Käyttöesimerkit

### 1) Laske marginaali yksittäiselle kaupalle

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
        # Laske marginaali 0.10 lotille EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Marginaalin laskenta:")
        print(f"  Symboli: EURUSD")
        print(f"  Volyymi: 0.10 lots")
        print(f"  Vaadittu marginaali: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Vertaa marginaalia eri symbolien välillä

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
        print(f"Marginaalivaatimukset {volume} lotille:\n")
        print(f"{'Symboli':<10} {'Marginaali':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Marginaali riippuu todellisesta hinnasta ja symbolin spesifikaatiosta:
            # käytä nykyistä noteerausta, älä kiinteää hintaa.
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

### 3) Laske enimmäisposition koko

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Laske position enimmäiskoko käyttäen X% vapaasta marginaalista"""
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
        # Hae käytettävissä oleva marginaali
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Lasketaan enimmäispositio symbolille {symbol}:")
        print(f"  Vapaa marginaali: ${summary.account_margin_free:,.2f}")
        print(f"  Käytetään {margin_percent}% = ${available_margin:,.2f}\n")

        # Marginaali riippuu symbolin todellisesta hinnasta; käytä nykyistä noteerausta.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Binäärihaku enimmäisvolyymille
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

        print(f"[RESULT] Position enimmäiskoko: {best_volume:.2f} lots")

        # Varmista lopullinen laskenta
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Vaadittu marginaali: ${final_result.margin:,.2f}")
        print(f"  Marginaalin käyttö: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Salkun marginaalin laskenta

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

    # Suunniteltu salkku
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Hae tilin nykyinen tila
        summary = await account.account_summary()

        print(f"Salkun marginaalianalyysi\n")
        print(f"Nykyinen tila:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Vapaa marginaali: ${summary.account_margin_free:,.2f}\n")

        print(f"Suunnitellut kaupat:")
        print(f"{'Symboli':<10} {'Volyymi':<10} {'Marginaali':<15}")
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

        # Tarkista, mahtuuko salkku käytettävissä olevaan marginaaliin
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Salkku mahtuu!")
            print(f"  Marginaalin käyttö: {usage_percent:.1f}%")
            print(f"  Jäljellä oleva vapaa marginaali: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Riittämätön marginaali!")
            print(f"  Vaadittu: ${total_margin:,.2f}")
            print(f"  Käytettävissä: ${summary.account_margin_free:,.2f}")
            print(f"  Vajaus: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Position koon määritys marginaalin käytön mukaan

> **Huomautus:** vaadittu marginaali **ei ole** kaupan enimmäistappio. Tämä esimerkki rajaa **marginaalin käytön** prosenttiosuutena saldosta; mitoittaaksesi todellisen riskin mukaan (mahdollinen tappio Stop Lossiin asti) käytä `order_calc_profit`-metodia SL-hinnallasi.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Mitoita positio rajaamalla marginaalin käyttö X%:iin saldosta"""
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
        # Hae tilin saldo
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Marginaali riippuu symbolin todellisesta hinnasta; käytä nykyistä noteerausta.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Position koon määritys marginaalin käytön mukaan symbolille {symbol}:")
        print(f"  Tilin saldo: ${summary.account_balance:,.2f}")
        print(f"  Marginaalin enimmäiskäyttö: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Testaa eri volyymeja
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volyymi':<10} {'Marginaali':<15} {'% saldosta':<15}")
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

### 6) Marginaalilaskurin apuluokka

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Välimuistita laskelmat

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Hae marginaali välimuistin avulla"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Marginaali riippuu symbolin todellisesta hinnasta; käytä nykyistä noteerausta.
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
        """Laske symbolin tehollinen vipuvaikutus.

        contract_size on symbolin sopimuskoko (100000 vain vakiomuotoisille
        FX-pareille); muille instrumenteille välitä symbolin todellinen sopimuskoko.
        """
        # Nykyinen hinta (symbol_info_tick palauttaa tickin suoraan)
        tick = await self.account.symbol_info_tick(symbol)

        # Laske marginaali annetulle volyymille
        margin = await self.get_margin(symbol, volume)

        # Sopimusarvo = hinta * contract_size * volyymi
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
        # Laske marginaali
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Marginaali 0.10 lotille EURUSD: ${margin:,.2f}")

        # Laske vipuvaikutus
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Tehollinen vipuvaikutus: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Katso myös

* [OrderCheck](./order_check.md) - Täysi toimeksiannon validointi (sisältää marginaalin)
* [OrderCalcProfit](./order_calc_profit.md) - Laske mahdollinen voitto/tappio
* [OrderSend](./order_send.md) - Suorita toimeksiantoja
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hae tilin marginaalitiedot
