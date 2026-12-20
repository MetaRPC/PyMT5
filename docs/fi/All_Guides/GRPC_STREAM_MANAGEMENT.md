# gRPC-suoratoiston ja tilausten hallinnan opas

> **Täydellinen opas** reaaliaikaisten tilausten kanssa työskentelyyn PyMT5:ssä

Tämä dokumentti kattaa:

- ✅ **Kuinka tilata oikein** markkinadatan suoratoistot
- ✅ **Kuinka pysäyttää tilaukset** ilman resurssivuotoja
- ✅ **Yleiset mallit** yksinkertaisesta edistyneeseen
- ✅ **Arkkitehtuuri** ja sisäänrakennetut turvamekanismit
- ✅ **Vianetsintä** ja parhaat käytännöt

---

## Sisällysluettelo

1. [Pika-aloitus - yksinkertainen tilaus](#pika-aloitus-yksinkertainen-tilaus)
2. [Saatavilla olevat suoratoistometodit](#saatavilla-olevat-suoratoistometodit)
3. [Täydelliset mallit (yksinkertaisesta edistyneeseen)](#täydelliset-mallit-yksinkertaisesta-edistyneeseen)
4. [Ongelma: miksi suoratoistoja täytyy hallita](#ongelma-miksi-suoratoistoja-täytyy-hallita)
5. [Ratkaisut ja parhaat käytännöt](#ratkaisut-ja-parhaat-käytännöt)
6. [Edistyneet esimerkit enumeilla](#edistyneet-esimerkit-enumeilla)
7. [Useita samanaikaisia suoratoistoja](#useita-samanaikaisia-suoratoistoja)
8. [Arkkitehtuuri ja turvallisuus](#arkkitehtuurihuomautukset)
9. [Vianetsintä](#vianetsintä-ja-asynkronisten-tehtävien-vuodot)

---

## Pika-aloitus - yksinkertainen tilaus

### 1️⃣ Yksinkertaisin malli (automaattinen aikakatkaisu)

**Käytä asyncio.wait_for** - pysähtyy automaattisesti ajan umpeuduttua:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Yhteyden muodostus
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Suoratoista 10 sekuntia - pysähtyy automaattisesti!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Suoratoisto päättyi")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(main())
```

**Milloin käyttää:** Pikaesimerkit, testaus, lyhyet valvontaistunnot

---

### 2️⃣ Manuaalisen hallinnan malli

**Täyteen hallintaan** - sinä päätät, milloin pysäytät:

```python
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

    # ✅ Luo cancellation event
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Hinta: {tick.bid:.5f}")

    # Käynnistä valvonta taustalla
    monitor_task = asyncio.create_task(monitor_prices())

    # ... tee muuta työtä ...

    # Pysäytä tarvittaessa
    await asyncio.sleep(5)
    cancel_event.set()  # Signaloi suoratoistoa pysähtymään
    await asyncio.sleep(0.5)  # Anna suoratoistolle aikaa siivota

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(main())
```

**Milloin käyttää:** Pitkäaikainen valvonta, taustapalvelut, tuotantosovellukset

---

## Saatavilla olevat suoratoistometodit

### MT5Account (matalan tason suoratoistot)

Kaikki suoratoistometodit palauttavat **asynkronisia generaattoreita**, jotka tuottavat data-objekteja.

| Metodi | Kuvaus | Palauttaa (asynkroninen generaattori) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Reaaliaikaiset hintatickit symboleille | `OnSymbolTickData` |
| `on_trade()` | Kauppatapahtumat (toimeksiantoja toteutettu, muokattu jne.) | `OnTradeData` |
| `on_position_profit()` | Position P&L -päivitykset | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Toimeksianto-/positio-ticketit | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Matalan tason kauppatransaktiotapahtumat | `OnTradeTransactionData` |

**Kaikki tukevat `cancellation_event`-parametria hallittuun pysäyttämiseen!**

**Dokumentaatio:**

- [Suoratoistometodien yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Esimerkit:**

- `examples/1_lowlevel/03_streaming_methods.py` - Matalan tason suoratoistoesimerkit

- `examples/2_service/05_service_streaming.py` - Keskitason suoratoistoesimerkit

---

## Täydelliset mallit (yksinkertaisesta edistyneeseen)

### Malli 1: Pikaesimerkki (5-10 sekuntia)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Automaattinen aikakatkaisu - täydellinen testaukseen
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(quick_stream_example())
# Pysähtyy 5 tickin tai 10 sekunnin jälkeen automaattisesti ✅
```

---

### Malli 2: Tapahtumarajattu suoratoisto

```python
async def event_limited_streaming():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Maksimitapahtumat ({max_events}) saavutettu - pysäytetään")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Odota hallittua siivousta
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(event_limited_streaming())
```

---

### Malli 3: Ehtoperusteinen pysäytys

```python
async def condition_based_stop():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    try:
        # ✅ Pysäytä, kun tietty ehto täyttyy
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Hinta: {tick.bid:.5f}")

            # Pysäytä, jos hinta ylittää kynnyksen
            if tick.bid > 1.10000:
                print("Tavoitehinta saavutettu!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(condition_based_stop())
```

---

### Malli 4: Taustapalvelu manuaalisella hallinnalla

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Käynnistä valvonta taustalla"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Sisäinen valvontasilmukka"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Käsittele jokainen tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Logiikkasi tähän...

    async def stop(self):
        """Pysäytä valvonta hallitusti"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Anna aikaa siivota
            await self.task

# Käyttö:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Valvotaan... Paina Ctrl+C pysäyttääksesi")
    await asyncio.sleep(30)  # Valvo 30 sekuntia

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(main())
```

---

## Ongelma: miksi suoratoistoja täytyy hallita

gRPC-suoratoiston kanssa työskennellessä PyMT5:ssä suoratoiston elinkaaren ymmärtäminen on kriittistä:

**Suoratoistotilaukset** (`on_symbol_tick`, `on_trade` jne.) ovat **aktiivisia asynkronisia tehtäviä, joilla on verkkoyhteyksiä** ja jotka jatkavat suoritusta, kunnes ne pysäytetään eksplisiittisesti.

---

## Ongelman selitys

### Mitä tapahtuu ilman kunnollista siivousta

```python
# ❌ HUONO: Suoratoisto jatkuu ikuisesti
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ ONGELMA: Suoratoisto yhä käynnissä taustalla!
                   # ❌ ONGELMA: gRPC-yhteyttä ei suljettu!

    # ❌ Suoratoisto kuluttaa edelleen resursseja
    # ❌ Verkkoyhteys pysyy auki
    # ❌ Muisti kerääntyy vähitellen
```

**Tulos:**

- Taustalla oleva asynkroninen tehtävä kuluttaa edelleen resursseja
- MT5-terminaali jatkaa päivitysten lähettämistä
- **Asynkronisten tehtävien vuoto** - tehtävät kerääntyvät event loopiin
- Verkkoyhteys pysyy auki
- Useita hylättyjä suoratoistoja = **vakava resurssivuoto**

---

## Ratkaisut ja parhaat käytännöt

## Ratkaisu 1: Käytä aina cancellation_eventiä ✅

### Malli 1: Luo cancellation_event aikaisin

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KRIITTISTÄ: Luo cancellation event
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Välitä suoratoistolle
        ):
            tick = tick_data.symbol_tick
            print(f"Hinta: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ OIKEIN: Signaloi pysähtymään
                break

    finally:
        # ✅ KRIITTISTÄ: Anna suoratoistolle aikaa siivota
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(proper_cancellation())
```

### Malli 2: Aikakatkaisu asyncio.wait_forilla

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Hinta: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Pysähtyy automaattisesti 30 sekunnin jälkeen
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Suoratoisto saavutti aikakatkaisun")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(timeout_pattern())
```

---

## Ratkaisu 2: Siivoa aina finally-lohkossa ✅

**KRIITTISTÄ:** Katkaise yhteys aina ja odota suoratoiston siivousta

### ✅ OIKEIN - Kunnollinen siivous

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Käsittele data...
            pass

    finally:
        # ✅ KRIITTISTÄ: Oikea siivoussekvenssi
        # Vaihe 1: Signaloi kaikkia suoratoistoja pysähtymään
        cancel_event.set()

        # Vaihe 2: Odota hallittua siivousta (0.5-1.0 sekuntia)
        await asyncio.sleep(0.5)

        # Vaihe 3: Sulje gRPC-kanava
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(proper_cleanup())
```

---

## Yleiset suoratoistovirheet

### ❌ Virhe 1: Ei cancellation eventiä

```python
# ❌ VÄÄRIN: Ei tapaa pysäyttää suoratoistoa hallitusti
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Jos haluat pysäyttää - ET VOI pysäyttää hallitusti!
```

**Korjaus:**
```python
# ✅ OIKEIN: Voi pysäyttää hallitusti milloin tahansa
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Nyt voi kutsua cancel_event.set() pysäyttääksesi
```

---

### ❌ Virhe 2: Break ilman siivousta

```python
# ❌ VÄÄRIN: Break ei siivoa resursseja
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Suoratoisto yhä käynnissä!

    # ❌ Ei siivousta - resurssit vuotavat!
```

**Korjaus:**
```python
# ✅ OIKEIN: Kunnollinen siivous finallyssä
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Siivousaika
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")
```

---

### ❌ Virhe 3: Ei disconnectia

```python
# ❌ VÄÄRIN: Kanavaa ei suljeta koskaan
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Käsittele...
        pass

    # ❌ Unohdettiin disconnect - yhteysvuoto!
```

**Korjaus:**
```python
# ✅ OIKEIN: Katkaise yhteys aina finallyssä
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Käsittele...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KRIITTISTÄ: sulkee gRPC-kanavan
```

---

## Edistyneet esimerkit enumeilla

### Esimerkki 1: Suodata kauppatapahtumat tyypin mukaan

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Valvo kauppatapahtumia ja suodata tyypin mukaan protobuf-enumeja käyttäen.
    Näyttää, kuinka SUB_ENUM_TRADE_TRANSACTION_TYPE:n kanssa työskennellään.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Protobuf-enumien käyttö suodatukseen
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Valvotaan kauppatransaktioita (suodatettu tyypin mukaan)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Suodata transaktiotyypin mukaan enumeja käyttäen
                if tx.type == ORDER_ADD:
                    print(f"[UUSI TOIMEKSIANTO] Ticket={tx.order_ticket}, Symboli={tx.symbol}, "
                          f"Hinta={tx.price:.5f}, Volyymi={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[TOIMEKSIANTO POISTETTU] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[UUSI KAUPPA] Kauppa={tx.deal_ticket}, Toimeksianto={tx.order_ticket}, "
                          f"Symboli={tx.symbol}, Hinta={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(filter_trade_events())
```

---

### Esimerkki 2: Järjestä ja suodata positiot voiton mukaan

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Valvo positioiden voittoja ja järjestä P&L:n mukaan.
    Näyttää edistyneen datankäsittelyn suoratoistolla.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Valvotaan positioita (järjestetty voiton mukaan)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Kerää kaikki päivitetyt positiot
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Järjestä voiton mukaan (laskeva - voittajat ensin)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Positioita yhteensä: {len(positions_sorted)}")
            print(f"{'Symboli':<10} {'Ticket':<10} {'Voitto':<12} {'Tila':<10}")
            print("-" * 60)

            # ✅ Näytä 5 parasta voittajaa ja 5 suurinta häviäjää
            for pos in positions_sorted[:5]:  # 5 parasta voittajaa
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... keskimmäiset positiot jätetty pois ...")

            for pos in positions_sorted[-5:]:  # 5 suurinta häviäjää
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Laske tilastot
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Kokonais-P&L: {total_profit:+.2f} | Voittajat: {winners} | Häviäjät: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Esimerkki 3: Suodata toimeksiannot tilan ja tyypin mukaan

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Valvo kauppatapahtumia ja suodata toimeksiannot tilan ja tyypin mukaan.
    Näyttää monimutkaisen suodatuksen useita enumeja käyttäen.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Määritä enum-arvot suodatusta varten
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Valvotaan odottavia toimeksiantoja (suodatettu tilan mukaan)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Käsittele uudet toimeksiannot - suodata vain odottavat limit-toimeksiannot
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[UUSI ODOTTAVA] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Käsittele tilaa muuttaneet toimeksiannot - näytä vain täytetyt tai peruutetut
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Toimeksianto #{current.ticket} täytettiin: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Toimeksianto #{current.ticket} peruutettiin: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Esimerkki 4: Usean symbolin tickien aggregointi järjestämisellä

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregoi tickejä useista symboleista ja järjestä spreadin mukaan.
    Näyttää edistyneen datankäsittelyn usealla symbolilla.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Seuraa kunkin symbolin uusinta tickiä
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Valvotaan {len(symbols)} symbolia, järjestetään spreadin mukaan...")
        print("-" * 80)

        update_interval = 5  # Tulosta järjestetyt tulokset 5 tickin välein
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Päivitä symbolin uusin tick
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Joka N:s tick, näytä järjestetty yhteenveto
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Tick-yhteenveto (järjestetty spreadin mukaan):")
                print("-" * 80)
                print(f"{'Sija':<6} {'Symboli':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Tickit':<8}")
                print("-" * 80)

                # ✅ Laske spreadit ja järjestä
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Järjestä spreadin mukaan (nouseva - tiukin ensin)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Näytä järjestetyt tulokset
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # 4-numeroisille pareille
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Vastaanotettuja tickejä yhteensä: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Useita samanaikaisia suoratoistoja

### Esimerkki: Suorita useita suoratoistoja samanaikaisesti

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Suorita useita suoratoistometodeja samanaikaisesti.
    Näyttää useiden suoratoistojen oikean hallinnan.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Yksi cancellation event KAIKILLE suoratoistoille
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Valvo tick-dataa"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK-VIRHE] {e}")

    async def stream_trades():
        """Valvo kauppatapahtumia"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Tapahtuma vastaanotettu: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE-VIRHE] {e}")

    async def stream_profits():
        """Valvo positioiden voittoja"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positiota päivitetty")
        except Exception as e:
            print(f"[PROFIT-VIRHE] {e}")

    async def auto_stop(duration: float):
        """Automaattinen pysäytys keston jälkeen"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Automaattinen pysäytys {duration} sekunnin jälkeen...")
        cancel_event.set()

    try:
        print("Käynnistetään useita samanaikaisia suoratoistoja...")
        print("-" * 60)

        # ✅ Suorita kaikki suoratoistot samanaikaisesti
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Pysäytä kaikki 30 sekunnin jälkeen
        )

    finally:
        # ✅ Varmista, että cancellation event on asetettu
        cancel_event.set()

        # ✅ Odota, että kaikki suoratoistot siivoutuvat
        await asyncio.sleep(0.5)

        # ✅ Katkaise yhteys (sulkee kanavan)
        try:
            await account.disconnect()
            print("[DONE] Kaikki suoratoistot pysäytetty hallitusti")
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Arkkitehtuurihuomautukset

### Kuinka Python-suoratoisto toimii MT5Accountissa

**🔑 Kriittinen ymmärrys:**

**KAIKKI suoratoistometodit** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) käyttävät sisäisesti **samaa piilotettua mekanismia**: `execute_stream_with_reconnect`.

Tämän vuoksi:
- While-silmukan käyttäytyminen koskee **KAIKKIA** suoratoisto-operaatioita
- `cancellation_event`-mekanismi vaaditaan **KAIKILLE** suoratoistometodeille
- Resurssien siivoussäännöt ovat **identtiset** kaikille suoratoisto-operaatioille

**Käyttäjät eivät näe tätä suoraan** - kun kutsut `account.on_symbol_tick()`, se kutsuu sisäisesti `execute_stream_with_reconnect`-metodia, joka sisältää loputtoman uudelleenyhdistyssilmukan.

**Datan kulku:**

```
Käyttäjän koodi (async for -silmukka)
    ↓
Asynkroninen generaattori (tuottaa dataa)
    ↓
execute_stream_with_reconnect (taustalla oleva asynkroninen tehtävä)
    ↓
gRPC ClientStream
    ↓
Verkko (MT5-terminaaliin)
```

**Peruutuksen eteneminen:**
```
Käyttäjän koodi → cancellation_event → asynkroninen generaattori → gRPC-kutsu → Verkko
```

**Kun asetat cancellation_eventin:**

1. Käyttäjä kutsuu `cancel_event.set()` koodissaan
2. While-silmukka tarkistaa ehdon seuraavalla iteraatiolla:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set():n jälkeen → molemmat ehdot False → silmukka PYSÄHTYY
   ```
3. Nykyinen iteraatio päättyy (async for tuottaa viimeisen datan)
4. `finally`-lohko suoritetaan → `stream.cancel()` sulkee gRPC-suoratoiston ✅
5. Silmukka katkeaa (uusia suoratoistoja ei luoda)
6. Verkkoyhteys sulkeutuu
7. Resurssit vapautettu ✅

**Keskeinen oivallus:** While-silmukka tarkistaa `cancellation_event.is_set()` **jokaisella iteraatiolla**. `.set()`:n kutsuminen saa silmukan poistumaan, kun nykyinen suoratoisto päättyy.

### MT5Accountin siivousmekanismi

⚠️ **Tärkeää:** Tämä mekanismi on **sisäinen KAIKILLE suoratoistometodeille**. Kun kutsut mitä tahansa suoratoistometodia (`on_symbol_tick`, `on_trade` jne.), käytät todellisuudessa `execute_stream_with_reconnect`-metodia kulissien takana.

`execute_stream_with_reconnect`-metodissa on sisäänrakennettu uudelleenyhdistyslogiikka automaattisella suoratoiston siivouksella:

```python
# MT5Accountissa (todellinen rakenne)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KRIITTISTÄ: Loputon uudelleenyhdistyssilmukka
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Tuota data käyttäjälle
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Verkkovirhe → yritä uudelleenyhdistää
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Sulkee AINA nykyisen gRPC-suoratoiston

        # Uudelleenyhdistyslogiikka
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Silmukka jatkuu → luo UUDEN suoratoiston
        else:
            break  # Poistu vain tässä
```

**Mitä tämä tarkoittaa:**

✅ **Mitä se TEKEE:**
- Sulkee nykyisen gRPC-suoratoiston automaattisesti (`finally`-lohkossa)
- Käsittelee verkkovirheet automaattisella uudelleenyhdistämisellä
- Siivoaa resurssit jokaiselle yksittäiselle suoratoistolle

⚠️ **Mitä se EI TEE:**
- **Pysäytä uudelleenyhdistyssilmukkaa** ilman `cancellation_event`-parametria
- **Estä uusien suoratoistojen** luomista

**Kriittinen ymmärrys:**

```python
# ❌ ILMAN cancellation_eventiä:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Ei cancellation_eventiä!
    if count >= 10:
        break  # Käyttäjä keskeyttää → nykyinen suoratoisto sulkeutuu ✅
                # MUTTA while-silmukka jatkuu → luo UUDEN suoratoiston ❌
                # → VUOTO: orpo suoratoisto jatkaa toimintaansa

# ✅ cancellation_eventIN KANSSA:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Pysäyttää while-silmukan ✅
        break               # Nykyinen suoratoisto sulkeutuu ✅
                            # → PUHDAS: uusia suoratoistoja ei luoda
```

**Yhteenveto:**

- ✅ `stream.cancel()` siivoaa **nykyisen** suoratoiston
- ❌ **Vain** `cancellation_event.set()` pysäyttää **uudelleenyhdistyksen while-silmukan**
- 🔑 **Miten se toimii**: `while cancellation_event is None or not cancellation_event.is_set()` tarkistaa jokaisella iteraatiolla
- 🔴 **Ilman cancellation_eventiä** → while-ehto on aina True → silmukka pyörii ikuisesti → **VUOTO**
- 🔴 **cancellation_eventin kanssa mutta ilman .set()** → while-ehto pysyy True → silmukka pyörii ikuisesti → **VUOTO**
- ✅ **cancellation_event.set():n kanssa** → while-ehto muuttuu False → silmukka pysähtyy → **PUHDAS**
- ✅ **Sinun TÄYTYY kutsua `disconnect()`** vapauttaaksesi gRPC-yhteyden (se sulkee kanavan)

---

## Suositukset

### ✅ TEE:

1. **Käytä aina `cancellation_event`-parametria** suoratoistometodien kanssa
2. **Kutsu aina `cancel_event.set()`** ennen poistumista
3. **Käytä aina `try/finally`-lohkoja** siivoukseen
4. **Odota aina 0.5-1.0 sekuntia** cancellation_eventin asettamisen jälkeen
5. **Katkaise yhteys aina** finally-lohkossa: `await account.disconnect()`
6. **Käytä `asyncio.wait_for()`** automaattisiin aikakatkaisuihin
7. **Käytä `asyncio.gather()`** useiden suoratoistojen suorittamiseen samanaikaisesti

### ❌ ÄLÄ:

1. **Älä koskaan aloita suoratoistoa ilman cancellation_eventiä**
2. **Älä koskaan poistu silmukasta asettamatta cancellation_eventiä**
3. **Älä koskaan unohda finally-lohkoa** siivouskoodilla
4. **Älä koskaan ohita odotusaikaa** peruutuksen jälkeen
5. **Älä koskaan jätä kanavaa auki** suoratoiston jälkeen
6. **Älä koskaan jätä huomiotta poikkeuksia** suoratoistoista

---

## Vianetsintä ja asynkronisten tehtävien vuodot

### Tehtävävuotojen tarkistaminen

```python
import asyncio

async def check_task_leaks():
    # Ennen suoratoistoa
    before = len(asyncio.all_tasks())
    print(f"Tehtäviä ennen: {before}")

    # Suoratoistokoodisi tähän...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Yhteyden katkaisun varoitus: {e}")

    # Suoratoiston jälkeen (odota hetki siivousta varten)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tehtäviä jälkeen: {after}")
    print(f"Vuotaneita tehtäviä: {after - before}")
    # Pitäisi olla 0-1, jos siivottu kunnolla

asyncio.run(check_task_leaks())
```

### Odottavien tehtävien debuggaus

```python
import asyncio

async def debug_pending_tasks():
    # Hae kaikki tehtävät
    tasks = asyncio.all_tasks()

    print(f"Odottavia tehtäviä yhteensä: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Tehtävä {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Valmis: {task.done()}")
        if not task.done():
            print(f"  ⚠️  YHÄ KÄYNNISSÄ!")
        print()
```

### Yleiset vuotomallit

1. **cancellation_eventin käyttämättä jättäminen:**
   ```python
   # ❌ Vuoto: suoratoisto ei pysähdy koskaan
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Unohdettiin cancellation_event-parametri
       pass
   ```

2. **cancellation_eventin asettamatta jättäminen:**
   ```python
   # ❌ Vuoto: suoratoisto jatkuu breakin jälkeen
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Unohdettiin cancel_event.set()
   ```

3. **Kanavan sulkematta jättäminen:**
   ```python
   # ❌ Vuoto: yhteys pysyy auki
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Unohdettiin await account.disconnect()
   ```

---

## Katso myös

* **[Suoratoistometodien yleiskatsaus](../MT5Account/MT5Account.Master.Overview.md)** - Täydellinen suoratoistometodien dokumentaatio
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Tick-suoratoiston referenssi
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Kauppatapahtumien referenssi
* **[Python asyncio -dokumentaatio](https://docs.python.org/3/library/asyncio.html)** - Virallinen asyncio-opas
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Virallinen gRPC Python -opas

---

**Muista:** Suoratoistot ovat tehokkaita työkaluja reaaliaikaiseen markkinadataan, mutta ne vaativat kunnollista elinkaaren hallintaa. Hallitse cancellation_event, siivoa aina finally-lohkoissa, ja suoratoistokoodisi on vankkaa ja vuotovapaata. Hyvää suoratoistoa! 🚀
