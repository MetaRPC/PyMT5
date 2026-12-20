## on_trade_transaction — Kuinka se toimii

---

## 📌 Yleiskatsaus

`on_trade_transaction()` on matalan tason streaming-metodi, jolla vastaanotetaan **atomiset kaupankäyntitransaktiot** reaaliajassa.

Jokainen transaktio kuvastaa **yhtä tiettyä kaupankäyntitoimintoa tai tilasiirtymää**, esimerkiksi:

* toimeksiannon ilmestyminen
* toimeksiannon tilan muutos
* suoritus
* sulkeminen

Toisin kuin aggregoidut kaupankäyntivirrat, tämä metodi on suunniteltu **auditointiin, vianetsintään ja täydellisen tapahtumahistorian palauttamiseen**.

Tässä esimerkissä `on_trade_transaction()`-metodia käytetään **toimeksiantojen elinkaaren seuraamiseen**, kirjaten kaikki niiden tilat `order_ticket`-tunnuksen perusteella.

---

## Metodin allekirjoitus

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Keskeiset ominaisuudet:

* asynkroninen virta (`async for`)
* palauttaa atomiset kaupankäyntitransaktiot
* ei aggregoi tapahtumia
* ei tallenna historiaa
* suunniteltu kaupankäyntiprosessien yksityiskohtaiseen analysointiin

---

## 🧩 Koodiesimerkki — Toimeksiannon elinkaaren seuranta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> tilojen lista

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[ELINKAARI] Toimeksianto #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. Tila: {state['state']}, "
                          f"Tyyppi: {state['type']}, "
                          f"Hinta: {state['price']}")

    except KeyboardInterrupt:
        print("\nPysäytetään elinkaariseuranta...")
        print(f"\nSeurattu {len(order_states)} toimeksiantoa")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Kaupankäyntitransaktioiden virran tilaaminen

```python
async for tx_data in account.on_trade_transaction():
```

Luodaan tilaus matalan tason kaupankäyntivirtaan:

* palvelin lähettää jokaisen kaupankäyntitransaktion
* tapahtumat saapuvat sitä mukaa kuin ne tapahtuvat
* virta ei aggregoi eikä suodata dataa

Jokainen silmukan iteraatio on **yksi atominen tapahtuma**.

---

### 2️⃣ Transaktion erottaminen

```python
tx = tx_data.trade_transaction
```

`trade_transaction` kuvaa yksittäistä kaupankäyntitoimintoa ja sisältää:

* toimeksiannon tunnisteen (`order_ticket`)
* toimeksiannon nykyisen tilan (`order_state`)
* operaation tyypin
* hinnan ja volyymin

Tämä on kaupankäyntihistorian pienin yksikkö.

---

### 3️⃣ Toimeksiantotransaktioiden suodatus

```python
if tx.order_ticket > 0:
```

Kaikki kaupankäyntitransaktiot eivät liity toimeksiantoihin.

Suodatus mahdollistaa seuraavat:

* palvelu- ja epäolennaisten tapahtumien poissulkeminen
* keskittyminen toimeksiannon elinkaareen
* erityyppisten kaupankäyntientiteettien sekoittamisen välttäminen

---

### 4️⃣ Toimeksiannon historian alustaminen

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Kun `order_ticket` ilmestyy ensimmäistä kertaa:

* luodaan uusi tietue
* tilahistorian kerääminen alkaa
* seuraavat tapahtumat lisätään peräkkäin

---

### 5️⃣ Toimeksiannon tilan kirjaaminen

```python
order_states[tx.order_ticket].append({...})
```

Jokainen transaktio tallennetaan elinkaaren vaiheena:

* toimeksiannon tila
* operaation tyyppi
* kaupan parametrit

`on_trade_transaction()`-metodi ei tallenna historiaa - tämä on käyttäjän vastuulla.

---

### 6️⃣ Elinkaaren rekonstruointi

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Toimeksiannon historia näytetään kokonaisuudessaan jokaisen uuden tapahtuman kohdalla:

* siirtymäsekvenssi on näkyvissä
* kätevä toimeksiannon käyttäytymisen analysointiin
* hyödyllinen diagnostiikkaan ja auditointiin

Tämä on diagnostinen tekniikka, ei pakollinen malli.

---

### 7️⃣ Virran lopettaminen

Tässä esimerkissä virta toimii loputtomiin:

* lopetus on manuaalinen (`Ctrl+C`)
* `KeyboardInterrupt` napataan
* yhteys suljetaan asianmukaisesti

---

## Lopullinen vastuumalli

**`on_trade_transaction()`**:

* toimittaa atomiset kaupankäyntitransaktiot
* kuvastaa kaupankäyntiprosessin jokaista vaihetta
* ei aggregoi eikä tulkitse tapahtumia
* ei tallenna historiaa

**Käyttäjän koodi**:

* ryhmittelee transaktiot
* rekonstruoi elinkaaret
* suorittaa auditoinnin ja analyysin
* rakentaa diagnostiikkatyökaluja

---

## Yhteenveto

Tämä esimerkki havainnollistaa transaktiotason event sourcing -mallia:

**tilaa → vastaanota atomiset tapahtumat → ryhmittele entiteetin mukaan → rekonstruoi elinkaari**

Keskeiset kohdat:

* `on_trade_transaction()` toimittaa atomiset kaupankäyntitapahtumat, ei aggregoitua tilaa
* jokainen tapahtuma edustaa yhtä vaihetta kaupankäyntiprosessissa
* käyttäjän koodi vastaa seuraavista:
  * tapahtumien ryhmittely (`order_ticket`-tunnuksen mukaan)
  * niiden järjestyksen säilyttäminen
  * korkeamman tason merkityksen rekonstruointi (toimeksiannon elinkaari)

API toimii puhtaasti tosiasioiden lähteenä, kun taas kaikki tulkinta, historian rakentaminen ja analyysi jäävät kokonaan käyttäjän puolelle.
