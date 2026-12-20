## on_symbol_tick — Miten se toimii

---

## 📌 Yleiskatsaus

`on_symbol_tick()` on matalan tason streaming-metodi, joka on suunniteltu vastaanottamaan **raakoja tick-tietoja reaaliajassa** yhdelle tai useammalle symbolille.

Metodi tarjoaa pääsyn jokaiseen markkinatickiin (bid / ask), mutta **ei suorita mitään laskelmia eikä ylläpidä tilaa**. Kaikki johdetut mittarit, analytiikka ja kaupankäyntilogiikka toteutetaan ainoastaan käyttäjän puolella.

Tässä esimerkissä tick-virtaa käytetään **Bid-Ask-spreadin tilastojen keräämiseen** kiinteänä ajanjaksona.

---

## Metodin signature

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Keskeiset ominaisuudet:

* asynkroninen streaming-metodi (`async for`)
* palauttaa tick-päivitysten virran
* ei sisäänrakennettua pysäytysmekanismia
* käyttäjä hallitsee elinkaarta täysin

---

## 🧩 Koodiesimerkki — Bid-Ask-spreadin tilastojen seuranta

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread-tilastot ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Tickejä vastaanotettu: {len(values)}")
            print(f"  Keskimääräinen spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Datan tallennuksen valmistelu

```python
spreads = defaultdict(list)
```

Luodaan rakenne käyttäjän datan keräämiseen:

* avain — kaupankäyntisymbolin nimi
* arvo — tallennettujen spread-arvojen lista

`on_symbol_tick()`-metodi **ei yhdistä dataa eikä tallenna historiaa**, joten kaikki tilastot kerätään manuaalisesti.

---

### 2️⃣ Virran elinkaaren hallinta

```python
cancel_event = asyncio.Event()
```

Virralla ei ole sisäänrakennettua lopetusmekanismia.

Käyttäjä hallitsee virran elinkaarta täysin `cancellation_event`-parametrin kautta.

---

### 3️⃣ Asynkroniseen ajastimeen perustuva lopetus

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Apukorutiini:

* suoritetaan rinnakkain tickien käsittelyn kanssa
* odottaa määritetyn aikavälin
* lopettaa virran asianmukaisesti ilman poikkeuksia

---

### 4️⃣ Tick-virtaan tilaaminen

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Tässä vaiheessa:

* luodaan tilaus määritetyille symboleille
* palvelin alkaa lähettää tick-päivityksiä
* jokainen silmukan iteraatio vastaa yhtä markkinatickiä

Metodi palauttaa **tapahtumavirran**, ei markkinatilaa.

---

### 5️⃣ Tickien käsittely käyttäjän puolella

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Tässä suoritetaan kaikki liiketoimintalogiikka:

* johdettujen arvojen laskenta
* datan yhdistely
* analytiikan valmistelu

API toimii tässä prosessissa ainoastaan datalähteenä.

---

### 6️⃣ Virran lopetus ja jälkikäsittely

Kun `cancel_event` on asetettu:

* datavirta lopetetaan asianmukaisesti
* käyttäjäkoodi siirtyy analyysiin
* suoritetaan tarvittavat laskelmat

---

### 7️⃣ Jälkikäsittely ja tilastojen tulostus

```python
print("\n=== Spread-tilastot ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Tickejä vastaanotettu: {len(values)}")
    print(f"  Keskimääräinen spread: {avg_spread * 10000:.1f} pips")
    print(f"  Pienin spread: {min(values) * 10000:.1f} pips")
    print(f"  Suurin spread: {max(values) * 10000:.1f} pips")
```

Tässä vaiheessa virta on jo päättynyt, ja koodi työskentelee **ainoastaan kertyneen datan kanssa**.

Tässä suoritetaan seuraavat:

* läpikäynti kaikille symboleille, joille tickejä vastaanotettiin
* kerättyjen spread-arvojen analysointi
* koottujen mittareiden laskenta

---

#### Vastaanotettujen tickien määrä

```python
len(values)
```

Näyttää:

* kuinka monta markkinatapahtumaa vastaanotettiin
* virran todellisen tiheyden
* epäsuoran arvion symbolin likviditeetistä valitulla ajanjaksolla

---

#### Keskimääräinen spread

```python
avg_spread = sum(values) / len(values)
```

Keskiarvo lasketaan **virran päättymisen jälkeen**:

* API ei tarjoa valmiita koontituloksia
* laskelmat suoritetaan käyttäjän puolella
* kaavaa voi muokata mihin tahansa vaatimuksiin

Muunnos pipeiksi:

```python
avg_spread * 10000
```

— tämä on käyttäjän käytäntö, ei osa API:a.

---

#### Pienin ja suurin spread

```python
min(values)
max(values)
```

Mahdollistaa:

* spreadin vaihteluvälin arvioinnin
* ääriarvojen tunnistamisen
* eri symbolien käyttäytymisen vertailun

---

## Lopullinen vastuumalli

**`on_symbol_tick()`**:

* toimittaa raakoja markkinatapahtumia
* ei tulkitse dataa
* ei hallitse elinkaarta
* ei tallenna historiaa

**Käyttäjäkoodi**:

* hallitsee tilauksen
* määrittää käsittelyn keston
* laskee mittarit
* rakentaa analytiikan tai strategiat

---

## Yhteenveto

Tämä esimerkki havainnollistaa raakadatan striimausmallin:

**tilaa → vastaanota raa'at tickit → kerää data → laske tilastot**

Keskeiset kohdat:

* `on_symbol_tick()` toimittaa raakoja markkinatickejä (bid/ask), ei johdettuja mittareita
* jokainen tick on atominen markkinatapahtuma
* käyttäjäkoodi vastaa seuraavista:
  * tick-historian tallentaminen
  * johdettujen arvojen laskenta (spread, keskiarvot, min/max)
  * virran elinkaaren määrittäminen
  * kertyneen datan jälkikäsittely

API toimii puhtaasti datalähteenä, kun taas kaikki analytiikka, yhdistely ja tulkinta jäävät kokonaan käyttäjän puolelle.
