## account_info_double — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter **en specifik numerisk konto-egenskab** ved hjælp af den lav-niveau asynkrone metode `account_info_double()`.

Metoden er designet til at anmode om **præcis én kontoværdi**, der er lagret som et flydende kommatal (f.eks. balance, equity, margin level).

Den udfører **én anmodning** og returnerer **én værdi af typen `float`**.

Metoden udfører ingen aggregering, validering eller handelslogik.

Kort sagt:

> Metoden anmoder ganske enkelt om *"giv mig denne numeriske konto-egenskab"*
> og returnerer resultatet som en almindelig Python-`float`.

---

## Metodesignatur

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Vigtige punkter:**

* Metoden er **asynkron** og skal kaldes med `await`.
* `property_id` angiver, **hvilken konto-egenskab** der skal anmodes om.
* `deadline` og `cancellation_event` styrer **kaldets udførelsestid**.
* Returværdien er en **almindelig Python-`float`**.

---

## 🧩 Kodeeksempel — Tjek margin level før handel

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% er under minimum {min_level:.2f}%"
        )

    return True
```

I dette eksempel bruges `account_info_double()` som en **byggesten** til et simpelt sikkerhedstjek, før der åbnes handler.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Metodekald

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Denne linje udfører **én anmodning** om en enkelt numerisk konto-egenskab.

* `ACCOUNT_MARGIN_LEVEL` angiver, **hvilken værdi der skal hentes**
* metoden afventer asynkront terminalens svar
* ved vellykket udførelse returneres en `float`

På dette stadie:

* udføres ingen validering
* sker ingen fortolkning af værdien
* tallet returneres nøjagtigt, som terminalen leverer det

---

### 2️⃣ Arbejde med returværdien

```python
print(f"Margin Level: {margin_level:.2f}%")
```

Returværdien er et **almindeligt Python-tal**.

* ingen protobuf-objekter
* ingen indlejrede strukturer
* ingen yderligere parsing af data nødvendig

Værdien kan straks bruges i beregninger, logs eller betingelser.

---

### 3️⃣ Anvendelse af forretningslogik

```python
if margin_level < min_level:
    raise ValueError(...)
```

Efter modtagelsen af den numeriske værdi begynder **almindelig brugerapplikationslogik**.

I dette eksempel:

* `margin_level` er værdien returneret fra `account_info_double()`
* `min_level` er en tærskel defineret af strategilogik eller risikostyring

Koden sammenligner ganske enkelt to tal og træffer en beslutning:

* hvis margin level er under det acceptable — afbrydes udførelsen
* hvis betingelsen er opfyldt — afsluttes funktionen vellykket

Det er vigtigt at forstå ansvarsgrænsen:

* `account_info_double()` **returnerer kun et tal**
* sammenligning, fortolkning og reaktion på værdien **er ikke en del af API'et**

Det er præcis sådan, lav-niveau-metoder er tænkt til at blive brugt — som en datakilde, oven på hvilken din egen strategilogik bygges.

---

## Hvad denne metode gør

* Anmoder om **én numerisk konto-egenskab**
* Udfører **ét asynkront kald**
* Returnerer **én værdi af typen `float`**

Typiske anvendelsesscenarier:

* tjek af balance
* overvågning af equity
* kontrol af margin og fri margin
* betingelser for risikostyring


---

## Opsummering

* `account_info_double()` er en **lav-niveau getter** til numeriske konto-egenskaber.
* Den henter **præcis én egenskab** pr. kald.
* Metoden returnerer en **ren Python-`float`**, klar til brug.
* Al beslutningslogik forbliver på den kaldende kodes side.
