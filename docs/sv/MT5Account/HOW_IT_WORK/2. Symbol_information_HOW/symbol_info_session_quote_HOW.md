## symbol_info_session_quote — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar **noteringssessioner** för en trading-symbol med den asynkrona lågnivåmetoden `symbol_info_session_quote()`.

Metoden används för att avgöra **vilka timmar terminalen publicerar noteringar** för en specifik symbol på en viss veckodag.

Viktigt:

* Detta gäller *noteringar*, inte handelstillgänglighet
* Sessioner kan skilja sig åt mellan veckodagar
* En enda dag kan ha flera sessioner

---

## Metodsignatur

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* `symbol` — trading-symbolens namn (t.ex. `"EURUSD"`)
* `day_of_week` — en specifik veckodag
* `session_index` — sessionens index inom dagen (numreringen börjar på `0`)
* Metoden returnerar ett objekt med sessionens start- och sluttid

---

## 🧩 Kodexempel — Hämta alla veckans noteringssessioner

```python
days = {
    market_info_pb2.SUNDAY: "söndag",
    market_info_pb2.MONDAY: "måndag",
    market_info_pb2.TUESDAY: "tisdag",
    market_info_pb2.WEDNESDAY: "onsdag",
    market_info_pb2.THURSDAY: "torsdag",
    market_info_pb2.FRIDAY: "fredag",
    market_info_pb2.SATURDAY: "lördag"
}

print("EURUSD noteringssessioner:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Ingen session")
```

I detta exempel begärs **den första noteringssessionen (`session_index = 0`)** för varje veckodag.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Iterera genom veckodagarna

```python
for day_enum, day_name in days.items():
```

Koden itererar sekventiellt genom alla veckodagar.

* `day_enum` används vid anrop till API:et
* `day_name` används endast för formaterad utskrift

Varje dag behandlas oberoende.

---

### 2️⃣ Begära en noteringssession

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

I detta steg utförs ett asynkront anrop.

Metoden besvarar frågan:

> *Finns det en noteringssession med index 0 för denna symbol på denna dag?*

Om sessionen finns:

* Ett objekt med start- och sluttid returneras

Om det inte finns någon session:

* Servern returnerar ett error
* Kontrollen går över till `except`

---

### 3️⃣ Formatet för sessionstid

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Sessionens start- och sluttid returneras som **antal sekunder från dagens början**.

Konverteringen till formatet `HH:MM` utförs helt på användarkodens sida.

API:et returnerar endast råa tidsvärden.

---

### 4️⃣ Visa sessionsinformation

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Om sessionen finns:

* Veckodagen visas
* Noteringsintervallet visas

Detta är enbart en visuell representation av data.

---

### 5️⃣ Hantera en saknad session

```python
except Exception:
    print(f"  {day_name:10s} Ingen session")
```

Om det inte finns någon noteringssession med index `0` för den aktuella dagen:

* Undantaget fångas
* Meddelandet `Ingen session` visas

Avsaknaden av en session behandlas som en normal situation.

---

## Sammanfattning

I detta exempel används `symbol_info_session_quote()` för att hämta information om noteringssessioner för en trading-symbol.

Metoden returnerar start- och sluttid för en session för den angivna veckodagen och indexet, och all logik för att iterera genom dagarna, formatera tiden och hantera saknade sessioner ligger kvar på användarkodens sida.
