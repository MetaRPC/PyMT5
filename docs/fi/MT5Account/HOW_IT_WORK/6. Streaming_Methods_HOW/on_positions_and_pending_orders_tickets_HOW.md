## on_positions_and_pending_orders_tickets — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa striimaavan matalan tason metodin `on_positions_and_pending_orders_tickets()` **täydellisen käyttöskenaarion** tilin kaupankäyntitilan muutosten seuraamiseen ja näiden muutosten muuntamiseen käyttäjän määrittämiksi tapahtumiksi.

Esimerkin pääajatus:

> Palvelin **ei kerro, mitä tarkalleen tapahtui** — se vain palauttaa nykyisen tilan.
> Kaikki tulkinta tehdään asiakkaan puolella.

---

## Metodin signature

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Koodiesimerkki — Ticket-muutosten lokitus tiedostoon

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Yksityiskohtainen vaiheittainen selitys

---

### 1️⃣ Käyttäjän tilan alustus

```python
prev_positions = set()
prev_orders = set()
```

Käyttäjäkoodi luo etukäteen **paikallisen tilan**, jota käytetään vertailuun.

API-metodi **ei tallenna historiaa** eikä tiedä aiemmista kutsuista.

---

### 2️⃣ Lokitiedoston avaaminen

```python
with open('ticket_changes.log', 'w') as logfile:
```

Tämä on puhtaasti käyttäjän vastuulla:

* tiedoston muoto
* tallennustapa
* kirjoituskäytäntö

API ei osallistu tähän.

---

### 3️⃣ Striimaaviin päivityksiin tilaaminen

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Tässä vaiheessa:

* luodaan pitkäikäinen virta
* palvelin lähettää säännöllisesti **täyden tilannevedoksen**
* silmukka jatkuu peruutukseen asti

---

### 4️⃣ Nykyisen tilannevedoksen vastaanotto

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Jokainen päivitys sisältää:

* täyden listan position ticket-ID:istä
* täyden listan odottavien toimeksiantojen ticket-ID:istä

Tämä on **tila**, ei tapahtuma.

---

### 5️⃣ Käyttäjän diff-logiikka

```python
current_positions - prev_positions
prev_positions - current_positions
```

Tässä tapahtuu keskeinen käyttäjän työ:

* määritetään, mitä ilmestyi
* määritetään, mitä katosi

API **tarkoituksella** ei tee tätä käyttäjän puolesta.

---

### 6️⃣ Erojen tulkinta tapahtumiksi

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Tässä vaiheessa käyttäjä:

* antaa muutoksille merkityksen
* ottaa käyttöön omat tapahtumatyypit
* päättää, mitä pidetään tärkeänä

---

### 7️⃣ Tuloksen tallentaminen

```python
logfile.write(...)
logfile.flush()
```

Käsittelyn tulos:

* tallennetaan
* voidaan välittää eteenpäin
* voidaan käyttää auditointiin

---

### 8️⃣ Perustilan päivitys

```python
prev_positions = current_positions
prev_orders = current_orders
```

Tämä sulkee käsittelysilmukan ja valmistelee koodin seuraavaa tilannevedosta varten.

---

## Matalan tason metodin rooli

**`on_positions_and_pending_orders_tickets()`**:

* palauttaa ticket-ID:iden nykyisen tilan
* ei analysoi muutoksia
* ei luokittele tapahtumia

**Käyttäjän logiikka**:

* tallentaa tilan
* laskee erot
* tulkitsee tapahtumat
* päättää, mitä niille tehdään

---

## Yhteenveto

Tämä metodi on perusta **tilaan perustuvan logiikan** rakentamiselle:

* lokittajat
* auditointi
* hälytykset
* ulkoisten järjestelmien synkronointi

Se pysyy tarkoituksella matalan tason metodina ja delegoi kaiken semantiikan käyttäjälle.
