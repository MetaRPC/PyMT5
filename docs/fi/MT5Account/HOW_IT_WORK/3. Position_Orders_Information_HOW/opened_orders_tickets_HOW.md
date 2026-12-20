## opened_orders_tickets — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `opened_orders_tickets()` seurataan **kaupankäyntitilin tilan muutoksia tunnisteiden (ticket-ID:iden) perusteella**.

Toisin kuin `opened_orders()`, joka palauttaa yksityiskohtaista tietoa, tämä metodi on suunniteltu **kevyeen muutosten valvontaan**:

* uusien toimeksiantojen tai positioiden ilmestyminen
* olemassa olevien sulkeminen

Se on erityisen hyödyllinen taustavalvonnassa ja reaktiivisessa logiikassa.

---

## Metodin signature

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* ei ota vastaan suodatusparametreja
* palauttaa vain tunnisteet (ticketit)
* ei sisällä yksityiskohtaista tietoa toimeksiannoista tai positioista

---

## 🧩 Koodiesimerkki — Muutosten valvonta ticketeillä

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Uusi ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Suljettu ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Tämä esimerkki toteuttaa yksinkertaisen tarkkailusilmukan kaupankäyntitilan muutosten seuraamiseen.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Edellisen tilan tallentaminen

```python
previous_tickets = set()
```

* `set`-rakennetta käytetään nopeaan vertailuun
* siihen tallennetaan edellisen iteraation ticketit

---

### 2️⃣ Nykyisen ticket-listan hakeminen

```python
data = await account.opened_orders_tickets()
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* palvelin palauttaa:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Nämä ovat kaksi itsenäistä numeeristen tunnisteiden listaa.

---

### 3️⃣ Toimeksiantojen ja positioiden yhdistäminen

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Tässä:

* listat yhdistetään
* muunnetaan `set`-rakenteeksi
* muodostetaan tilin tickettien nykyinen tila

---

### 4️⃣ Tilojen vertailu

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Käytetään joukko-operaatioiden vakiologiikkaa:

* `new` — ticketit, jotka ilmestyivät edellisen kyselyn jälkeen
* `closed` — ticketit, jotka ovat kadonneet

---

### 5️⃣ Muutoksiin reagointi

```python
for ticket in new:
    print(f"[+] Uusi ticket: #{ticket}")
```

Käyttäjäkoodi:

* päättää itse, miten reagoi
* voi kirjata lokiin, päivittää käyttöliittymän tai käynnistää logiikkaa

API-metodi ei tulkitse muutoksia.

---

### 6️⃣ Tilan päivittäminen

```python
previous_tickets = current_tickets
```

Nykyinen tila tallennetaan seuraavaa silmukan iteraatiota varten.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`opened_orders_tickets()`**:

* palauttaa vain toimeksiantojen ja positioiden tunnisteet
* ei sisällä hintoja, volyymeja eikä voittoa
* ei seuraa muutoksia ajan myötä

**`monitor_tickets()`**:

* toteuttaa kyselysilmukan
* vertaa tiloja
* määrittää, mikä ilmestyi ja mikä katosi
* tekee päätökset

---

## Yhteenveto

Tämä esimerkki havainnollistaa **kevyen tilan valvonnan** mallia:

> **hae tunnisteet → vertaa tiloja → reagoi muutoksiin**

`opened_orders_tickets()`-metodi tarjoaa minimaalisen datajoukon muutosten seuraamiseen, kun taas kaikki valvonta- ja tulkintalogiikka toteutetaan käyttäjäkoodin puolella.
