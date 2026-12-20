## account_info_integer — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter **heltals-konto-egenskaber** ved hjælp af den lav-niveau asynkrone metode `account_info_integer()`.

Metoden bruges til at anmode om værdier, der i MetaTrader er repræsenteret som heltal: om handel er tilladt, gearingens størrelse, kontologin, trade mode og andre flag eller parametre.

I modsætning til `account_info_double()` returnerer denne metode altid et **heltal (`int`)**.

---

## Metodesignatur

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Vigtige punkter:**

* Metoden er asynkron og kaldes med `await`.
* `property_id` angiver, **hvilken heltals-egenskab** af kontoen der skal anmodes om.
* `deadline` og `cancellation_event` styrer kaldets udførelsestid.
* Resultatet returneres som en almindelig Python-`int`.

---

## 🧩 Kodeeksempel — Forhåndsvalidering af konto før handel

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Tjek: er handel tilladt på kontoen
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel er deaktiveret på denne konto")
        return False

    # Tjek: er gearingen konfigureret korrekt
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Ugyldig gearingsindstilling")
        return False

    print(f"[OK] Konto klar til handel (Gearing: 1:{leverage})")
    return True
```

I dette eksempel bruges `account_info_integer()` som kilde til **flag og parametre**, der er nødvendige for en grundlæggende validering af, om kontoen er klar til handel.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Tjek af handelstilladelse

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Her foretages en anmodning om en enkelt heltals-konto-egenskab — et flag, der angiver, om handel er tilladt.

* metoden udfører et asynkront kald
* returværdien er et heltal (`int`)

I praksis bruges denne værdi som et boolsk flag:

* `0` — handel er deaktiveret
* værdi forskellig fra nul — handel er tilladt

Metoden selv **fortolker ikke** denne værdi — den returnerer blot et tal.

---

### 2️⃣ Brug af værdien i applikationslogik

```python
if not trade_allowed:
    print("[ERROR] Handel er deaktiveret på denne konto")
    return False
```

På dette stadie begynder almindelig brugerlogik:

* værdien modtaget fra `account_info_integer()` bruges i en betingelse
* når handel er deaktiveret, afsluttes funktionens udførelse

Denne beslutning ligger fuldstændig **uden for det lav-niveau-API'ets ansvar**.

---

### 3️⃣ Tjek af gearing

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Her udføres et andet kald til den samme metode, men med et andet `property_id`.

Vigtigt:

* hvert kald anmoder om **præcis én egenskab**
* metoden cacher ikke værdier
* hver værdi hentes uafhængigt

---

### 4️⃣ Anvendelse af tjekket

```python
if leverage < 1:
    print("[ERROR] Ugyldig gearingsindstilling")
    return False
```

Den modtagne værdi bruges direkte:

* sammenlignet med den forventede tærskel
* når værdien er forkert, afbrydes udførelsen

Som i det foregående tilfælde:

* metoden ved ikke, hvilken gearing der anses for acceptabel
* fortolkningen af værdien er den kaldende kodes ansvar

---

## Opsummering

I dette eksempel bruges `account_info_integer()` som en simpel kilde til heltals-konto-parametre.

Metoden kaldes flere gange med forskellige `property_id`, og al beslutningslogik bygges oven på de returnerede værdier.

Denne tilgang giver mulighed for:

* at adskille datahentning fra fortolkning
* at genbruge det lav-niveau-API i forskellige strategier
* eksplicit at styre handelslogikkens adfærd
