## account_info_string — Miten se toimii

---

## 📌 Yleiskatsaus

Tämä esimerkki havainnollistaa, miten haetaan **kaupankäyntitilin merkkijono-ominaisuus** matalan tason asynkronisella metodilla `account_info_string()`.

Metodia käytetään pyytämään arvoja, jotka MetaTrader esittää merkkijonoina: palvelimen nimi, tilin nimi, talletusvaluutta ja muut tekstiparametrit.

Metodi suorittaa **yhden pyynnön** ja palauttaa **yhden merkkijonoarvon (`str`)**.

---

## Metodin signature

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Keskeiset kohdat:

* Metodi on asynkroninen ja sitä on kutsuttava `await`-avainsanalla
* `property_id` määrittää, **mikä merkkijono-ominaisuus** pyydetään
* `deadline` ja `cancellation_event` ohjaavat suoritusaikaa
* Tulos palautetaan tavallisena Pythonin merkkijonona (`str`)

---

## 🧩 Koodiesimerkki — Palvelinyhteyden varmistaminen

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Yhdistetty palvelimeen {server}, odotettiin {expected_server}")
        return False

    print(f"[OK] Vahvistettu: Yhdistetty palvelimeen {server}")
    return True
```

Tässä esimerkissä `account_info_string()`-metodilla haetaan palvelimen nimi, minkä jälkeen varmistetaan, että tili on yhdistetty odotettuun kaupankäyntiympäristöön.

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ Merkkijono-ominaisuuden pyytäminen

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Tässä vaiheessa pyydetään yhtä tilin merkkijono-ominaisuutta.

* `ACCOUNT_SERVER` määrittää, **mikä arvo haetaan**
* Metodi odottaa asynkronisesti vastausta
* Tulos on tavallinen Pythonin merkkijono

Mitä tässä EI tapahdu:

* Merkkijonon sisältöä ei validoida
* Kirjainkokoa ei normalisoida
* Arvoa ei tulkita

Metodi vain palauttaa terminaalilta saadun tekstiarvon.

---

### 2️⃣ Haetun merkkijonon käsittely

```python
if server.lower() != expected_server.lower():
```

Arvon vastaanottamisen jälkeen alkaa sovelluksen oma logiikka.

Tässä esimerkissä:

* `server` — terminaalilta saatu todellinen palvelimen nimi
* `expected_server` — käyttäjän tai strategian odottama palvelimen nimi

Molemmat arvot muunnetaan pieniksi kirjaimiksi, jotta vertailu ei huomioi kirjainkokoa.

---

### 3️⃣ Tarkistuksen tulokseen reagointi

```python
print(f"[WARNING] Yhdistetty palvelimeen {server}, odotettiin {expected_server}")
return False
```

Jos palvelin ei täsmää:

* Tulostetaan varoitus
* Funktio palauttaa `False`

Tämä on sovelluskoodissa tehty harkittu päätös. Itse `account_info_string()`-metodi:

* Ei tiedä, mikä palvelin katsotaan oikeaksi
* Ei tee päätöksiä yhteyden kelvollisuudesta

---

```python
print(f"[OK] Vahvistettu: Yhdistetty palvelimeen {server}")
return True
```

Jos palvelin täsmää:

* Tulostetaan vahvistus
* Funktio palauttaa `True`

---

## Yhteenveto

Tässä esimerkissä `account_info_string()` toimii yksinkertaisena tilin merkkijonoparametrien lähteenä.

Metodi palauttaa yhden merkkijonoarvon, kun taas kaikki varmistuslogiikka ja tulokseen reagointi ovat täysin kutsuvan koodin sisällä.
