## market_book_release — Slik virker det

---

## 📌 Oversikt

Metoden `market_book_release()` er laget for **å avslutte arbeidet med Depth of Market (DOM) eksplisitt** for et symbol.

Den finnes ikke for datahenting eller markedsanalyse, men for **riktig livssyklusstyring av DOM som ressurs**.

Denne metoden må kalles **alltid** når arbeidet med ordreboken er ferdig.

---

## Hvorfor market_book_release finnes

DOM er **ikke en engangsforespørsel**, men en aktiv ressurs:

* den åpnes ved å kalle `market_book_add()`
* vedlikeholdes av serveren og terminalen
* bruker ressurser
* eksisterer over tid

`market_book_release()` trengs for **å si eksplisitt til systemet** at:

> "Denne ordreboken trengs ikke lenger, ressursene kan frigjøres"

Uten dette kallet regnes DOM som aktiv.

---

## Metodesignatur

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* metoden er asynkron
* virker innenfor en allerede etablert tilkobling
* returnerer ikke markedsdata
* lukker ikke tilkoblingen til serveren

---

## 🧩 Kodeeksempel — Garantert avmelding via context manager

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

Dette eksempelet viser det riktige bruksmønsteret for `market_book_release()`.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Åpne DOM

```python
await account.market_book_add(symbol)
```

DOM settes i aktiv tilstand:

* terminalen begynner å vedlikeholde ordreboken
* data blir tilgjengelige gjennom `market_book_get()`

---

### 2️⃣ Arbeide med ordreboken inne i konteksten

```python
yield
```

I denne blokken:

* er DOM garantert åpen
* kan du trygt be om tilstanden
* kan brukerkoden avsluttes på hvilken som helst måte

---

### 3️⃣ Automatisk avmelding

```python
await account.market_book_release(symbol)
```

Denne koden kjøres **alltid**:

* ved vanlig utgang
* ved `return`
* ved unntak

Dette er den sentrale garantien for riktig frigjøring av ressursen.

---

## Hva market_book_release gjør og IKKE gjør

**Gjør:**

* lukker DOM for symbolet
* frigjør ressurser i terminalen og på serveren
* avslutter abonnementet på ordreboken

**Gjør IKKE:**

* lukker ikke tilkoblingen
* avslutter ikke handelsøkten
* påvirker ikke andre symboler
* returnerer ikke data

---

## Rollen til lavnivåmetoden

Tydelig ansvarsgrense:

**`market_book_release()`**:

* styrer livssyklusen til DOM
* avslutter arbeidet med ressursen

**Brukerkode**:

* bestemmer når DOM ikke lenger trengs
* garanterer kallet som frigjør ressursen
* definerer arkitekturen (try/finally, context manager osv.)

---

## Oppsummering

Metoden `market_book_release()` ble laget for ett bestemt formål:

> **avslutte arbeidet med ordreboken eksplisitt og trygt**

Den er ikke valgfri og bør regnes som et **obligatorisk steg** i alt arbeid med DOM.

Riktig bruksmønster:

> **åpne DOM → arbeid → frigjør alltid ressursen**
