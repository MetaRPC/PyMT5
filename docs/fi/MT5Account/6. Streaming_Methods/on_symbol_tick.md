# Suoratoista symbolien reaaliaikaisia tickejä

> **Pyyntö:** tilaa määriteltyjen symbolien reaaliaikaiset tick-tiedot.

**API-tiedot:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.SubscriptionService`
* **Proto-määritys:** `OnSymbolTick` (määritelty tiedostossa `mt5-term-api-subscriptions.proto`)

### RPC

* **Palvelu:** `mt5_term_api.SubscriptionService`
* **Menetelmä:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Matalan tason asiakas (generoitu):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Vain olennainen

* **Mikä se on.** Reaaliaikainen stream hintatickeistä määritellyille symboleille.
* **Miksi tarvitset sitä.** Valvo reaaliaikaisia hintoja, toteuta tick-pohjaisia strategioita, seuraa markkinaliikkeitä.
* **Korkea taajuus.** Voi tuottaa useita päivityksiä sekunnissa aktiivisen kaupankäynnin aikana.

---

## 🎯 Tarkoitus

Käytä sitä:

* Valvoaksesi symbolien reaaliaikaisia hintamuutoksia
* Toteuttaaksesi tick-pohjaisia kaupankäyntistrategioita
* Seurataksesi bid/ask-spreadejä reaaliajassa
* Rakentaaksesi reaaliaikaisia hintakojelautoja
* Havaitaksesi hintaliikkeet välittömästi
* Kerätäksesi tick-dataa analyysiä varten


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Tilaa määriteltyjen symbolien reaaliaikaiset tick-tiedot.

        Yields:
            OnSymbolTickData: Asynkroninen stream tick-datavastauksista.
        """
```

**Pyyntöviesti:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Tilattavien symbolien nimet (esim. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma suoratoiston peruuttamiseen (valinnainen) |

---

## ⬆️ Tuloste - Asynkroninen generaattori

Palauttaa asynkronisen generaattorin, joka tuottaa `OnSymbolTickData`-objekteja.

**OnSymbolTickData-kentät:**

| Kenttä                        | Tyyppi                    | Kuvaus                               |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick-tiedot (katso alla)             |
| `terminal_instance_guid_id`   | `str`                     | Terminaali-instanssin tunniste       |

**MrpcSubscriptionMqlTick-kentät:**

| Kenttä        | Tyyppi                        | Kuvaus                                   |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbolin nimi                            |
| `time`        | `google.protobuf.Timestamp`   | Viimeisimmän hintapäivityksen aika       |
| `time_msc`    | `int64`                       | Viimeisimmän hintapäivityksen aika (millisekunnit) |
| `bid`         | `float64`| Nykyinen Bid-hinta                       |
| `ask`         | `float64`| Nykyinen Ask-hinta                       |
| `last`        | `float64`| Viimeisen kaupan hinta (Last)            |
| `volume`      | `uint64` | Volyymi nykyiselle Last-hinnalle         |
| `volume_real` | `float64`| Volyymi nykyiselle Last-hinnalle (todellinen) |
| `flags`       | `uint32` | Tick-liput (osto-/myynti-indikaatio)     |


---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen varten katso:
**[OnSymbolTick - Näin se toimii](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-suoratoistomenetelmissä on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_stream_with_reconnect`-funktion kautta.
* **Asynkroninen generaattori:** Menetelmä palauttaa asynkronisen generaattorin - käytä `async for` tietojen kuluttamiseen.
* **Useita symboleita:** Voit tilata useita symboleita yhdessä streamissa.
* **Peruutus:** Välitä `asyncio.Event` ja kutsu `event.set()` pysäyttääksesi streamin hallitusti.
* **Korkea taajuus:** Tick-streamit voivat olla hyvin korkeataajuuksisia - varmista, että käsittelysi on tehokasta.
* **Resurssienhallinta:** Peruuta streamit aina, kun olet valmis, vapauttaaksesi resurssit.
* **Virheiden käsittely:** Virheet nostetaan poikkeuksina - käytä try/except niiden käsittelyyn.
* **UUID:n käsittely:** Terminaali-instanssin UUID generoidaan automaattisesti palvelimella, jos sitä ei anneta. 
  Nimenomaista hallintaa varten (esim. suoratoistotilanteissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Valvo EURUSD:n reaaliaikaisia tickejä

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Tilaa EURUSD:n tickit
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Pysäytetään tick-stream...")

    finally:
        await account.channel.close()

# Suorita
asyncio.run(monitor_ticks())
```

### 2) Valvo useita symboleita peruutuksella

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Luo peruutustapahtuma
    cancel_event = asyncio.Event()

    # Pysäytä 30 sekunnin kuluttua
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nPysäytetään stream...")

    try:
        # Käynnistä automaattisen peruutuksen tehtävä
        cancel_task = asyncio.create_task(auto_cancel())

        # Tilaa useita symboleita
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 4-numeroisille pareille

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Seuraa bid-ask-spread-tilastoja

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Tilastojen tallennus
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Pysäytä 60 sekunnin kuluttua
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Tulosta tilastot
        print("\n=== Spread-tilastot ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Tickejä vastaanotettu: {len(spread_list)}")
            print(f"  Keskimääräinen spread: {avg_spread * 10000:.1f} pips")
            print(f"  Pienin spread: {min_spread * 10000:.1f} pips")
            print(f"  Suurin spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Hintahälytysjärjestelmä

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Aseta hintahälytykset
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Tarkista yläraja
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"on YLI {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Tarkista alaraja
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"on ALLE {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Pysäytä jos kaikki hälytykset lauenneet
            if len(triggered) == len(alerts) * 2:
                print("\nKaikki hälytykset lauennut. Pysäytetään...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Reaaliaikainen tick-loggeri CSV-tiedostoon

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Pysäytä 5 minuutin kuluttua
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Avaa CSV-tiedosto
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Kirjoita CSV:hen
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Logattu {tick_count} tickiä...")
                    csvfile.flush()  # Tyhjennä levylle

        await stop_task
        print(f"\nTickejä logattu yhteensä: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Samanaikainen tickien valvonta tehtävien avulla

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Käsittele EURUSD:n tickit"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Rajoita tulostenopeutta

async def process_gbpusd_ticks(account):
    """Käsittele GBPUSD:n tickit"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Rajoita tulostenopeutta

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

    try:
        # Suorita useita streameja samanaikaisesti
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nPysäytetään streamit...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Katso myös

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hae nykyisen tickin tilannekuva (kertaluonteinen)
* [OnTrade](./on_trade.md) - Suoratoista kaupankäyntitapahtumia
* [OnPositionProfit](./on_position_profit.md) - Suoratoista positioiden voittopäivityksiä
