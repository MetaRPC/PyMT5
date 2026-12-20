# MT5Account - Suoratoistomenetelmät - Yleiskatsaus

> Reaaliaikaiset streamit: tickit, kaupat, voittopäivitykset, tapahtumaloki. Käytä tätä sivua valitaksesi oikean API:n reaaliaikaisiin tilauksiin.

## 📁 Mitä täältä löytyy

### Reaaliaikaiset hintapäivitykset

* **[on_symbol_tick](./on_symbol_tick.md)** - reaaliaikainen tick-stream symboleille.

### Kaupankäyntitapahtumat

* **[on_trade](./on_trade.md)** - positio-/toimeksiantomuutokset (avattu, suljettu, muokattu).
* **[on_trade_transaction](./on_trade_transaction.md)** - yksityiskohtainen tapahtumaloki (täydellinen auditointijälki).

### Positioiden valvonta

* **[on_position_profit](./on_position_profit.md)** - säännölliset voitto/tappio-päivitykset.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - säännölliset ticket-listat (kevyt).

---

## 📚 Vaiheittaiset oppaat

**Huomautus:** Suoratoistomenetelmät ovat asynkronisiin generaattoreihin perustuvia API:ita. Katso yksittäisten menetelmien sivuilta yksityiskohtaiset esimerkit asyncio-malleista ja tapahtumien käsittelystä.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Yksityiskohtaiset tick-suoratoistoesimerkit
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Kaupankäyntitapahtumien valvontamallit
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Tapahtumien loggausesimerkit
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L-valvontamallit
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Ticket-seurannan esimerkit

---

## 🧭 Selkokielellä

* **on_symbol_tick** -> **suoratoista reaaliaikaisia hintoja** symboleille (bid-, ask- ja volyymipäivitykset).
* **on_trade** -> **valvo kaupankäyntitapahtumia** (positio avattu/suljettu/muokattu).
* **on_trade_transaction** -> **yksityiskohtainen auditointiloki** kaikista kaupankäyntioperaatioista.
* **on_position_profit** -> **säännölliset P/L-päivitykset** avoimille positioille.
* **on_positions_and_pending_orders_tickets** -> **säännölliset ticket-listat** (kevyt valvonta).

> Nyrkkisääntö: tarvitsetko **reaaliaikaisia hintoja** -> `on_symbol_tick`; tarvitsetko **kaupankäynti-ilmoituksia** -> `on_trade`; tarvitsetko **yksityiskohtaisen auditoinnin** -> `on_trade_transaction`; tarvitsetko **P/L-valvontaa** -> `on_position_profit`.

---

## Nopea valinta

| Jos tarvitset...                                 | Käytä                                       | Palauttaa (async stream)           | Tärkeimmät syötteet                 |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Reaaliaikaiset hintatickit                       | `on_symbol_tick`                            | OnSymbolTickData                   | Lista symbolien nimistä             |
| Kaupankäyntitapahtumien ilmoitukset              | `on_trade`                                  | OnTradeData                        | *(ei mitään)*                       |
| Yksityiskohtainen tapahtumien auditointiloki     | `on_trade_transaction`                      | OnTradeTransactionData             | *(ei mitään)*                       |
| Reaaliaikaiset voitto/tappio-päivitykset         | `on_position_profit`                        | OnPositionProfitData               | Intervalli (ms), ignore_empty-lippu |
| Reaaliaikaiset ticket-listan muutokset           | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervalli (ms)                 |

---

## ℹ️ Ristiviittaukset ja sudenkuopat

* **Suoratoisto = asynkroniset generaattorit** - Menetelmät palauttavat asynkronisia generaattoreita; käytä `async for` tietojen kuluttamiseen.
* **Peruutus** - Käytä `asyncio.Event`-oliota ja kutsu `event.set()` pysäyttääksesi streamit hallitusti.
* **Asynkroniset generaattorit (ei `await`)** - Suoratoistomenetelmät palauttavat asynkronisia generaattoreita, ja niitä kulutetaan `async for` -rakenteella, ei kutsuta pelkällä `await`-komennolla.
* **on_symbol_tick** - Korkea taajuus, voi tuottaa useita päivityksiä sekunnissa.
* **on_trade** - Laukeaa jokaisesta kaupankäyntitapahtumasta (avaus, sulkeminen, muokkaus, poisto).
* **on_trade_transaction** - Yksityiskohtaisin, sisältää kaikki tapahtumatyypit ja -tilat.
* **on_position_profit** - Säännölliset päivitykset määritetyin välein (esim. 500 ms:n välein).
* **Resurssienhallinta** - Peruuta streamit aina, kun olet valmis, sulkeaksesi yhteydet ja vapauttaaksesi resurssit.
* **Virheiden käsittely** - Virheet nostetaan poikkeuksina - käytä try/except niiden käsittelyyn.
* **Automaattinen uudelleenyhdistäminen** - Kaikissa streameissa on sisäänrakennettu uudelleenyhdistäminen `execute_stream_with_reconnect`-funktion kautta.

---

## 🟢 Minimaaliset koodinpätkät

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Suoratoista reaaliaikaisia tickejä EURUSD:lle
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Pysäytetään...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Valvo kaupankäyntitapahtumia
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Uusia positioita: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Suljettuja positioita: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Valvo positioiden voittoa/tappiota
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Valvo positioiden ticketejä
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Avoimia positioita: {len(update.position_tickets)}")
            print(f"Odottavia toimeksiantoja: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Yksityiskohtainen tapahtumaloki
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Tapahtuma: Toimeksianto #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Tila: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Useita streameja peruutuksella
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Tapahtuma vastaanotettu")

    try:
        # Suorita useita streameja samanaikaisesti
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Pysäytä kaikki 30 sekunnin kuluttua
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Peruutustapahtuman käyttö hallittuun sammutukseen
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Odota Ctrl+C:tä ja laukaise peruutus"""
        try:
            await asyncio.Event().wait()  # Odota ikuisesti
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Luo tehtävä näppäimistökeskeytyksen käsittelyyn
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream peruutustuella
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nPysäytetään stream hallitusti...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Katso myös

* **Tilin tiedot:** [account_summary](../1.%20Account_Information/account_summary.md) - hae tilin nykyinen tila
* **Positiot:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - hae nykyisten positioiden tilannekuva
* **Symbolien tiedot:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - hae nykyisen hinnan tilannekuva
