## order_modify — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason metodilla `order_modify()` **muokataan jo olemassa olevan toimeksiannon parametreja**, erityisesti — **muutetaan odottavan toimeksiannon sisääntulohintaa**.

Tärkeää ymmärtää:

* toimeksianto **on jo olemassa**
* sillä on `ticket`
* metodi **ei luo uutta toimeksiantoa**
* metodi **ei avaa positiota**

Sitä käytetään, kun aiemmin asetettu toimeksianto on mukautettava nykyiseen markkinatilanteeseen.

---

## Metodin signature

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Keskeiset kohdat:

* metodi on asynkroninen
* suorittaa todellisen kaupankäyntitoiminnon
* toimii olemassa olevan toimeksiannon kanssa `ticket`-tunnisteella
* muokkaa **vain nimenomaisesti määritettyjä parametreja**

---

## 🧩 Koodiesimerkki — Odottavan toimeksiannon hinnan muokkaus

```python
# Haetaan instrumentin nykyinen hinta
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Lasketaan uusi hinta (15 pips markkinan alapuolella)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Muodostetaan toimeksiannon muokkauspyyntö
request = OrderModifyRequest(
    ticket=789012,      # olemassa olevan odottavan toimeksiannon ticket
    stop_loss=0,        # SL:ää ei muuteta
    take_profit=0,      # TP:tä ei muuteta
    price=new_price     # uusi sisääntulohinta
)

result = await account.order_modify(request)
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Nykyisen markkinahinnan hakeminen

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Tässä vaiheessa:

* pyydetään symbolin viimeisin tick
* käytetään nykyistä Bid-hintaa
* API palauttaa vain markkinadataa, ilman kaupankäyntilogiikkaa

Hintaa käytetään perustana toimeksiannon uuden hinnan laskennassa.

---

### 2️⃣ Odottavan toimeksiannon uuden hinnan laskenta

```python
new_price = current_bid - (15 * pip_size)
```

Tämä on käyttäjän kaupankäyntilogiikkaa:

* toimeksianto siirretään nykyisen hinnan alapuolelle
* tyypillinen skenaario BUY LIMIT -toimeksiannolle
* siirron suuruuden (15 pips) määrää strategia

API ei osallistu tähän vaiheeseen.

---

### 3️⃣ OrderModifyRequest-pyynnön muodostaminen

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Keskeiset kohdat:

* `ticket` — muokattavan toimeksiannon tunniste
* **vain `price`-parametria muutetaan**
* SL- ja TP-parametrit ilmaistaan nimenomaisesti muuttumattomiksi

`order_modify()`-metodi ei tee oletuksia eikä muuta parametreja, joita ei välitetty.

---

### 4️⃣ Muokkauskomennon lähettäminen

```python
result = await account.order_modify(request)
```

Tässä vaiheessa:

* palvelimelle lähetetään kaupankäyntikomento
* palvelin tarkistaa uuden hinnan kelvollisuuden
* brokerin rajoitukset ja kaupankäyntisäännöt otetaan huomioon

Toimeksianto joko muokataan tai operaatio hylätään.

---

### 5️⃣ Operaation tulos

Vastaus sisältää:

* operaation suorituskoodin
* tuloksen kuvauksen
* päivitetyt toimeksiantotiedot

Käyttäjäkoodin **on tarkistettava** tulos.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`order_modify()`**:

* ottaa vastaan toimeksiannon muokkauspyynnön
* yrittää soveltaa muutokset palvelimella
* palauttaa teknisen tuloksen
* ei laske kaupankäyntilogiikkaa

**Käyttäjäkoodi**:

* päättää, milloin ja miksi toimeksiantoa muutetaan
* laskee uuden hinnan
* valitsee muokattavat parametrit
* analysoi operaation tuloksen

---

## Yhteenveto

`order_modify()`-metodia käytetään **olemassa olevan toimeksiannon parametrien tarkkaan muokkaamiseen**.

Oikea käyttömalli:

> **hae markkinadata → laske uudet parametrit → lähetä muokkaus → tarkista tulos**

Se on keskeinen työkalu odottavien toimeksiantojen dynaamiseen hallintaan automatisoiduissa kaupankäyntistrategioissa.
