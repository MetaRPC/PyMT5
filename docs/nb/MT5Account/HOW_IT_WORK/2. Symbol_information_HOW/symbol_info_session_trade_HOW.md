## symbol_info_session_trade — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du avgjør **om handel er tillatt for et symbol akkurat nå** med den asynkrone lavnivåmetoden `symbol_info_session_trade()`.

I motsetning til kursøkter svarer handelsøkter på et annet spørsmål:

> *Kan du **åpne og lukke handler** for dette symbolet akkurat nå?*

Dette er en typisk sikkerhetssjekk som brukes før ordrer sendes.

---

## Metodesignatur

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `symbol` — navn på handelssymbolet
* `day_of_week` — ukedag som handelsøkten skal sjekkes for
* `session_index` — indeks for handelsøkten innenfor dagen (nummerert fra `0`)
* Metoden returnerer et objekt med start- og sluttid for handelsøkten

---

## 🧩 Kodeeksempel — Sjekke om handel er tillatt nå

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Søndag
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

I dette eksempelet brukes metoden til å sjekke **én handelsøkt** på gjeldende tidspunkt.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Bestemme gjeldende ukedag

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Her forberedes data for API-kallet.

* `datetime.weekday()` returnerer et tall fra `0` (mandag) til `6` (søndag)
* Enumen `DayOfWeek` i MT5 bruker:

  * `0` — søndag
  * `1` — mandag
  * …

Koden konverterer verdien til formatet som metoden `symbol_info_session_trade()` forventer.

---

### 2️⃣ Be om handelsøkt

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

I dette steget utføres ett asynkront kall.

Metoden svarer på spørsmålet:

> *Finnes det en handelsøkt med indeks 0 for dette symbolet på denne dagen?*

Hvis økten finnes:

* returneres et objekt med start- og sluttid for handel

Hvis økten ikke finnes:

* returnerer serveren en feil
* går kontrollen over til `except`-blokken

---

### 3️⃣ Konvertere gjeldende tid til API-format

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Tiden for handelsøkten returneres som **antall sekunder fra starten av dagen**.

For å sammenligne gjeldende tid med øktgrensene på riktig måte, konverteres den til samme format.

---

### 4️⃣ Sjekke om tiden ligger i intervallet

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Dette er den sentrale sjekken i eksempelet.

* hvis gjeldende tid ligger innenfor handelsøkten
* regnes handel som tillatt

Hvis gjeldende tid faller utenfor intervallet — er handel stengt.

---

### 5️⃣ Håndtere at handelsøkt mangler

```python
except Exception:
    return False
```

Hvis:

* handelsøkten ikke finnes
* dagen ikke er en handelsdag
* øktindeksen mangler

returnerer funksjonen `False`.

At en handelsøkt mangler, behandles som en vanlig situasjon.

---

## Oppsummering

I dette eksempelet brukes `symbol_info_session_trade()` til å sjekke om handel er tillatt for symbolet akkurat nå.

Metoden returnerer tidsgrensene for én handelsøkt, mens all logikk for å bestemme gjeldende tid, sammenligne og tolke resultatet utføres i brukerkoden.
