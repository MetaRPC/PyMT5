## symbol_info_session_trade — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du avgör **om handel är tillåten för en symbol vid det aktuella ögonblicket** med den asynkrona lågnivåmetoden `symbol_info_session_trade()`.

Till skillnad från noteringssessioner besvarar handelssessioner en annan fråga:

> *Kan du **öppna och stänga affärer** för denna symbol just nu?*

Detta är en typisk säkerhetskontroll som används innan order skickas.

---

## Metodsignatur

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `symbol` — trading-symbolens namn
* `day_of_week` — veckodag som handelssessionen ska kontrolleras för
* `session_index` — handelssessionens index inom dagen (numrerat från `0`)
* Metoden returnerar ett objekt med handelssessionens start- och sluttider

---

## 🧩 Kodexempel — Kontrollera om handel är tillåten nu

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # söndag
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

I detta exempel används metoden för att kontrollera **en enda handelssession** vid det aktuella ögonblicket.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Bestämma aktuell veckodag

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Här förbereds data för API-anropet.

* `datetime.weekday()` returnerar ett tal från `0` (måndag) till `6` (söndag)
* Enumet `DayOfWeek` i MT5 använder:

  * `0` — söndag
  * `1` — måndag
  * …

Koden konverterar värdet till det format som metoden `symbol_info_session_trade()` förväntar sig.

---

### 2️⃣ Begära handelssessionen

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

I detta steg utförs ett asynkront anrop.

Metoden besvarar frågan:

> *Finns det en handelssession med index 0 för denna symbol på denna dag?*

Om sessionen finns:

* ett objekt med handelns start- och sluttider returneras

Om sessionen inte finns:

* servern returnerar ett error
* kontrollen går över till `except`-blocket

---

### 3️⃣ Konvertera aktuell tid till API-format

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Handelssessionens tid returneras som **antal sekunder från dagens början**.

För att korrekt kunna jämföra aktuell tid med sessionens gränser konverteras den till samma format.

---

### 4️⃣ Kontrollera om tidsintervallet matchar

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Detta är nyckelkontrollen i exemplet.

* om aktuell tid ligger inom handelssessionen
* anses handel vara tillåten

Om aktuell tid faller utanför intervallet — är handeln stängd.

---

### 5️⃣ Hantera avsaknad av handelssession

```python
except Exception:
    return False
```

Om:

* handelssessionen inte finns
* dagen är en icke-handelsdag
* sessionsindexet saknas

Returnerar funktionen `False`.

Avsaknaden av en handelssession behandlas som en normal situation.

---

## Sammanfattning

I detta exempel används `symbol_info_session_trade()` för att kontrollera om handel är tillåten för symbolen vid det aktuella ögonblicket.

Metoden returnerar tidsgränserna för en enda handelssession, medan all logik för att bestämma aktuell tid, jämförelse och tolkning av resultatet utförs på användarkodens sida.
