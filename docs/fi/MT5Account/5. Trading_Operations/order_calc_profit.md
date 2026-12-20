# Laske mahdollinen voitto/tappio

> **Pyyntö:** Laske mahdollinen voitto tai tappio suunnitellulle kaupankäyntioperaatiolle.

**API-tiedot:**

* **Python API:** `MT5Account.order_calc_profit(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradeFunctions`
* **Proto-määritelmä:** `OrderCalcProfit` (määritelty tiedostossa `mt5-term-api-trade-functions.proto`)
* **Tämän metodin enumit:** 1 enum, jossa 9 vakiota (1 syöte)

### RPC

* **Palvelu:** `mt5_term_api.TradeFunctions`
* **Metodi:** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **Matalan tason asiakas (generoitu):** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 Vain olennaiset

* **Mikä se on.** Laskee kaupan mahdollisen voiton/tappion suorittamatta sitä.
* **Miksi tarvitset sitä.** Suunnittele kauppoja, laske riski/tuotto-suhteita ja position kokoa.
* **Tilin valuutta.** Palauttaa voiton/tappion tilisi valuutassa (USD, EUR jne.).

---

## 🎯 Tarkoitus

Käytä sitä:

* Voiton/tappion laskemiseen ennen kaupan avaamista
* Riski/tuotto-suhteen määrittämiseen
* Poistumisstrategioiden suunnitteluun
* Kannattavuuden vertailuun eri symbolien välillä
* Pip-arvon laskemiseen eri lot-kooille
* Salkun voitto/tappio-ennusteisiin

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderCalcProfit - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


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
        Laskee mahdollisen voiton/tappion suunnitellulle kaupankäyntioperaatiolle.

        Returns:
            OrderCalcProfitData: Mahdollinen voitto/tappio tilin valuutassa.
        """
```

**Pyyntöviesti:**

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

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | Voiton laskentapyyntö                         |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

**OrderCalcProfitRequest-kentät:**

| Kenttä        | Tyyppi               | Kuvaus                               |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | Toimeksiannon tyyppi (enum)          |
| `symbol`      | `string`             | Symbolin nimi (esim. "EURUSD")       |
| `volume`      | `double`             | Kaupan volyymi loteissa              |
| `open_price`  | `double`             | Sisääntulohinta                      |
| `close_price` | `double`             | Poistumishinta                       |

---

## ⬆️ Tuloste

Palauttaa `OrderCalcProfitData`-objektin.

**OrderCalcProfitData-kentät:**

| Kenttä   | Tyyppi   | Kuvaus                                        |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | Voitto/tappio tilin valuutassa (negatiivinen = tappio) |

---

## 🧱 Liittyvät enumit (protosta)

### `ENUM_ORDER_TYPE_TF`

Käytetään `OrderCalcProfitRequest`-pyynnössä määrittämään toimeksiannon tyyppi.

| Vakion nimi              | Arvo  | Kuvaus                               |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | Markkinaostotoimeksianto             |
| `ORDER_TYPE_TF_SELL`        | 1     | Markkinamyyntitoimeksianto           |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | Buy Limit -odottava toimeksianto     |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | Sell Limit -odottava toimeksianto    |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | Buy Stop -odottava toimeksianto      |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | Sell Stop -odottava toimeksianto     |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | Buy Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | Sell Stop Limit -odottava toimeksianto |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Käytä enum-arvoja
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Paluukoodi:** Tarkista `returned_code == 0` onnistumisen varmistamiseksi (validointimetodit käyttävät arvoa 0, ei 10009).
* **Positiivinen/negatiivinen:** Positiivinen voitto = tuotto, negatiivinen voitto = tappio.
* **Tilin valuutta:** Tulos on aina tilin valuutassa (USD, EUR jne.).
* **Spread ei sisälly:** Tämä laskee teoreettisen voiton - todellinen voitto voi poiketa spreadin ja komissioiden vuoksi.
* **Käytä suunnitteluun:** Erinomainen riski/tuoton laskemiseen ennen kauppoihin ryhtymistä.
* **Pip-arvo:** Käytä laskeaksesi, kuinka paljon 1 pip on arvoltaan lot-koollasi.

---

## 🔗 Käyttöesimerkit

### 1) Laske voitto BUY-kaupalle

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
        # Laske voitto BUY-kaupalle 0.10 lots EURUSD
        # Sisääntulo: 1.10000, poistuminen: 1.10100 (10 pips voitto)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[VOITON LASKENTA]")
        print(f"  Sisääntulo: 1.10000")
        print(f"  Poistuminen: 1.10100")
        print(f"  Volyymi: 0.10 lots")
        print(f"  Voitto: ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2) Laske tappio SELL-kaupalle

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
        # Laske tappio SELL-kaupalle 0.01 lots EURUSD
        # Sisääntulo: 1.10000, poistuminen: 1.10050 (5 pips tappio)
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # Hinta liikkui meitä vastaan
        )

        result = await account.order_calc_profit(request)

        print(f"[TAPPION LASKENTA]")
        print(f"  Sisääntulo: 1.10000")
        print(f"  Poistuminen: 1.10050")
        print(f"  Volyymi: 0.01 lots")
        print(f"  Tappio: ${result.profit:.2f}")  # Tulee olemaan negatiivinen

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3) Laske riski/tuotto-suhde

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
        stop_loss = 1.09950  # 5 pips SL
        take_profit = 1.10100  # 10 pips TP

        # Laske mahdollinen tappio (SL osuu)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Laske mahdollinen voitto (TP osuu)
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
            print("[WARNING] Laskettu riski on 0; R:R-suhdetta ei voida laskea.")
            return

        rr_ratio = reward / risk

        print(f"[RISKI/TUOTTO-ANALYYSI]")
        print(f"  Sisääntulo: {entry}")
        print(f"  SL: {stop_loss} (Riski: ${risk:.2f})")
        print(f"  TP: {take_profit} (Tuotto: ${reward:.2f})")
        print(f"  R:R-suhde: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4) Laske pip-arvo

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
        # Laske 1 pipin arvo 0.10 lotille EURUSD
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pipin liike
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP-ARVON LASKENTA]")
        print(f"  Symboli: EURUSD")
        print(f"  Volyymi: 0.10 lots")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5) Vertaa kannattavuutta eri symbolien välillä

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
        print("[KANNATTAVUUDEN VERTAILU]")
        print("Sama pip-liike (10 pips), sama lot-koko (0.10)")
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

### 6) Position koon määritys riskin perusteella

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
        max_risk = 100.00  # Enintään $100 riski
        entry = 1.10000
        stop_loss = 1.09950  # 5 pips SL

        # Testaa eri lot-kokoja sopivan koon löytämiseksi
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

            print(f"Volyymi: {volume} lots -> Riski: ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] Jopa vähimmäisvolyymi ylittää ${max_risk} enimmäisriskin")
        else:
            print(f"\n[RECOMMENDATION] Käytä {recommended_size} lots enintään ${max_risk} riskille")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 Katso myös

* [OrderCalcMargin](./order_calc_margin.md) - Laske vaadittu marginaali
* [OrderCheck](./order_check.md) - Validoi toimeksianto ennen lähettämistä
* [OrderSend](./order_send.md) - Lähetä markkina- tai odottavia toimeksiantoja
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hae nykyiset hinnat
