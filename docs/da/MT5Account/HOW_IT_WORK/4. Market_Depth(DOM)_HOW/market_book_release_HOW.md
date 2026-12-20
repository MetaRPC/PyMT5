## market_book_release — Sådan virker det

---

## 📌 Overblik

Metoden `market_book_release()` er designet til **eksplicit at afslutte arbejdet med Depth of Market (DOM)** for et symbol.

Den findes ikke til datahentning eller markedsanalyse, men til **korrekt styring af DOM'ens livscyklus som en ressource**.

Denne metode skal **altid** kaldes, når arbejdet med order book'en er færdigt.

---

## Hvorfor market_book_release findes

DOM er **ikke en engangsanmodning**, men en aktiv ressource:

* den åbnes ved at kalde `market_book_add()`
* vedligeholdes af serveren og terminalen
* forbruger ressourcer
* eksisterer over tid

`market_book_release()` er nødvendig for **eksplicit at fortælle systemet**, at:

> "Denne order book er ikke længere nødvendig, ressourcerne kan frigives"

Uden dette kald anses DOM for at være aktiv.

---

## Metodesignatur

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* metoden er asynkron
* arbejder inden for en allerede etableret forbindelse
* returnerer ikke markedsdata
* lukker ikke forbindelsen til serveren

---

## 🧩 Kodeeksempel — Garanteret afmelding via context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Kunne ikke abonnere på {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Dette eksempel demonstrerer det korrekte brugsmønster for `market_book_release()`.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Åbning af DOM

```python
await account.market_book_add(symbol)
```

DOM overføres til aktiv tilstand:

* terminalen begynder at vedligeholde order book'en
* data bliver tilgængelige via `market_book_get()`

---

### 2️⃣ Arbejde med order book'en inde i context'en

```python
yield
```

I denne blok:

* er DOM garanteret åben
* kan du trygt anmode om dens tilstand
* kan brugerkoden afsluttes på en hvilken som helst måde

---

### 3️⃣ Automatisk afmelding

```python
await account.market_book_release(symbol)
```

Denne kode udføres **altid**:

* ved normal afslutning
* ved `return`
* ved en exception

Dette er en central garanti for korrekt frigivelse af ressourcer.

---

## Hvad market_book_release gør og IKKE gør

**Gør:**

* lukker DOM for symbolet
* frigiver ressourcer på terminalen og serveren
* afslutter abonnementet på order book'en

**Gør IKKE:**

* lukker ikke forbindelsen
* afslutter ikke handelssessionen
* påvirker ikke andre symboler
* returnerer ikke data

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`market_book_release()`**:

* styrer DOM'ens livscyklus
* afslutter arbejdet med ressourcen

**Brugerkode**:

* beslutter, hvornår DOM ikke længere er nødvendig
* garanterer kaldet af release
* definerer arkitekturen (try/finally, context manager osv.)

---

## Opsummering

Metoden `market_book_release()` blev skabt med ét specifikt formål:

> **eksplicit og sikkert at afslutte arbejdet med order book'en**

Den er ikke valgfri og bør betragtes som et **obligatorisk trin** i ethvert arbejde med DOM.

Korrekt brugsmønster:

> **åbn DOM → arbejd → frigiv altid ressourcen**
