## symbol_info_session_quote — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan man henter **kurs-sessioner** for et handelssymbol ved hjælp af den lav-niveau asynkrone metode `symbol_info_session_quote()`.

Metoden bruges til at bestemme, **på hvilke tidspunkter terminalen publicerer kurser** for et bestemt symbol på en bestemt ugedag.

Vigtigt:

* Dette vedrører *kurser*, ikke handelstilgængelighed
* Sessioner kan variere efter ugedag
* En enkelt dag kan have flere sessioner

---

## Metodesignatur

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Nøglepunkter:

* Metoden er asynkron og skal kaldes med `await`
* `symbol` — navnet på handelssymbolet (f.eks. `"EURUSD"`)
* `day_of_week` — en bestemt ugedag
* `session_index` — session-indeks inden for dagen (nummereringen starter fra `0`)
* Metoden returnerer et objekt med sessionens start- og sluttidspunkt

---

## 🧩 Kodeeksempel — hentning af alle ugens kurs-sessioner

```python
days = {
    market_info_pb2.SUNDAY: "Søndag",
    market_info_pb2.MONDAY: "Mandag",
    market_info_pb2.TUESDAY: "Tirsdag",
    market_info_pb2.WEDNESDAY: "Onsdag",
    market_info_pb2.THURSDAY: "Torsdag",
    market_info_pb2.FRIDAY: "Fredag",
    market_info_pb2.SATURDAY: "Lørdag"
}

print("EURUSD kurs-sessioner:")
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

I dette eksempel anmodes der om den **første kurs-session (`session_index = 0`)** for hver ugedag.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Gennemløb af ugens dage

```python
for day_enum, day_name in days.items():
```

Koden gennemløber sekventielt alle ugens dage.

* `day_enum` bruges ved kald til API'et
* `day_name` bruges kun til formateret output

Hver dag behandles uafhængigt.

---

### 2️⃣ Anmodning om en kurs-session

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

På dette trin udføres ét asynkront kald.

Metoden besvarer spørgsmålet:

> *Findes der en kurs-session med indeks 0 for dette symbol på denne dag?*

Hvis sessionen findes:

* Returneres et objekt med start- og sluttidspunkt

Hvis der ingen session er:

* Returnerer serveren en fejl
* Kontrollen overgår til `except`

---

### 3️⃣ Formatet for session-tid

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Sessionens start- og sluttidspunkt returneres som **antal sekunder fra dagens begyndelse**.

Konverteringen til formatet `HH:MM` udføres helt på brugerens side af koden.

API'et returnerer kun rå tidsværdier.

---

### 4️⃣ Visning af session-information

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Hvis sessionen findes:

* Vises ugedagen
* Vises kurs-intervallet

Dette er udelukkende en visuel repræsentation af data.

---

### 5️⃣ Håndtering af manglende session

```python
except Exception:
    print(f"  {day_name:10s} Ingen session")
```

Hvis der ikke er nogen kurs-session med indeks `0` for den givne dag:

* Fanges undtagelsen
* Beskeden `Ingen session` vises

Fraværet af en session behandles som en normal situation.

---

## Opsummering

I dette eksempel bruges `symbol_info_session_quote()` til at hente information om kurs-sessioner for et handelssymbol.

Metoden returnerer start- og sluttidspunkt for én session for den angivne ugedag og det angivne indeks, og al logik til at gennemløbe dage, formatere tid og håndtere manglende sessioner forbliver på brugerens side af koden.
