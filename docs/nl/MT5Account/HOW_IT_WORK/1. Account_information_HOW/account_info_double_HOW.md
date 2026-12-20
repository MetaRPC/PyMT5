## account_info_double — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je **een specifieke numerieke accounteigenschap** kunt ophalen met de asynchrone low-level methode `account_info_double()`.

De methode is bedoeld om **precies één accountwaarde** op te vragen die wordt opgeslagen als een drijvendekommagetal (bijvoorbeeld saldo, equity, margeniveau).

Ze voert **één verzoek** uit en geeft **één waarde van het type `float`** terug.

De methode voert geen aggregatie, validatie of trading-logica uit.

Simpel gezegd:

> De methode vraagt eenvoudigweg *"geef me deze numerieke accounteigenschap"*
> en geeft het resultaat terug als een gewone Python-`float`.

---

## Methodesignatuur

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Belangrijkste punten:**

* De methode is **asynchroon** en moet met `await` worden aangeroepen.
* `property_id` geeft aan **welke accounteigenschap** wordt opgevraagd.
* `deadline` en `cancellation_event` bepalen **de uitvoeringstijd van de aanroep**.
* De teruggegeven waarde is een **gewone Python-`float`**.

---

## 🧩 Codevoorbeeld — Het margeniveau controleren vóór het traden

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margeniveau: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margeniveau {margin_level:.2f}% ligt onder het minimum {min_level:.2f}%"
        )

    return True
```

In dit voorbeeld wordt `account_info_double()` gebruikt als **bouwsteen** voor een eenvoudige veiligheidscontrole voordat er trades worden geopend.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Method-aanroep

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Deze regel voert **één verzoek** uit voor een enkele numerieke accounteigenschap.

* `ACCOUNT_MARGIN_LEVEL` geeft aan **welke waarde moet worden opgehaald**
* de methode wacht asynchroon op het antwoord van de terminal
* bij een succesvolle uitvoering wordt een `float` teruggegeven

In dit stadium:

* wordt er geen validatie uitgevoerd
* vindt er geen interpretatie van de waarde plaats
* wordt het getal exact teruggegeven zoals de terminal het aanlevert

---

### 2️⃣ Werken met de teruggegeven waarde

```python
print(f"Margeniveau: {margin_level:.2f}%")
```

De teruggegeven waarde is een **gewoon Python-getal**.

* geen protobuf-objecten
* geen geneste structuren
* geen aanvullende dataverwerking nodig

De waarde kan direct worden gebruikt in berekeningen, logs of condities.

---

### 3️⃣ Bedrijfslogica toepassen

```python
if margin_level < min_level:
    raise ValueError(...)
```

Nadat de numerieke waarde is ontvangen, begint de **gewone applicatielogica van de gebruiker**.

In dit voorbeeld:

* is `margin_level` de waarde die door `account_info_double()` wordt teruggegeven
* is `min_level` een drempelwaarde die wordt bepaald door strategie-logica of risicobeheer

De code vergelijkt eenvoudigweg twee getallen en neemt een beslissing:

* als het margeniveau onder het acceptabele niveau ligt, wordt de uitvoering onderbroken
* als aan de conditie is voldaan, wordt de functie met succes afgerond

Het is belangrijk om de grens van de verantwoordelijkheid te begrijpen:

* `account_info_double()` **geeft alleen een getal terug**
* vergelijken, interpreteren en reageren op de waarde **maken geen deel uit van de API**

Precies zo zijn low-level methoden bedoeld om te worden gebruikt — als databron waarop je je eigen strategie-logica bouwt.

---

## Wat deze methode doet

* Vraagt **één numerieke accounteigenschap** op
* Voert **één asynchrone aanroep** uit
* Geeft **één waarde van het type `float`** terug

Typische gebruiksscenario's:

* saldo controleren
* equity monitoren
* marge en vrije marge bewaken
* condities voor risicobeheer

---

## Samenvatting

* `account_info_double()` is een **low-level getter** voor numerieke accounteigenschappen.
* Ze haalt **precies één eigenschap** per aanroep op.
* De methode geeft een **schone Python-`float`** terug, klaar voor gebruik.
* Alle besluitvormingslogica blijft aan de kant van de aanroepende code.
