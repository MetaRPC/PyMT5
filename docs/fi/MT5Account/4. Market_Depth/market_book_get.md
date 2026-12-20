# Hae markkinasyvyystiedot

> **Pyyntö:** Hae tilatun symbolin nykyiset markkinasyvyystiedot (toimeksiantokirja).

**API-tiedot:**

* **Python API:** `MT5Account.market_book_get(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.MarketInfo`
* **Proto-määritelmä:** `MarketBookGet` (määritelty tiedostossa `mt5-term-api-market-info.proto`)
* **Tämän metodin enumit:** 1 enum, jossa on 4 vakiota (1 tuloste)

### RPC

* **Palvelu:** `mt5_term_api.MarketInfo`
* **Metodi:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Matalan tason client (generoitu):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Hakee symbolin nykyiset markkinasyvyystiedot (DOM).

        Returns:
            MarketBookGetData: Lista symbolin DOM:in toimeksiantokirjan merkinnöistä.
        """
```

**Pyyntöviesti:**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Syöte

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolin nimi (esim. "EURUSD")                |
| `deadline`           | `Optional[datetime]`           | Operaation aikaraja (valinnainen)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma pyynnön peruuttamiseksi (valinnainen) |

---

## ⬆️ Tuloste

Palauttaa `MarketBookGetData`-objektin.

**MarketBookGetData-kentät:**

| Field                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lista toimeksiantokirjan merkinnöistä |

**MrpcMqlBookInfo-kentät:**

| Field                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Toimeksiannon tyyppi (enum)         |
| `price`                | `double`  | Hintataso                            |
| `volume`               | `int64`   | Volyymi (lots, vanhentunut)          |
| `volume_real`          | `double`  | Todellinen volyymi (lots)            |

---

## 🧱 Liittyvät enumit (protosta)

### `BookType`

Käytetään `MrpcMqlBookInfo`-viestissä ilmaisemaan toimeksiantokirjan merkinnän tyyppi.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Myyntitoimeksianto                   |
| `BOOK_TYPE_BUY`         | 1     | Ostotoimeksianto                     |
| `BOOK_TYPE_SELL_MARKET` | 2     | Myyntitoimeksianto markkinahintaan   |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Ostotoimeksianto markkinahintaan     |

**Käyttö:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Käytä enum-arvoja
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Vain olennainen

* **Mikä se on.** Hakee symbolin nykyiset tason 2 markkinatiedot (toimeksiantokirja).
* **Miksi tarvitset sitä.** Analysoi markkinasyvyyttä, bid/ask-likviditeettiä ja toimeksiantovirtaa.
* **Tilaus vaaditaan.** `market_book_add` on kutsuttava ensin.

---

## 🎯 Tarkoitus

Käytä sitä seuraaviin:

* Nykyisen DOM-tilannekuvan hakeminen
* Bid/ask-likviditeettitasojen analysointi
* Toimeksiantokirjan syvyyden valvonta
* Tuki-/vastusalueiden tunnistaminen
* Volyymin laskeminen eri hintatasoilla
* Suurten toimeksiantojen havaitseminen (iceberg-tunnistus)
* Markkinan mikrorakenteen analysointi

---

## 📚 Opas

Yksityiskohtainen rivi riviltä -selitys esimerkkeineen:
**[MarketBookGet - Näin se toimii](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-metodeissa on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan, ja ne yhdistävät automaattisesti uudelleen `execute_with_reconnect`-kutsun kautta.
* **Tilaus vaaditaan:** `market_book_add` on kutsuttava ennen tätä metodia.
* **Tyhjä data:** Palauttaa tyhjän listan, jos DOM-tietoja ei ole saatavilla.
* **Broker-tuki:** Kaikki brokerit eivät tarjoa DOM-tietoja.
* **Reaaliaikainen tilannekuva:** Palauttaa nykyisen tilan pyyntöhetkellä.
* **Volyymikentät:** Käytä `volume_real` (double) kentän `volume` (int64) sijaan.
* **Hintatasot:** Lajiteltu hinnan mukaan (paras bid/ask ensin).

---

## 🔗 Käyttöesimerkit

### 1) Hae nykyiset DOM-tiedot

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # Tilaa ensin DOM
        await account.market_book_add("EURUSD")

        # Hae DOM-tiedot
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD markkinasyvyys:")
        print(f"Tasoja yhteensä: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Tyyppi':<10} {'Hinta':<15} {'Volyymi':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Näytä ensimmäiset 10 tasoa
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analysoi bid/ask-spread

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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
        symbol = "EURUSD"

        # Tilaa ja hae DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] DOM-tietoja ei ole saatavilla symbolille {symbol}")
            return

        # Erottele osto- ja myyntitoimeksiannot
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD-ANALYYSI] {symbol}")
            print(f"  Paras Bid: {best_bid.price:.5f} (Volyymi: {best_bid.volume_real:.2f})")
            print(f"  Paras Ask: {best_ask.price:.5f} (Volyymi: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Laske kokonaislikviditeetti

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Laske kokonaisvolyymi puolittain
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-tasoja yhteensä: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-puolen volyymi: {buy_volume:.2f} lots")
        print(f"  SELL-puolen volyymi: {sell_volume:.2f} lots")
        print(f"  Volyymi yhteensä: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Vahva BUY-puolen likviditeetti")
            elif sell_percent > 60:
                print("  [SIGNAL] Vahva SELL-puolen likviditeetti")
            else:
                print("  [SIGNAL] Tasapainoinen likviditeetti")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Etsi tuki-/vastustasot

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Etsi 5 suurimman volyymin tasoa
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KESKEISET TASOT] {symbol} - Suurimman volyymin tasot:\n")
        print(f"{'Sija':<6} {'Tyyppi':<10} {'Hinta':<15} {'Volyymi':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Suuret volyymikeskittymät voivat toimia tuki-/vastustasoina")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Valvo DOM:in epätasapainoa

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Valvo DOM:in epätasapainoa määritetyn ajan"""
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol} DOM:in epätasapaino {duration} sekuntia\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Laske epätasapaino
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Tyhjennä näyttö
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM:in epätasapaino ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nEpätasapaino: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Vahva BUY-paine")
                elif imbalance < -20:
                    print("\n[SIGNAL] Vahva SELL-paine")
                else:
                    print("\n[SIGNAL] Tasapainoinen markkina")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Valvonta päättyi")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volume at Price (VAP) -analyysi

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Ryhmittele volyymi hintaväleihin (esim. 5 pipin välit)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Pyöristä hinta lähimpään väliin
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Lajittele hinnan mukaan
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLYYMI HINNOITTAIN] {symbol} ({pip_range} pipin välit)\n")
        print(f"{'Hintaväli':<20} {'Volyymi':<15} {'Palkki':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Näytä 15 ensimmäistä väliä
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Katso myös

* [MarketBookAdd](./market_book_add.md) - Tilaa DOM-päivitykset
* [MarketBookRelease](./market_book_release.md) - Peru DOM-tilaus
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Hae nykyiset tick-hinnat
