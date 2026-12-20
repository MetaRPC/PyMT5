## symbol_info_session_trade — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man afgør, **om handel er tilladt for et symbol i øjeblikket**, ved hjælp af den lav-niveau asynkrone metode `symbol_info_session_trade()`.

I modsætning til kurs-sessioner besvarer handelssessioner et andet spørgsmål:

> *Kan du **åbne og lukke handler** for dette symbol lige nu?*

Dette er en typisk sikkerhedskontrol, der bruges, før der sendes ordrer.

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

Nøglepunkter:

* Metoden er asynkron og kaldes med `await`
* `symbol` — navnet på handelssymbolet
* `day_of_week` — ugedagen, for hvilken handelssessionen skal kontrolleres
* `session_index` — handelssessionens indeks inden for dagen (nummereret fra `0`)
* Metoden returnerer et objekt med handelssessionens start- og sluttidspunkt

---

## 🧩 Kodeeksempel — kontrol af, om handel er tilladt nu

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

I dette eksempel bruges metoden til at kontrollere **en enkelt handelssession** i øjeblikket.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Bestemmelse af den aktuelle ugedag

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Her forberedes data til API-kaldet.

* `datetime.weekday()` returnerer et tal fra `0` (mandag) til `6` (søndag)
* Enum'en `DayOfWeek` i MT5 bruger:

  * `0` — søndag
  * `1` — mandag
  * …

Koden konverterer værdien til det format, som metoden `symbol_info_session_trade()` forventer.

---

### 2️⃣ Anmodning om en handelssession

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

På dette trin udføres ét asynkront kald.

Metoden besvarer spørgsmålet:

> *Findes der en handelssession med indeks 0 for dette symbol på denne dag?*

Hvis sessionen findes:

* returneres et objekt med handelsstart- og sluttidspunkt

Hvis sessionen ikke findes:

* returnerer serveren en fejl
* kontrollen overgår til `except`-blokken

---

### 3️⃣ Konvertering af aktuel tid til API-format

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Handelssessionens tid returneres som **antal sekunder fra dagens begyndelse**.

For at kunne sammenligne den aktuelle tid korrekt med sessionens grænser konverteres den til samme format.

---

### 4️⃣ Kontrol af, om tidsintervallet passer

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Dette er den centrale kontrol i eksemplet.

* hvis den aktuelle tid ligger inden for handelssessionen
* betragtes handel som tilladt

Hvis den aktuelle tid falder uden for intervallet — er handlen lukket.

---

### 5️⃣ Håndtering af manglende handelssession

```python
except Exception:
    return False
```

Hvis:

* handelssessionen ikke findes
* dagen er en ikke-handelsdag
* session-indekset mangler

Returnerer funktionen `False`.

Fraværet af en handelssession behandles som en normal situation.

---

## Opsummering

I dette eksempel bruges `symbol_info_session_trade()` til at kontrollere, om handel er tilladt for symbolet i øjeblikket.

Metoden returnerer tidsgrænserne for en enkelt handelssession, mens al logik til at bestemme den aktuelle tid, sammenligne og fortolke resultatet udføres på brugerens side af koden.
