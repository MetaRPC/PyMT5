## account_info_integer — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää, miten haetaan **tilin kokonaislukuominaisuuksia** matalan tason asynkronisella metodilla `account_info_integer()`.

Metodia käytetään pyytämään arvoja, jotka MetaTrader esittää kokonaislukuina: onko kaupankäynti sallittu, vipuvaikutuksen suuruus, tilin login, trade mode ja muut liput tai parametrit.

Toisin kuin `account_info_double()`, tämä metodi palauttaa aina **kokonaisluvun (`int`)**.

---

## Metodin signature

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Keskeiset kohdat:**

* Metodi on asynkroninen ja sitä kutsutaan `await`-avainsanalla.
* `property_id` määrittää, **mikä tilin kokonaislukuominaisuus** pyydetään.
* `deadline` ja `cancellation_event` ohjaavat kutsun suoritusaikaa.
* Tulos palautetaan tavallisena Pythonin `int`-arvona.

---

## 🧩 Koodiesimerkki — Tilin esivalidointi ennen kaupankäyntiä

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tarkistus: onko kaupankäynti sallittu tilillä
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Kaupankäynti on poistettu käytöstä tällä tilillä")
        return False

    # Tarkistus: onko vipuvaikutus määritetty oikein
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Virheellinen vipuvaikutusasetus")
        return False

    print(f"[OK] Tili valmis kaupankäyntiin (Vipuvaikutus: 1:{leverage})")
    return True
```

Tässä esimerkissä `account_info_integer()` toimii lähteenä **lipuille ja parametreille**, joita tarvitaan tilin kaupankäyntivalmiuden perustarkistuksessa.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Kaupankäyntiluvan tarkistus

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Tässä pyydetään yhtä tilin kokonaislukuominaisuutta — lippua, joka ilmaisee, onko kaupankäynti sallittu.

* metodi suorittaa asynkronisen kutsun
* paluuarvo on kokonaisluku (`int`)

Käytännössä tätä arvoa käytetään totuusarvoisena lippuna:

* `0` — kaupankäynti on poistettu käytöstä
* nollasta poikkeava arvo — kaupankäynti on sallittu

Metodi itse **ei tulkitse** tätä arvoa — se vain palauttaa numeron.

---

### 2️⃣ Arvon käyttö sovelluslogiikassa

```python
if not trade_allowed:
    print("[ERROR] Kaupankäynti on poistettu käytöstä tällä tilillä")
    return False
```

Tässä vaiheessa alkaa tavanomainen käyttäjän logiikka:

* `account_info_integer()`-metodilta saatua arvoa käytetään ehdossa
* kun kaupankäynti on poistettu käytöstä, funktion suoritus päättyy

Tämä päätös on täysin **matalan tason API:n vastuun ulkopuolella**.

---

### 3️⃣ Vipuvaikutuksen tarkistus

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Tässä suoritetaan toinen kutsu samaan metodiin, mutta eri `property_id`-arvolla.

Tärkeää:

* jokainen kutsu pyytää **tasan yhden ominaisuuden**
* metodi ei tallenna arvoja välimuistiin
* jokainen arvo haetaan erikseen

---

### 4️⃣ Tarkistuksen soveltaminen

```python
if leverage < 1:
    print("[ERROR] Virheellinen vipuvaikutusasetus")
    return False
```

Saatua arvoa käytetään suoraan:

* sitä verrataan odotettuun kynnysarvoon
* kun arvo on virheellinen, suoritus keskeytetään

Kuten edellisessä tapauksessa:

* metodi ei tiedä, mikä vipuvaikutus katsotaan hyväksyttäväksi
* arvon tulkinta on kutsuvan koodin vastuulla

---

## Yhteenveto

Tässä esimerkissä `account_info_integer()` toimii yksinkertaisena tilin kokonaislukuparametrien lähteenä.

Metodia kutsutaan useita kertoja eri `property_id`-arvoilla, ja kaikki päätöksentekologiikka rakennetaan palautettujen arvojen päälle.

Tämä lähestymistapa mahdollistaa:

* datan haun erottamisen sen tulkinnasta
* matalan tason API:n uudelleenkäytön eri strategioissa
* kaupankäyntilogiikan toiminnan nimenomaisen hallinnan
