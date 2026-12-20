# Muokkaa toimeksiantoa tai positiota

> **Pyyntö:** Muokkaa toimeksiannon/position Stop Lossia, Take Profitia, hintaa tai voimassaoloaikaa.

**API-tiedot:**

* **Python API:** `MT5Account.order_modify(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradingHelper`
* **Proto-määritelmä:** `OrderModify` (määritelty tiedostossa `mt5-term-api-trading-helper.proto`)
* **Tämän metodin enumit:** 1 enum, jossa 4 vakiota (1 syöte)

### RPC

* **Palvelu:** `mt5_term_api.TradingHelper`
* **Metodi:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Matalan tason asiakas (generoitu):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 Vain olennaiset

* **Mikä se on.** Muokkaa olemassa olevien toimeksiantojen/positioiden SL/TP:tä, hintaa tai voimassaoloaikaa.
* **Miksi tarvitset sitä.** Säädä riskienhallinnan tasoja tai odottavien toimeksiantojen parametreja.
* **Aseta nollaan.** Käytä arvoa 0 poistaaksesi SL:n tai TP:n.

---

## 🎯 Tarkoitus

Käytä sitä:

* Stop Loss -tasojen lisäämiseen tai muokkaamiseen
* Take Profit -tasojen lisäämiseen tai muokkaamiseen
* Odottavien toimeksiantojen hintojen muuttamiseen
* Toimeksiantojen voimassaoloaikojen päivittämiseen
* Trailing stopien säätämiseen
* SL/TP:n poistamiseen (aseta arvoon 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Muokkaa olemassa olevaa toimeksiantoa tai positiota asynkronisesti.

        Returns:
            OrderModifyData: Vastaus, joka sisältää päivitetyt toimeksianto-/deal-tiedot.
        """
```

**Pyyntöviesti:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Muokkauspyyntö (katso kentät yllä)            |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `OrderModifyData`-objektin.

**OrderModifyData-kentät:**

| Kenttä                        | Tyyppi    | Kuvaus                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Paluukoodi (10009 = onnistui)        |
| `returned_string_code`        | `string`  | Paluukoodi merkkijonona              |
| `returned_code_description`   | `string`  | Paluukoodin kuvaus                   |
| `deal`                        | `uint64`  | Deal ticket (jos suoritettu)         |
| `order`                       | `uint64`  | Order ticket                         |
| `volume`                      | `double`  | Volyymi                              |
| `price`                       | `double`  | Suoritushinta                        |
| `bid`                         | `double`  | Nykyinen Bid-hinta                   |
| `ask`                         | `double`  | Nykyinen Ask-hinta                   |
| `comment`                     | `string`  | Broker-kommentti                     |
| `request_id`                  | `uint64`  | Pyynnön ID                           |
| `ret_code_external`           | `uint32`  | Ulkoinen paluukoodi                  |

---

## 🧱 Liittyvät enumit (protosta)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Käytetään `OrderModifyRequest`-pyynnössä määrittämään voimassaolon tyyppi.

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


## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderModify - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Nolla poistaa:** Aseta `stop_loss=0` tai `take_profit=0` poistaaksesi ne.
* **Säilytä taso:** Koska 0 poistaa tason, muuttaaksesi toista ja säilyttääksesi toisen, lähetä uudelleen säilytettävän tason nykyinen arvo (lue se kohteesta `opened_orders().position_infos`).
* **Ticketit:** Positiolle käytä position ticketiä; odottavalle toimeksiannolle order ticketiä. `order_send`-metodin palauttama `deal` ei ole sellaisenaan position ticket.
* **Odottavat toimeksiannot:** Odottavien toimeksiantojen hintaa ja voimassaoloaikaa voi muokata.
* **Markkinapositiot:** Markkinapositioille voi muokata vain SL/TP:tä.
* **Vähimmäisetäisyys:** Broker pakottaa vähimmäisetäisyyden nykyisestä hinnasta SL/TP:lle.
* **Freeze level:** Markkinahintaa liian lähellä olevia toimeksiantoja ei voi muokata (broker-asetus).

---

## 🔗 Käyttöesimerkit

### 1) Lisää Stop Loss positioon

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Aseta SL 50 pips nykyisen hinnan alapuolelle
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Muokkaa positiota lisätäksesi SL:n
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 poistaa TP:n (säilyttääksesi sen, välitä sen nykyinen arvo)
            price=0         # Ei käytetä markkinapositioille
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss lisätty hintaan {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Muokkaa sekä SL:ää että TP:tä

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP muokattu!")
        print(f"  Uusi SL: {new_sl:.5f}")
        print(f"  Uusi TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Poista Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Aseta SL arvoon 0 poistaaksesi sen
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Poista SL
            take_profit=0,   # 0 poistaa TP:n (säilyttääksesi sen, välitä sen nykyinen arvo)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss poistettu!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Muokkaa odottavan toimeksiannon hintaa

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # Uusi BUY LIMIT -hinta (15 pips nykyisen alapuolella)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Odottavan toimeksiannon ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # Uusi sisääntulohinta
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Odottavan toimeksiannon hinta päivitetty arvoon {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Trailing stopin toteutus

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Hae nykyinen hinta
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Laske uusi SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Päivitä vain, jos uusi SL on korkeampi (BUY:lle)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL päivitetty arvoon {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Tarkista joka sekunti

    except KeyboardInterrupt:
        print("\nTrailing stop pysäytetty")

    finally:
        await account.channel.close()

# Trailing stop 30 pips hinnan takana
asyncio.run(trailing_stop(123456, 30))
```

### 6) Break-even stop loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Hae position tiedot
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] Positiota #{ticket} ei löytynyt")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Voitto pipeinä riippuu position suunnasta
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Siirrä SL break-eveniin
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Aseta SL sisääntulohintaan
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL siirretty sisääntulohintaan {entry_price:.5f}")
            print(f"  Nykyinen voitto: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] Voitto {profit_pips:.1f} pips < laukaisin {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Siirrä break-eveniin, kun voitto saavuttaa 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Katso myös

* [OrderSend](./order_send.md) - Avaa positioita
* [OrderClose](./order_close.md) - Sulje positioita
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hae position tiedot
