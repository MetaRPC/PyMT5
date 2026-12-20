## account_summary — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan **kaupankäyntitilin yhteenveto** matalan tason asynkronisella metodilla `account_summary()`.

Toisin kuin `account_info_*`-metodit, jotka palauttavat yhden tietyn arvon, `account_summary()`-metodia käytetään, kun tarvitaan **useita toisiinsa liittyviä tilin parametreja kerralla**.

Metodi suorittaa **yhden pyynnön** ja palauttaa objektin, joka sisältää valmiiksi kerätyt tilin tilatiedot.

---

## Metodin signature

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* Parametrit `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Metodi ei ota vastaan `property_id`-parametria, koska se palauttaa **joukon arvoja**, ei yhtä kenttää

---

## 🧩 Koodiesimerkki — Kaupankäyntiriskin arviointi

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Lasketaan riskitekijät
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Riskitaso
    if leverage > 200:
        risk = "KORKEA"
    elif leverage > 100:
        risk = "KESKITASO"
    else:
        risk = "MATALA"

    # Tarkistetaan nykyiset tappiot
    if equity < balance * 0.9:
        risk = "KORKEA"

    print(f"Riskiarvio: {risk}")
    print(f"  Vipuvaikutus: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

Tässä esimerkissä `account_summary()`-metodilla haetaan tilin nykyinen tila, minkä jälkeen arvioidaan kaupankäyntiriskin taso.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Tilin yhteenvetotietojen hakeminen

```python
summary = await account.account_summary()
```

Tässä vaiheessa suoritetaan yksi asynkroninen kutsu.

* Metodi pyytää koko tilin tilan
* Tulos on `summary`-objekti
* Yksittäisten kenttien lukemiseen ei tarvita toistuvia API-kutsuja

Tämän rivin jälkeen kaikki tarvittavat tiedot ovat jo saatavilla paikallisesti.

---

### 2️⃣ Arvojen poiminta yhteenvedosta

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Tässä ei tapahdu tiedonvaihtoa palvelimen kanssa.

* `summary` on tavallinen Pythonin objekti
* Arvot ovat saatavilla attribuutteina
* Kenttien lukeminen on paikallinen operaatio

Jokainen rivi vain poimii tarvittavan parametrin jo haetusta tilin tilan tilannevedoksesta.

---

### 3️⃣ Alustava riskinarviointi vipuvaikutuksen perusteella

```python
if leverage > 200:
    risk = "KORKEA"
elif leverage > 100:
    risk = "KESKITASO"
else:
    risk = "MATALA"
```

Tässä alkaa riskinarvioinnin sovelluslogiikka.

* Käytetään vain vipuvaikutuksen arvoa
* Kynnysarvot määritellään
* Valitaan perustason riskitaso

Nämä kynnysarvot ovat osa käyttäjän logiikkaa, eivätkä liity API:n toimintaan.

---

### 4️⃣ Lisätarkistus nykyisille tappioille

```python
if equity < balance * 0.9:
    risk = "KORKEA"
```

Toinen tarkistus täydentää alustavaa arviointia.

* Nykyistä equitya verrataan saldoon
* Jos tappiot ylittävät määritetyn kynnyksen, riski nostetaan korkeammaksi

Tässä käytetään tavallista aritmeettista vertailua ilman erityissääntöjä.

---

### 5️⃣ Tulostus ja tuloksen palautus

```python
print(f"Riskiarvio: {risk}")
...
return risk
```

Funktion lopussa:

* Tulostetaan lopullinen riskinarviointi
* Palautetaan riskitason merkkijonoarvo

Mitä tällä tuloksella seuraavaksi tehdään, jää kutsuvan koodin päätettäväksi.

---

## Yhteenveto

Tässä esimerkissä `account_summary()` toimii **tilin tilan tilannevedoksen** lähteenä.

Yksi API-kutsu palauttaa joukon toisiinsa liittyviä parametreja, minkä jälkeen kaikki analyysi- ja päätöksentekologiikka suoritetaan paikallisesti ilman lisäpyyntöjä palvelimelle.
