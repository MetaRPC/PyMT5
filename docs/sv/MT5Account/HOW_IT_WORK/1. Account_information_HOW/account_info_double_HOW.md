## account_info_double — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **en specifik numerisk kontoegenskap** med den asynkrona lågnivåmetoden `account_info_double()`.

Metoden är utformad för att begära **exakt ett kontovärde** som lagras som ett flyttal (t.ex. saldo, equity, marginalnivå).

Den utför **en begäran** och returnerar **ett värde av typen `float`**.

Metoden utför ingen aggregering, validering eller trading-logik.

Enkelt uttryckt:

> Metoden begär helt enkelt *"ge mig den här numeriska kontoegenskapen"*
> och returnerar resultatet som en vanlig Python-`float`.

---

## Metodsignatur

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Viktiga punkter:**

* Metoden är **asynkron** och måste anropas med `await`.
* `property_id` anger **vilken kontoegenskap** som ska begäras.
* `deadline` och `cancellation_event` styr **anropets exekveringstid**.
* Returvärdet är en **vanlig Python-`float`**.

---

## 🧩 Kodexempel — Kontrollera marginalnivån före trading

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Marginalnivå: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Marginalnivån {margin_level:.2f}% är under minimum {min_level:.2f}%"
        )

    return True
```

I detta exempel används `account_info_double()` som en **byggsten** för en enkel säkerhetskontroll innan handel öppnas.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Metodanrop

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Denna rad utför **en begäran** om en enda numerisk kontoegenskap.

* `ACCOUNT_MARGIN_LEVEL` anger **vilket värde som ska hämtas**
* metoden inväntar asynkront terminalens svar
* vid lyckad exekvering returneras en `float`

I detta skede:

* ingen validering utförs
* ingen tolkning av värdet sker
* talet returneras exakt som det tillhandahålls av terminalen

---

### 2️⃣ Att arbeta med returvärdet

```python
print(f"Marginalnivå: {margin_level:.2f}%")
```

Returvärdet är ett **vanligt Python-tal**.

* inga protobuf-objekt
* inga nästlade strukturer
* ingen ytterligare tolkning av data krävs

Värdet kan användas direkt i beräkningar, loggar eller villkor.

---

### 3️⃣ Tillämpa affärslogik

```python
if margin_level < min_level:
    raise ValueError(...)
```

Efter att det numeriska värdet tagits emot börjar **vanlig applikationslogik**.

I detta exempel:

* `margin_level` är värdet som returneras från `account_info_double()`
* `min_level` är ett tröskelvärde som definieras av strategilogik eller riskhantering

Koden jämför helt enkelt två tal och fattar ett beslut:

* om marginalnivån är under det godtagbara — avbryts exekveringen
* om villkoret uppfylls — slutförs funktionen framgångsrikt

Det är viktigt att förstå ansvarsgränsen:

* `account_info_double()` **returnerar endast ett tal**
* jämförelse, tolkning och reaktion på värdet **är inte en del av API:et**

Det är precis så här lågnivåmetoder är avsedda att användas — som en datakälla ovanpå vilken din egen strategilogik byggs.

---

## Vad metoden gör

* Begär **en numerisk kontoegenskap**
* Utför **ett asynkront anrop**
* Returnerar **ett värde av typen `float`**

Typiska användningsfall:

* kontroll av saldo
* övervakning av equity
* kontroll av marginal och fri marginal
* villkor för riskhantering


---

## Sammanfattning

* `account_info_double()` är en **lågnivå-getter** för numeriska kontoegenskaper.
* Den hämtar **exakt en egenskap** per anrop.
* Metoden returnerar en **ren Python-`float`**, redo att användas.
* All beslutslogik ligger kvar på den anropande kodens sida.
