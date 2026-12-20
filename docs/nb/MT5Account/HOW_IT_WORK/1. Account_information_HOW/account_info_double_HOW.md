## account_info_double — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **én bestemt numerisk kontoegenskap** med den asynkrone lavnivåmetoden `account_info_double()`.

Metoden er laget for å be om **nøyaktig én kontoverdi** lagret som flyttall (f.eks. saldo, egenkapital, margin-nivå).

Den utfører **én forespørsel** og returnerer **én verdi av typen `float`**.

Metoden utfører ingen aggregering, validering eller handelslogikk.

Enkelt sagt:

> Metoden ber bare om *"gi meg denne numeriske kontoegenskapen"*
> og returnerer resultatet som et vanlig Python-`float`.

---

## Metodesignatur

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Viktige punkter:**

* Metoden er **asynkron** og må kalles med `await`.
* `property_id` angir **hvilken kontoegenskap** som skal hentes.
* `deadline` og `cancellation_event` styrer **kjøretiden for kallet**.
* Returverdien er et **vanlig Python-`float`**.

---

## 🧩 Kodeeksempel — Sjekke margin-nivå før handel

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin-nivå: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin-nivå {margin_level:.2f}% er under minimum {min_level:.2f}%"
        )

    return True
```

I dette eksempelet brukes `account_info_double()` som en **byggekloss** for en enkel sikkerhetssjekk før handel åpnes.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Metodekall

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Denne linjen utfører **én forespørsel** om én numerisk kontoegenskap.

* `ACCOUNT_MARGIN_LEVEL` angir **hvilken verdi som skal hentes**
* metoden venter asynkront på svaret fra terminalen
* ved vellykket kjøring returneres et `float`

På dette steget:

* utføres ingen validering
* skjer ingen tolkning av verdien
* tallet returneres nøyaktig slik terminalen ga det

---

### 2️⃣ Arbeide med returverdien

```python
print(f"Margin-nivå: {margin_level:.2f}%")
```

Returverdien er et **vanlig Python-tall**.

* ingen protobuf-objekter
* ingen nestede strukturer
* ingen ekstra datatolkning kreves

Verdien kan brukes med en gang i beregninger, logger eller betingelser.

---

### 3️⃣ Bruke forretningslogikk

```python
if margin_level < min_level:
    raise ValueError(...)
```

Etter at den numeriske verdien er mottatt, starter **vanlig logikk i brukerapplikasjonen**.

I dette eksempelet:

* `margin_level` er verdien som ble returnert fra `account_info_double()`
* `min_level` er en terskel definert av strategilogikk eller risikostyring

Koden sammenligner bare to tall og tar en beslutning:

* hvis margin-nivået er under det akseptable — avbrytes kjøringen
* hvis betingelsen er oppfylt — fullføres funksjonen vellykket

Det er viktig å forstå ansvarsgrensen:

* `account_info_double()` **returnerer bare et tall**
* sammenligning, tolkning og reaksjon på verdien **er ikke en del av API-et**

Slik er lavnivåmetodene ment å brukes — som en datakilde som din egen strategilogikk bygges oppå.

---

## Hva denne metoden gjør

* Ber om **én numerisk kontoegenskap**
* Utfører **ett asynkront kall**
* Returnerer **én verdi av typen `float`**

Typiske bruksområder:

* sjekk av saldo
* overvåking av egenkapital
* kontroll av margin og fri margin
* betingelser for risikostyring


---

## Oppsummering

* `account_info_double()` er en **lavnivå-getter** for numeriske kontoegenskaper.
* Den henter **nøyaktig én egenskap** per kall.
* Metoden returnerer et **rent Python-`float`**, klart til bruk.
* All beslutningslogikk blir på siden til den kallende koden.
