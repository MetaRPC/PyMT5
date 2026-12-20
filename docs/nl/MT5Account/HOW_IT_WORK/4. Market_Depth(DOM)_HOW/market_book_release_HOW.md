## market_book_release — Hoe het werkt

---

## 📌 Overzicht

De methode `market_book_release()` is bedoeld om **het werken met de marktdiepte (DOM)** voor een symbool **expliciet te beëindigen**.

Ze bestaat niet voor het ophalen van gegevens of voor marktanalyse, maar voor **correct beheer van de levenscyclus van de DOM als resource**.

Deze methode moet **altijd** worden aangeroepen wanneer het werken met het orderboek is voltooid.

---

## Waarom market_book_release bestaat

De DOM is **geen eenmalig verzoek**, maar een actieve resource:

* ze wordt geopend door `market_book_add()` aan te roepen
* onderhouden door de server en de terminal
* verbruikt resources
* bestaat in de loop van de tijd

`market_book_release()` is nodig om **het systeem expliciet te vertellen** dat:

> "Dit orderboek is niet langer nodig, de resources kunnen worden vrijgegeven"

Zonder deze aanroep wordt de DOM als actief beschouwd.

---

## Methodesignatuur

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon
* werkt binnen een reeds tot stand gebrachte verbinding
* geeft geen marktgegevens terug
* sluit de verbinding met de server niet

---

## 🧩 Codevoorbeeld — Gegarandeerd opzeggen via een context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kon niet abonneren op de DOM van {symbol}")

        print(f"[SUBSCRIBED] DOM van {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM van {symbol}")
```

Dit voorbeeld demonstreert het aanbevolen gebruikspatroon van `market_book_release()`.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De DOM openen

```python
await account.market_book_add(symbol)
```

De DOM wordt naar de actieve status overgezet:

* de terminal begint het orderboek te onderhouden
* de gegevens worden beschikbaar via `market_book_get()`

---

### 2️⃣ Werken met het orderboek binnen de context

```python
yield
```

In dit blok:

* is gegarandeerd dat de DOM open is
* kun je veilig de status ervan opvragen
* kan de gebruikerscode op elke manier eindigen

---

### 3️⃣ Automatisch opzeggen

```python
await account.market_book_release(symbol)
```

Deze code wordt **altijd** uitgevoerd:

* bij een normale afsluiting
* bij `return`
* bij een exception

Dit is een belangrijke garantie voor het correct vrijgeven van de resources.

---

## Wat market_book_release wel en NIET doet

**Wel:**

* sluit de DOM voor het symbool
* geeft de resources van de terminal en de server vrij
* beëindigt het abonnement op het orderboek

**NIET:**

* sluit de verbinding niet
* beëindigt de trading-sessie niet
* heeft geen invloed op andere symbolen
* geeft geen gegevens terug

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`market_book_release()`**:

* beheert de levenscyclus van de DOM
* beëindigt het werken met de resource

**Gebruikerscode**:

* beslist wanneer de DOM niet langer nodig is
* garandeert de release-aanroep
* bepaalt de architectuur (try/finally, context manager enz.)

---

## Samenvatting

De methode `market_book_release()` is gemaakt voor één specifiek doel:

> **het werken met het orderboek expliciet en veilig beëindigen**

Ze is niet optioneel en moet worden beschouwd als een **verplichte stap** bij elk werk met de DOM.

Correct gebruikspatroon:

> **DOM openen → werken → resource altijd vrijgeven**
