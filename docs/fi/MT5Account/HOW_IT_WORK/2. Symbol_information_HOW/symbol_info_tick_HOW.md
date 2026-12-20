## symbol_info_tick — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten matalan tason asynkronisella metodilla `symbol_info_tick()` haetaan symbolin nykyinen tick ja suoritetaan **markkinadatan mukautettu validointi ennen kaupankäyntiä**.

Tick on viimeisin saatavilla oleva markkinatieto (Bid, Ask, aika jne.). Yksinään se ei takaa, että data sopii kaupankäyntiin, joten esimerkki näyttää heti, miten tämä data validoidaan käyttäjän puolella.

---

## Metodin signature

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla
* `symbol` — kaupankäyntisymbolin nimi
* Metodi palauttaa objektin, joka sisältää viimeisimmän tunnetun tickin
* Metodi ei tarkista datan oikeellisuutta

---

## 🧩 Koodiesimerkki — Tickin validointi ennen kaupankäyntiä

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Virheelliset hinnat: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Virheellinen spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick liian vanha: {age} sekuntia")
                return False

        print("Tick validointi onnistui")
        return True

    except Exception as e:
        print(f"Validointivirhe: {e}")
        return False
```

Tämä esimerkki havainnollistaa tyypillistä turvatarkistusta, joka suoritetaan **ennen kaupankäyntioperaatioiden lähettämistä**.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Viimeisimmän tickin hakeminen

```python
tick = await account.symbol_info_tick(symbol)
```

Tässä vaiheessa:

* suoritetaan yksi asynkroninen kutsu
* terminaali palauttaa symbolin viimeisimmän tunnetun tickin
* `tick`-objekti sisältää hinnat ja ajan

Metodi palauttaa datan sellaisenaan, tulkitsematta.

---

### 2️⃣ Bid- ja Ask-hintojen tarkistus

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Tarkistetaan, että kelvolliset hinnat ovat olemassa:

* arvot `<= 0` ilmaisevat kelvollisten noteerausten puuttumista
* tällaista dataa ei voi käyttää kaupankäyntiin

---

### 3️⃣ Spreadin tarkistus

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Tässä tarkistetaan hintojen looginen oikeellisuus:

* Ask-hinnan on oltava suurempi kuin Bid
* spreadin on oltava positiivinen

---

### 4️⃣ Tickin tuoreuden tarkistus

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Tickin aikaa verrataan nykyiseen aikaan:

* `tick.time_utc` — Unix timestamp
* tickin ikä lasketaan sekunteina

---

```python
if age > 10:
```

Esimerkki käyttää mukautettua sääntöä:

* yli 10 sekuntia vanha tick katsotaan kaupankäyntiin sopimattomaksi

Tämä ei ole API:n sääntö, vaan sovelluskoodin päätös.

---

### 5️⃣ Onnistunut validointi

```python
print("Tick validointi onnistui")
return True
```

Jos kaikki tarkistukset läpäistään, tick katsotaan kelvolliseksi.

---

### 6️⃣ Virheiden käsittely

```python
except Exception:
    return False
```

Mikä tahansa virhe tickiä haettaessa tai tarkistettaessa johtaa kaupankäynnin estämiseen.

---

## Matalan tason metodin rooli

Selkeä vastuun raja:

**`symbol_info_tick()`**:

* palauttaa viimeisimmän tickin
* ei tarkista sen oikeellisuutta
* ei arvioi datan tuoreutta

**`validate_tick()`**:

* tarkistaa hinnat
* tarkistaa spreadin
* tarkistaa tickin iän
* tekee päätöksen siitä, onko kaupankäynti sallittu

---

## Yhteenveto

Tämä esimerkki havainnollistaa perusmallin matalan tason API:n kanssa työskentelyyn:

> **matalan tason data → mukautettu validointi → kaupankäyntipäätös**

`symbol_info_tick()`-metodi tarjoaa raa'an markkinadatan, kun taas kaikki sen tulkinta- ja validointilogiikka jää käyttäjän puolelle.
