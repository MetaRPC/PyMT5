## account_info_integer — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter **heltallsegenskaper for kontoen** med den asynkrone lavnivåmetoden `account_info_integer()`.

Metoden brukes til å be om verdier som i MetaTrader er representert som heltall: om handel er tillatt, leverage-størrelse, konto-login, handelsmodus og andre flagg eller parametere.

I motsetning til `account_info_double()` returnerer denne metoden alltid et **heltall (`int`)**.

---

## Metodesignatur

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Viktige punkter:**

* Metoden er asynkron og kalles med `await`.
* `property_id` angir **hvilken heltallsegenskap** for kontoen som skal hentes.
* `deadline` og `cancellation_event` styrer kjøretiden for kallet.
* Resultatet returneres som et vanlig Python-`int`.

---

## 🧩 Kodeeksempel — Forhåndssjekk av kontoen før handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sjekk: er handel tillatt på kontoen
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel er deaktivert på denne kontoen")
        return False

    # Sjekk: er leverage satt riktig
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ugyldig leverage-innstilling")
        return False

    print(f"[OK] Kontoen er klar til handel (Leverage: 1:{leverage})")
    return True
```

I dette eksempelet brukes `account_info_integer()` som kilde til **flagg og parametere** som trengs for en grunnleggende sjekk av om kontoen er klar for handel.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Sjekke om handel er tillatt

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Her sendes en forespørsel om én heltallsegenskap for kontoen — et flagg som viser om handel er tillatt.

* metoden utfører et asynkront kall
* returverdien er et heltall (`int`)

I praksis brukes denne verdien som et boolsk flagg:

* `0` — handel er deaktivert
* verdi som ikke er null — handel er tillatt

Selve metoden **tolker ikke** denne verdien — den returnerer bare et tall.

---

### 2️⃣ Bruke verdien i applikasjonslogikken

```python
if not trade_allowed:
    print("[ERROR] Handel er deaktivert på denne kontoen")
    return False
```

På dette steget starter vanlig brukerlogikk:

* verdien som ble mottatt fra `account_info_integer()` brukes i en betingelse
* når handel er deaktivert, avsluttes kjøringen av funksjonen

Denne beslutningen ligger helt **utenfor ansvaret til lavnivå-API-et**.

---

### 3️⃣ Sjekke leverage

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Her utføres et nytt kall til samme metode, men med en annen `property_id`.

Viktig:

* hvert kall ber om **nøyaktig én egenskap**
* metoden cacher ikke verdier
* hver verdi hentes uavhengig

---

### 4️⃣ Bruke sjekken

```python
if leverage < 1:
    print("[ERROR] Ugyldig leverage-innstilling")
    return False
```

Den mottatte verdien brukes direkte:

* sammenlignes med forventet terskel
* når verdien er feil, avbrytes kjøringen

Som i forrige tilfelle:

* metoden vet ikke hvilken leverage som regnes som akseptabel
* tolkning av verdien er ansvaret til den kallende koden

---

## Oppsummering

I dette eksempelet brukes `account_info_integer()` som en enkel kilde til kontoens heltallsparametere.

Metoden kalles flere ganger med ulik `property_id`, og all beslutningslogikk bygges oppå de returnerte verdiene.

Denne tilnærmingen gjør det mulig å:

* skille datahenting fra tolkning
* gjenbruke lavnivå-API-et i ulike strategier
* styre oppførselen til handelslogikken eksplisitt
