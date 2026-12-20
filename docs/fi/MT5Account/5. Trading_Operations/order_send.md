# Lähetä markkina- tai odottava toimeksianto

> **Pyyntö:** Lähetä markkina- tai odottava toimeksianto kaupankäyntipalvelimelle.

**API-tiedot:**

* **Python API:** `MT5Account.order_send(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradingHelper`
* **Proto-määritelmä:** `OrderSend` (määritelty tiedostossa `mt5-term-api-trading-helper.proto`)
* **Tämän metodin enumit:** 2 enumia, joissa 13 vakiota (2 syötettä)

### RPC

* **Palvelu:** `mt5_term_api.TradingHelper`
* **Metodi:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Matalan tason asiakas (generoitu):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 Vain olennaiset

* **Mikä se on.** Lähettää markkina- tai odottavia toimeksiantoja MT5-kaupankäyntipalvelimelle.
* **Miksi tarvitset sitä.** Ensisijainen metodi positioiden avaamiseen ja odottavien toimeksiantojen asettamiseen.
* **Onnistumiskoodi.** Paluukoodi 10009 tarkoittaa onnistumista.

---

## 🎯 Tarkoitus

Käytä sitä:

* Markkinapositioiden avaamiseen (BUY tai SELL)
* Odottavien toimeksiantojen asettamiseen (LIMIT, STOP, STOP_LIMIT)
* Stop Loss- ja Take Profit -tasojen asettamiseen
* Toimeksiannon voimassaolon määrittämiseen
* Toimeksiantojen kommenttien ja magic numbereiden lisäämiseen

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderSend - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Lähettää markkina- tai odottavan toimeksiannon kaupankäyntipalvelimelle asynkronisesti.

        Returns:
            OrderSendData: Vastaus, joka sisältää deal-/order-vahvistustiedot.
        """
```

**Pyyntöviesti:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Toimeksiantopyyntö (katso kentät yllä)        |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `OrderSendData`-objektin.

**OrderSendData-kentät:**

| Kenttä                        | Tyyppi    | Kuvaus                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Paluukoodi (10009 = onnistui)        |
| `deal`                        | `uint32`  | Deal ticket (markkinatoimeksiannoille) |
| `order`                       | `uint32`  | Order ticket (odottaville toimeksiannoille) |
| `volume`                      | `double`  | Suoritettu volyymi                   |
| `price`                       | `double`  | Suoritushinta                        |
| `bid`                         | `double`  | Nykyinen Bid-hinta                   |
| `ask`                         | `double`  | Nykyinen Ask-hinta                   |
| `comment`                     | `string`  | Broker-kommentti                     |
| `request_id`                  | `uint32`  | Pyynnön ID                           |
| `ret_code_external`           | `uint64`  | Ulkoinen paluukoodi                  |
| `returned_string_code`        | `string`  | Paluukoodi merkkijonona              |
| `returned_code_description`   | `string`  | Paluukoodin kuvaus                   |

---

## 🧱 Liittyvät enumit (protosta)

### `TMT5_ENUM_ORDER_TYPE`

Käytetään `OrderSendRequest`-pyynnössä määrittämään toimeksiannon tyyppi.

| Vakion nimi                       | Arvo  | Kuvaus                               |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Markkinaostotoimeksianto             |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Markkinamyyntitoimeksianto           |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Buy Limit -odottava toimeksianto     |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Sell Limit -odottava toimeksianto    |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Buy Stop -odottava toimeksianto      |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Sell Stop -odottava toimeksianto     |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Buy Stop Limit -odottava toimeksianto |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Sell Stop Limit -odottava toimeksianto |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Sulkeminen vastakkaisella positiolla |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Käytä enum-arvoja
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Käytetään `OrderSendRequest`-pyynnössä määrittämään toimeksiannon voimassaoloaika.

| Vakion nimi                     | Arvo  | Kuvaus                               |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Voimassa peruutukseen asti           |
| `TMT5_ORDER_TIME_DAY`           | 1     | Voimassa nykyisen kaupankäyntipäivän loppuun |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Voimassa määritettyyn päivämäärään asti |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Voimassa määritettyyn päivään asti   |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Käytä enum-arvoja
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Paluukoodi:** Tarkista aina `returned_code == 10009` onnistumisen varmistamiseksi.
* **Markkina vs. odottava:** Käytä operaatiota 0 (BUY) tai 1 (SELL) markkinatoimeksiannoille, muita koodeja odottaville toimeksiannoille.
* **Slippage:** Aseta sopiva slippage markkinatoimeksiannoille salliaksesi hinnan liikkeen.
* **Volyymi:** Volyymi määritetään loteissa (esim. 0.01 = 1 mikrolotti).
* **SL/TP:** Voidaan asettaa toimeksiannon antamisen yhteydessä tai muokata myöhemmin.
* **Magic number:** Käytä `expert_id`-kenttää tunnistaaksesi EA:si toimeksiannot.
* **Tulos (deal/order):** `order_send` palauttaa `deal`-arvon (deal ID) ja `order`-arvon (odottavan toimeksiannon ticket). Muokataksesi tai sulkeaksesi tuloksena syntyvän **position**, älä käytä `deal`-arvoa position ticketinä: hae ticket kohteesta `opened_orders().position_infos`.
* **Validointi:** Käytä `order_check`-metodia ennen lähettämistä toimeksiannon validoimiseksi.

---

## 🔗 Käyttöesimerkit

### 1) Lähetä BUY-markkinatoimeksianto

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Luo BUY-markkinatoimeksiantopyyntö
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 mikrolotti)
            price=0,      # 0 markkinatoimeksiannoille
            slippage=20,  # enintään 20 points slippage
            stop_loss=0,  # Ei SL:ää
            take_profit=0,  # Ei TP:tä
            comment="Market BUY",
            expert_id=12345
        )

        # Lähetä toimeksianto
        result = await account.order_send(request)

        # Tarkista tulos
        if result.returned_code == 10009:
            print(f"[SUCCESS] Toimeksianto suoritettu!")
            print(f"  Deal: #{result.deal}")
            print(f"  Volyymi: {result.volume}")
            print(f"  Hinta: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] Koodi: {result.returned_code}")
            print(f"  Kuvaus: {result.returned_code_description}")
            print(f"  Kommentti: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Lähetä markkinatoimeksianto SL/TP:llä

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Hae ensin nykyinen hinta
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Laske SL/TP-tasot (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips alapuolelle
        tp_price = current_ask + (50 * pip_size)  # 50 pips yläpuolelle

        # Luo BUY-toimeksianto SL/TP:llä
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY SL/TP:llä",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Toimeksianto SL/TP:llä suoritettu!")
            print(f"  Sisääntulo: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Aseta odottava BUY LIMIT -toimeksianto

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Hae nykyinen hinta
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Aseta BUY LIMIT 20 pips nykyisen hinnan alapuolelle
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Luo BUY LIMIT -toimeksianto
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Ei käytetä odottaville toimeksiannoille
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT -toimeksianto",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT -toimeksianto asetettu!")
            print(f"  Order: #{result.order}")
            print(f"  Hinta: {limit_price:.5f}")
            print(f"  Nykyinen: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Aseta BUY STOP -toimeksianto voimassaololla

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Hae nykyinen hinta
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Aseta BUY STOP 20 pips nykyisen hinnan yläpuolelle
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Aseta voimassaolo 1 tunti tästä hetkestä
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Luo BUY STOP -toimeksianto
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h voimassaolo",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP -toimeksianto asetettu!")
            print(f"  Order: #{result.order}")
            print(f"  Hinta: {stop_price:.5f}")
            print(f"  Vanhenee: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Useita toimeksiantoja virheenkäsittelyllä

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR-toimeksianto"),
        ("GBPUSD", 0.01, "GBP-toimeksianto"),
        ("USDJPY", 0.01, "JPY-toimeksianto"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] Onnistui: {successful}, Epäonnistui: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Toimeksianto uudelleenyrityslogiikalla

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # sekuntia

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Toimeksianto uudelleenyrityksellä",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Toimeksianto suoritettu yrityksellä {attempt}!")
                print(f"  Deal: #{result.deal}")
                print(f"  Hinta: {result.price}")
                break
            else:
                print(f"[FAILED] Koodi: {result.returned_code}")
                print(f"  Kuvaus: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Yritetään uudelleen {retry_delay} sekunnin kuluttua...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Uudelleenyritysten enimmäismäärä saavutettu. Luovutetaan.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Katso myös

* [OrderCheck](./order_check.md) - Validoi toimeksianto ennen lähettämistä
* [OrderModify](./order_modify.md) - Muokkaa olemassa olevia toimeksiantoja
* [OrderClose](./order_close.md) - Sulje positioita
* [OrderCalcMargin](./order_calc_margin.md) - Laske vaadittu marginaali
* [OrderCalcProfit](./order_calc_profit.md) - Laske mahdollinen voitto/tappio
