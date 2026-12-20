## positions_history — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `positions_history()` haetaan **suljettujen positioiden historia tietyltä ajanjaksolta** ja käytetään sitä **datan vientiin ulkoiseen muotoon (CSV)**.

Tässä skenaariossa metodi toimii historiatietojen lähteenä, kun taas kaikki muotoilu-, laskenta- ja tuloksen tallennuslogiikka toteutetaan käyttäjäkoodin puolella.

---

## Metodin signature

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `open_from` / `open_to` määrittävät positioiden avausajan aikavälin
* `size=0` tarkoittaa, että kaikki tietueet palautetaan yhdessä vastauksessa
* metodi palauttaa vain historiatiedot ilman mitään yhdistelyä

---

## 🧩 Koodiesimerkki — Positiohistorian vienti CSV:ään

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Viedään suljetut positiot CSV:ään"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symboli', 'Avausaika', 'Sulkuaika',
            'Volyymi', 'Avaushinta', 'Sulkuhinta',
            'Voitto', 'Palkkio', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] Vietiin {len(data.history_positions)} positiota tiedostoon {filename}")
```

Tämä esimerkki havainnollistaa täydellisen käyttäjätason datanvientiskenaarion, joka on rakennettu matalan tason metodin päälle.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ positions_history-metodin kutsu

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

Tässä vaiheessa:

* palvelimelle tehdään yksi asynkroninen pyyntö
* palvelin suodattaa historialliset positiot avausajan perusteella
* data palautetaan `history_positions`-listana

Metodi ei tee laskelmia eikä muokkaa dataa.

---

### 2️⃣ CSV-tiedoston valmistelu

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Tämä on kokonaan käyttäjän logiikkaa:

* muodon valinta (CSV)
* koodaus
* datan kirjoitustapa

API ei osallistu tähän prosessiin.

---

### 3️⃣ Otsikkorivin kirjoittaminen

```python
writer.writerow([
    'Ticket', 'Symboli', 'Avausaika', 'Sulkuaika',
    'Volyymi', 'Avaushinta', 'Sulkuhinta',
    'Voitto', 'Palkkio', 'Swap', 'Total'
])
```

Sarakeotsikot:

* ovat käyttäjän määrittämiä
* heijastavat valittua kenttäjoukkoa

---

### 4️⃣ Historiallisten positioiden läpikäynti

```python
for pos in data.history_positions:
```

Jokainen `pos`-elementti edustaa yhtä suljettua positiota ja sisältää:

* tunnisteet
* avaus- ja sulkuhinnat
* taloudelliset mittarit

---

### 5️⃣ Ajan muuntaminen

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Aika-arvot:

* saapuvat protobuf-muodossa
* muunnetaan `datetime`-muotoon muotoilun helpottamiseksi

---

### 6️⃣ Käyttäjän laskelmat

```python
total = pos.profit - pos.commission + pos.swap
```

Position lopullisen tuloksen laskenta:

* suoritetaan asiakkaan puolella
* API ei laske koottuja arvoja

---

### 7️⃣ Rivin kirjoittaminen CSV:ään

```python
writer.writerow([...])
```

Tässä vaiheessa:

* valitaan tarvittavat position kentät
* data muunnetaan merkkijonomuotoon
* muodostetaan yksi CSV-tiedoston rivi

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`positions_history()`**:

* palauttaa positiohistorian määritettyjen suodattimien perusteella
* suorittaa lajittelun ja aikasuodatuksen
* ei analysoi eikä muotoile dataa

**Käyttäjäkoodi**:

* määrittää vientimuodon
* suorittaa laskelmat
* hallitsee datan tulostuksen

---

## Yhteenveto

Tämä esimerkki havainnollistaa vakiomallin historiatietojen kanssa työskentelyyn:

> **hae historia → muunna data → tallenna ulkoiseen muotoon**

`positions_history()`-metodi tarjoaa pääsyn historiallisiin positioihin, kun taas kaikki vienti- ja datankäsittelylogiikka toteutetaan kokonaan käyttäjän puolella.
