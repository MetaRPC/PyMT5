## order_history — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `order_history()` haetaan **historialliset kaupankäyntitiedot tietyltä aikaväliltä** ja suoritetaan **mukautettu kauppojen analyysi** asiakkaan puolella.

Tässä skenaariossa metodia käytetään raakadatan lähteenä, jonka pohjalta lasketaan:

* voitollisten kauppojen määrä
* tappiollisten kauppojen määrä
* voittoprosentti (win rate)
* kokonaisvoitto ja -tappio

Kaikki analyysilogiikka toteutetaan käyttäjäkoodissa.

---

## Metodin signature

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `from_dt` / `to_dt` määrittävät historian hakemisen aikavälin
* `items_per_page=0` poistaa sivutuksen käytöstä ja palauttaa kaiken datan kerralla
* Metodi palauttaa historialliset tietueet ilman mitään analyysia

---

## 🧩 Koodiesimerkki — Voitollisten ja tappiollisten kauppojen analyysi

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysoidaan voitolliset ja tappiolliset kaupat"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Kaupankäyntitilastot:")
    print(f"  Kauppoja yhteensä: {total_trades}")
    print(f"  Voitot: {wins} ({win_rate:.1f}%)")
    print(f"  Tappiot: {losses}")
    print(f"  Voittojen tuotto: ${total_win_profit:.2f}")
    print(f"  Tappioiden tulos: ${total_loss_profit:.2f}")
    print(f"  Nettotuotto: ${result['net_profit']:+.2f}")

    return result
```

Tämä esimerkki havainnollistaa täydellisen käyttäjätason analyysiprosessin, joka on rakennettu raakojen historiatietojen päälle.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ order_history-metodin kutsu

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen pyyntö
* palvelin palauttaa kaikki annetun aikavälin historialliset tietueet
* mitään suodatusta, yhdistelyä tai luokittelua ei tehdä

Tulos edustaa **raakoja historiallisia kaupankäyntitietoja**.

---

### 2️⃣ Laskureiden ja kerääjien alustus

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Nämä muuttujat ovat osa käyttäjän logiikkaa:

* API ei seuraa voitto-/tappiotilastoja
* kaikki laskurit alustetaan manuaalisesti

---

### 3️⃣ Historiallisten tietueiden läpikäynti

```python
for item in data.history_data:
```

`history_data` on historiatietueiden lista.

Jokainen tietue voi edustaa eri entiteettiä (toimeksiantoja, kauppoja jne.), joten käyttäjäkoodin on päätettävä, mitä käsitellään.

---

### 4️⃣ Vain suoritettujen kauppojen suodatus

```python
if item.history_deal:
```

Tässä esimerkissä:

* analysoidaan vain suoritetut kaupat
* tietueet, joissa ei ole kauppaa, ohitetaan

Tämä suodatussääntö on kokonaan käyttäjän määrittämä.

---

### 5️⃣ Kauppojen luokittelu voiton mukaan

```python
profit = item.history_deal.profit
```

Voiton arvo luokitellaan tämän jälkeen:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API ei määritä, mikä on voitto ja mikä tappio.

---

### 6️⃣ Lopullisten tilastojen laskenta

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Kaikki tilastolaskelmat, mukaan lukien reunatapausten käsittely, suoritetaan käyttäjäkoodissa.

---

### 7️⃣ Tulosobjektin rakentaminen

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Lopullinen analyysitulos on puhtaasti asiakaspuolen rakennelma.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_history()`**:

* hakee historialliset kaupankäyntitietueet
* suodattaa aikavälin perusteella
* tukee lajittelua ja sivutusta
* ei analysoi eikä yhdistä dataa

**Käyttäjäkoodi**:

* valitsee, mitkä tietueet käsitellään
* määrittää voitto-/tappiologiikan
* laskee tilastot
* tuottaa analyyttisen tulosteen

---

## Yhteenveto

Tämä esimerkki havainnollistaa vakiomallin historiatietojen kanssa työskentelyyn:

> **hae raaka historia → suodata tietueet → analysoi tulokset → rakenna tilastot**

`order_history()`-metodi tarjoaa pääsyn historiatietoihin, kun taas kaikki analyysi- ja päätöksentekologiikka jää käyttäjän puolelle.
