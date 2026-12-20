## market_book_release — Så fungerar det

---

## 📌 Översikt

Metoden `market_book_release()` är avsedd för att **uttryckligen avsluta arbetet med orderdjupet (DOM)** för en symbol.

Den finns inte för att hämta data eller analysera marknaden, utan för **korrekt hantering av DOM:s livscykel som resurs**.

Denna metod måste **alltid** anropas när arbetet med orderboken är klart.

---

## Varför market_book_release finns

DOM är **inte en engångsbegäran**, utan en aktiv resurs:

* den öppnas genom att anropa `market_book_add()`
* den underhålls av servern och terminalen
* den förbrukar resurser
* den existerar över tid

`market_book_release()` behövs för att **uttryckligen tala om för systemet** att:

> "Denna orderbok behövs inte längre, resurserna kan frigöras"

Utan detta anrop betraktas DOM som aktiv.

---

## Metodsignatur

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* metoden är asynkron
* den arbetar inom en redan etablerad anslutning
* den returnerar inga marknadsdata
* den stänger inte anslutningen till servern

---

## 🧩 Kodexempel — Garanterad avregistrering via context manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Detta exempel visar det korrekta användningsmönstret för `market_book_release()`.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Öppna DOM

```python
await account.market_book_add(symbol)
```

DOM övergår till aktivt tillstånd:

* terminalen börjar underhålla orderboken
* data blir tillgängliga via `market_book_get()`

---

### 2️⃣ Arbeta med orderboken inom kontexten

```python
yield
```

I detta block:

* DOM är garanterat öppen
* du kan tryggt begära dess tillstånd
* användarkoden kan avslutas på valfritt sätt

---

### 3️⃣ Automatisk avregistrering

```python
await account.market_book_release(symbol)
```

Denna kod körs **alltid**:

* vid normal avslutning
* vid `return`
* vid ett exception

Detta är en central garanti för korrekt frigörande av resurser.

---

## Vad market_book_release gör och INTE gör

**Gör:**

* stänger DOM för symbolen
* frigör resurser i terminalen och på servern
* avslutar prenumerationen på orderboken

**Gör INTE:**

* stänger inte anslutningen
* avslutar inte handelssessionen
* påverkar inte andra symboler
* returnerar inga data

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`market_book_release()`**:

* hanterar DOM:s livscykel
* avslutar arbetet med resursen

**Användarkoden**:

* avgör när DOM inte längre behövs
* garanterar att frigörandet anropas
* definierar arkitekturen (try/finally, context manager osv.)

---

## Sammanfattning

Metoden `market_book_release()` skapades för ett specifikt ändamål:

> **att uttryckligen och säkert avsluta arbetet med orderboken**

Den är inte valfri och bör betraktas som ett **obligatoriskt steg** i allt arbete med DOM.

Korrekt användningsmönster:

> **öppna DOM → arbeta → frigör alltid resursen**
