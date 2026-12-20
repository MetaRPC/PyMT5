# Suoratoista positioiden reaaliaikainen voitto/tappio

> **Pyyntö:** tilaa avoimien positioiden reaaliaikaiset voitto/tappio-päivitykset.

**API-tiedot:**

* **Python API:** `MT5Account.on_position_profit(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.SubscriptionService`
* **Proto-määritys:** `OnPositionProfit` (määritelty tiedostossa `mt5-term-api-subscriptions.proto`)

### RPC

* **Palvelu:** `mt5_term_api.SubscriptionService`
* **Menetelmä:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Matalan tason asiakas (generoitu):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Vain olennainen

* **Mikä se on.** Säännöllinen stream positioiden voitto/tappio-päivityksistä.
* **Miksi tarvitset sitä.** Valvo P&L:ää, toteuta stop-loss-logiikkaa, seuraa tilin suorituskykyä.
* **Säännölliset päivitykset.** Päivitykset lähetetään määritetyin välein (esim. 500 ms:n välein).

---

## 🎯 Tarkoitus

Käytä sitä:

* Valvoaksesi avoimien positioiden reaaliaikaista voittoa/tappiota
* Toteuttaaksesi dynaamista stop-loss- ja take-profit-logiikkaa
* Seurataksesi tilin suorituskykyä reaaliajassa
* Määrittääksesi voitto/tappio-hälytyksiä
* Rakentaaksesi reaaliaikaisia P&L-kojelautoja
* Havaitaksesi positiomuutokset välittömästi

