## market_book_get — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `market_book_get()` haetaan **markkinasyvyyden (DOM) nykyinen tilannevedos** ja suoritetaan **mukautetut likviditeettilaskelmat** BUY- ja SELL-puolittain.

Tässä skenaariossa DOM:ia käytetään hetkellisen markkinatilan lähteenä, kun taas kaikki analytiikka ja tulkinta suoritetaan asiakkaan puolella.

---

## Metodin signature

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* palauttaa **DOM:n nykyisen tilannevedoksen**, ei päivitysten virtaa
* ei yhdistä eikä analysoi dataa
* olettaa, että DOM-tilaus on jo avattu

---

## 🧩 Koodiesimerkki — Kokonaislikviditeetin laskenta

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

        # 1. Avataan DOM
        await account.market_book_add(symbol)

        # 2. Haetaan DOM:n nykyinen tilannevedos
        dom_data = await account.market_book_get(symbol)

        # 3. Lasketaan kokonaisvolyymi puolittain
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  DOM-tasoja yhteensä: {len(dom_data.mql_book_infos)}")
        print(f"  BUY-puolen volyymi: {buy_volume:.2f} lots")
        print(f"  SELL-puolen volyymi: {sell_volume:.2f} lots")
        print(f"  Kokonaisvolyymi: {total_volume:.2f} lots")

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

Tämä esimerkki havainnollistaa täydellisen käyttäjätason likviditeettilaskennan DOM-dataan perustuen.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ DOM:n avaaminen

```python
await account.market_book_add(symbol)
```

Tässä vaiheessa:

* terminaali alkaa ylläpitää symbolin tilauskirjaa
* ilman tätä kutsua `market_book_get` voi palauttaa tyhjää dataa

---

### 2️⃣ DOM:n tilannevedoksen hakeminen

```python
dom_data = await account.market_book_get(symbol)
```

Metodi palauttaa:

* toimeksiantotasojen listan `mql_book_infos`
* jokainen elementti edustaa yhtä tilauskirjan tasoa

Tämä on **hetkellinen tilannevedos**, ei virta.

---

### 3️⃣ Toimeksiantojen erottelu puolittain

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Toimeksiannon tyyppi määrittää markkinan puolen:

* SELL — likviditeetin tarjonta
* BUY — likviditeetin kysyntä

Tyypin tulkinnan suorittaa käyttäjä.

---

### 4️⃣ Volyymien summaus

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Tässä vaiheessa:

* volyymit summataan puolittain
* API ei suorita yhdistelyä

---

### 5️⃣ Käyttäjätason analytiikka

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Kynnysarvot:

* valitsee käyttäjä
* niillä ei ole kiinteitä arvoja API:ssa

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`market_book_get()`**:

* palauttaa tilauskirjan nykyisen tilan
* ei tallenna historiaa
* ei laske likviditeettiä
* ei generoi signaaleja

**Käyttäjäkoodi**:

* yhdistää volyymit
* laskee prosentit
* tulkitsee tarjonnan ja kysynnän tasapainon

---

## Yhteenveto

Tämä esimerkki havainnollistaa DOM:n analyysimallin:

> **hae tilauskirjan tilannevedos → yhdistä tasot → arvioi likviditeetti → tee johtopäätökset**

`market_book_get()`-metodi tarjoaa raa'an DOM-datan, kun taas kaikki analytiikka ja signaalit muodostetaan kokonaan käyttäjän puolella.
