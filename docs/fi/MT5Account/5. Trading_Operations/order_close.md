# Sulje positio tai toimeksianto

> **Pyyntö:** Sulje markkinapositio tai poista odottava toimeksianto.

**API-tiedot:**

* **Python API:** `MT5Account.order_close(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradingHelper`
* **Proto-määritelmä:** `OrderClose` (määritelty tiedostossa `mt5-term-api-trading-helper.proto`)
* **Tämän metodin enumit:** 1 enum, jossa 3 vakiota (1 tuloste)

### RPC

* **Palvelu:** `mt5_term_api.TradingHelper`
* **Metodi:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Matalan tason asiakas (generoitu):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 Vain olennaiset

* **Mikä se on.** Sulkee markkinapositioita tai poistaa odottavia toimeksiantoja.
* **Miksi tarvitset sitä.** Poistu positioista tai peruuta odottavia toimeksiantoja.
* **Osittainen sulkeminen.** Aseta volume < position volyymi sulkeaksesi osittain, tai 0 sulkeaksesi kaiken.

---

## 🎯 Tarkoitus

Käytä sitä:

* Markkinapositioiden sulkemiseen kokonaan tai osittain
* Odottavien toimeksiantojen poistamiseen
* Tappiollisista positioista poistumiseen nopeasti
* Voittojen kotiuttamiseen voitollisista positioista
* Täyttämättömien odottavien toimeksiantojen peruuttamiseen


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Sulkee markkina- tai odottavan toimeksiannon asynkronisesti.

        Returns:
            OrderCloseData: Sulkemisen tulos ja paluukoodit.
        """
```

**Pyyntöviesti:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Sulkemispyyntö (katso kentät yllä)            |
| `deadline`           | `Optional[datetime]`           | Operaation määräaika (valinnainen)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `OrderCloseData`-objektin.

**OrderCloseData-kentät:**

| Kenttä                        | Tyyppi    | Kuvaus                               |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Paluukoodi (10009 = onnistui)        |
| `returned_string_code`        | `string`  | Paluukoodi merkkijonona              |
| `returned_code_description`   | `string`  | Paluukoodin kuvaus                   |
| `close_mode`                  | `int32`   | Käytetty sulkemistila                |

---

## 🧱 Liittyvät enumit (protosta)

### `MRPC_ORDER_CLOSE_MODE`

Käytetään `OrderCloseData`-objektissa ilmaisemaan sulkemistila.

| Vakion nimi                        | Arvo  | Kuvaus                               |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Position täydellinen sulkeminen      |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Position osittainen sulkeminen       |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Odottavan toimeksiannon poisto       |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Käytä enum-arvoja
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen, katso:
**[OrderClose - Näin se toimii](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhteys:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhteydellä `execute_with_reconnect`-funktion kautta.
* **Paluukoodi:** Tarkista aina `returned_code == 10009` onnistumisen varmistamiseksi.
* **Sulje kaikki:** Aseta `volume = 0` sulkeaksesi koko position.
* **Osittainen sulkeminen:** Aseta `volume` tiettyyn määrään sulkeaksesi osittain.
* **Slippage:** Aseta sopiva slippage markkinapositioille salliaksesi hinnan liikkeen.
* **Odottavat toimeksiannot:** Slippage jätetään huomiotta suljettaessa odottavia toimeksiantoja.
* **Ticket-numero:** Sulkeaksesi **position**, käytä position ticketiä (`opened_orders().position_infos`); poistaaksesi **odottavan toimeksiannon**, order ticketiä (`opened_orders().opened_orders`). Se ei ole `order_send`-metodin palauttama `deal`.
  
---

## 🔗 Käyttöesimerkit

### 1) Sulje koko positio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Sulje positio, jonka ticket on 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = sulje kaikki
            slippage=20  # enintään 20 points slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Positio suljettu!")
            print(f"  Tila: {result.close_mode}")
        else:
            print(f"[FAILED] Koodi: {result.returned_code}")
            print(f"  Kuvaus: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Sulje kaikki avoimet positiot

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Hae kaikki avoimet positiot
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Sulje jokainen positio
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Sulje kaikki
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] Positio #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] Positio #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] Suljettu: {closed_count}, Epäonnistui: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Position osittainen sulkeminen

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Sulje puolet 0.10 lotin positiosta
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Sulje 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Osittainen sulkeminen suoritettu!")
            print(f"  Suljettu volyymi: 0.05 lots")
            print(f"  Jäljellä: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Poista odottava toimeksianto

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Poista odottava toimeksianto
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippagea ei käytetä odottaville toimeksiannoille
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Odottava toimeksianto poistettu!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Sulje positiot symbolin mukaan

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Hae kaikki avoimet positiot
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Sulje tietyn symbolin positiot
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} positio #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Suljettu: {len(closed)}, Epäonnistui: {len(failed)}")

    finally:
        await account.channel.close()

# Sulje kaikki EURUSD-positiot
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Sulkeminen uudelleenyrityksellä ja virheenkäsittelyllä

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # Ennen sulkemisen (uudelleen)lähettämistä, varmista että positio on edelleen avoinna
            # (suojaa jo suljettua tai vanhentunutta ticketiä vastaan).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] Positio #{ticket} ei ole enää avoinna; ei mitään suljettavaa.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Salli suurempi slippage uudelleenyrityksille
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] Positio suljettu yrityksellä {attempt}!")
                    return True
                else:
                    print(f"[FAILED] Koodi: {result.returned_code}")
                    print(f"  Kuvaus: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Yritetään uudelleen 1 sekunnin kuluttua...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] Position sulkeminen epäonnistui {max_retries} yrityksen jälkeen")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Katso myös

* [OrderSend](./order_send.md) - Avaa positioita
* [OrderModify](./order_modify.md) - Muokkaa positioita/toimeksiantoja
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hae avoimet positiot