---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen varten katso:
**[OnPositionProfit - Näin se toimii](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Tilaa avoimien positioiden reaaliaikaiset voittopäivitykset.

        Yields:
            OnPositionProfitData: Voittopäivityksen tiedot.
        """
```

**Pyyntöviesti:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervalli millisekunteina palvelimen kyselyyn |
| `ignore_empty`       | `bool`                         | Ohita kehykset joissa ei muutosta (oletus: True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma suoratoiston peruuttamiseen (valinnainen) |

---

## ⬆️ Tuloste - Asynkroninen generaattori

Palauttaa asynkronisen generaattorin, joka tuottaa `OnPositionProfitData`-objekteja.

**OnPositionProfitData-kentät:**

| Kenttä                        | Tyyppi                                 | Kuvaus                               |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Päivityksen tyyppi                   |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Äskettäin avatut positiot            |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Positiot joiden voitto on muuttunut  |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Suljetut positiot                    |
| `account_info`                | `OnEventAccountInfo`                   | Tilin nykyiset tiedot                |
| `terminal_instance_guid_id`   | `str`                                  | Terminaali-instanssin tunniste       |

**OnPositionProfitPositionInfo-kentät:**

| Kenttä            | Tyyppi   | Kuvaus                                   |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Position indeksi listassa                |
| `ticket`          | `uint64` | Position ticket-numero                   |
| `profit`          | `double` | Nykyinen voitto/tappio                   |
| `position_symbol` | `string` | Kaupankäyntisymboli                      |

**OnEventAccountInfo-kentät:**

| Kenttä            | Tyyppi   | Kuvaus                                   |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Tilin saldo                              |
| `equity`          | `double` | Tilin equity                             |
| `profit`          | `double` | Voitto yhteensä                          |
| `margin`          | `double` | Käytetty marginaali                      |
| `margin_free`     | `double` | Vapaa marginaali                         |

**Position tyyppi -enum (SUB_ENUM_POSITION_TYPE):**

| Nimi                      | Arvo  | Kuvaus                               |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Osto-positio (long)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Myynti-positio (short)               |

**Käyttö:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Käytä enum-arvoja
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-suoratoistomenetelmissä on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_stream_with_reconnect`-funktion kautta.
* **Asynkroninen generaattori:** Menetelmä palauttaa asynkronisen generaattorin - käytä `async for` tietojen kuluttamiseen.
* **Kyselyväli:** Valitse väli tarpeidesi mukaan - lyhyemmät välit = useampia päivityksiä mutta suurempi kuormitus.
* **Ohita tyhjät:** Aseta `ignore_empty=True` ohittaaksesi päivitykset kun mikään ei muuttunut (suositeltu).
* **Kolme listaa:** Jokainen päivitys sisältää `new_positions`, `updated_positions` ja `deleted_positions`.
* **Tilin tiedot:** Jokainen päivitys sisältää tilin nykyisen saldon, equityn ja marginaalin.
* **Resurssienhallinta:** Peruuta streamit aina, kun olet valmis, vapauttaaksesi resurssit.

---

## 🔗 Käyttöesimerkit

### 1) Valvo kaikkien positioiden P&L:ää

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Kysele 500 ms:n välein, ohita tyhjät päivitykset
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Uudet positiot
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Positio #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Päivitetyt positiot (voitto muuttunut)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Positio #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Suljetut positiot
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Positio #{pos.ticket} ({pos.position_symbol}): "
                          f"Lopullinen P&L={pos.profit:.2f}")

            # Tilin yhteenveto
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Voitto={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Pysäytetään stream...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Reaaliaikainen P&L:n kokonaiskojelauta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Seuraa kaikkia positioita
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Lisää uudet positiot
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Päivitä olemassa olevat positiot
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Poista suljetut positiot
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Laske P&L yhteensä
            total_profit = sum(profit for _, profit in positions.values())

            # Näytä kojelauta
            print("\033[2J\033[H")  # Tyhjennä näyttö
            print("=" * 60)
            print(f"REAALIAIKAINEN P&L-KOJELAUTA")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:  ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Marginaali:   ${acc.margin:,.2f}")
                print(f"Vapaa:     ${acc.free_margin:,.2f}")
                print(f"Voitto:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nAvoimia positioita: {len(positions)}")
            print(f"P&L yhteensä: ${total_profit:,.2f}\n")

            # Näytä yksittäiset positiot
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nPysäytetään kojelauta...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automaattinen stop-loss voittotavoitteessa

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
            # Tarkista onko päivitetyt positiot saavuttaneet voittotavoitteen
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Voitto saavutettu positiolle #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Sulje positio
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Sulje kaikki
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Onnistui
                        print(f"[SUCCESS] Positio #{pos.ticket} suljettu")
                    else:
                        print(f"[FAILED] Positiota #{pos.ticket} ei voitu sulkea: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nPysäytetään automaattinen TP...")

    finally:
        await account.channel.close()

# Sulje positiot, kun ne saavuttavat 100 $ voiton
asyncio.run(auto_take_profit(100.0))
```

### 4) Tappiorajasuojaus

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
            # Tarkista liialliset tappiot
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Tappioraja ylitetty positiolle #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Hätäsulkeminen
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Salli suurempi slippage hätätilanteessa
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Positio #{pos.ticket} suljettu")
                    else:
                        print(f"[FAILED] Ei voitu sulkea: {result.error.description}")

    except KeyboardInterrupt:
        print("\nPysäytetään tappiosuojaus...")

    finally:
        await account.channel.close()

# Sulje positiot, kun ne menettävät yli 50 $
asyncio.run(loss_limit_protection(-50.0))
```

### 5) P&L-tilastojen seuranta

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Lisää uudet positiot
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Päivitä tilastot
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Merkitse poistetut positiot
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Tulosta tilastot
        print("\n" + "=" * 70)
        print("P&L-TILASTORAPORTTI")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPositio #{ticket} ({s['symbol']}) - {status}")
            print(f"  Maks. voitto:  ${s['max_profit']:>10,.2f}")
            print(f"  Maks. tappio:  ${s['max_loss']:>10,.2f}")
            print(f"  Päivitykset:   {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Lopullinen P&L: ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Nykyinen P&L:  ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Seuraa tilastoja 5 minuutin ajan
asyncio.run(track_pnl_stats(300))
```

### 6) Tilin kokonaisvoiton hälytys

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Tarkista, saavutettiinko tavoite
                if total_profit >= target and not alerted:
                    print(f"\n[TAVOITE SAAVUTETTU]")
                    print(f"Tilin voitto yhteensä: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Näytä edistyminen
                progress = (total_profit / target) * 100
                print(f"\rVoitto: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% tavoitteesta)", end="")

    except KeyboardInterrupt:
        print("\nPysäytetään hälytys...")

    finally:
        await account.channel.close()

# Hälytä, kun voitto yhteensä saavuttaa 500 $
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Katso myös

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hae positioiden täydet tiedot (tilannekuva)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Sulje positiot
* [OnSymbolTick](./on_symbol_tick.md) - Suoratoista hintapäivityksiä
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Hae tilin tiedot (tilannekuva)
