## symbol_info_session_quote — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je **koerssessies** voor een trading-symbool kunt ophalen met de asynchrone low-level methode `symbol_info_session_quote()`.

De methode wordt gebruikt om te bepalen **op welke uren de terminal koersen publiceert** voor een specifiek symbool op een bepaalde dag van de week.

Belangrijk:

* Dit betreft *koersen*, niet de beschikbaarheid om te traden
* Sessies kunnen per dag van de week verschillen
* Een enkele dag kan meerdere sessies hebben

---

## Methodesignatuur

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `symbol` — naam van het trading-symbool (bijv. `"EURUSD"`)
* `day_of_week` — een specifieke dag van de week
* `session_index` — sessie-index binnen de dag (de nummering begint bij `0`)
* De methode geeft een object terug met de start- en eindtijd van de sessie

---

## 🧩 Codevoorbeeld — Alle koerssessies van de week ophalen

```python
days = {
    market_info_pb2.SUNDAY: "zondag",
    market_info_pb2.MONDAY: "maandag",
    market_info_pb2.TUESDAY: "dinsdag",
    market_info_pb2.WEDNESDAY: "woensdag",
    market_info_pb2.THURSDAY: "donderdag",
    market_info_pb2.FRIDAY: "vrijdag",
    market_info_pb2.SATURDAY: "zaterdag"
}

print("EURUSD-koerssessies:")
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
        print(f"  {day_name:10s} Geen sessie")
```

In dit voorbeeld wordt de **eerste koerssessie (`session_index = 0`)** opgevraagd voor elke dag van de week.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Door de dagen van de week itereren

```python
for day_enum, day_name in days.items():
```

De code itereert achtereenvolgens door alle dagen van de week.

* `day_enum` wordt gebruikt bij het aanroepen van de API
* `day_name` wordt alleen gebruikt voor de opgemaakte uitvoer

Elke dag wordt onafhankelijk verwerkt.

---

### 2️⃣ Een koerssessie opvragen

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Bij deze stap wordt één asynchrone aanroep uitgevoerd.

De methode beantwoordt de vraag:

> *Is er een koerssessie met index 0 voor dit symbool op deze dag?*

Als de sessie bestaat:

* Wordt een object met de start- en eindtijd teruggegeven

Als er geen sessie is:

* Geeft de server een error terug
* Gaat de besturing over naar `except`

---

### 3️⃣ Formaat van de sessietijd

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

De start- en eindtijd van de sessie worden teruggegeven als **aantal seconden vanaf het begin van de dag**.

De conversie naar het formaat `HH:MM` wordt volledig aan de kant van de gebruikerscode uitgevoerd.

De API geeft alleen ruwe tijdwaarden terug.

---

### 4️⃣ Sessie-informatie weergeven

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Als de sessie bestaat:

* Wordt de dag van de week weergegeven
* Wordt het koersinterval weergegeven

Dit is puur een visuele weergave van de gegevens.

---

### 5️⃣ Een ontbrekende sessie afhandelen

```python
except Exception:
    print(f"  {day_name:10s} Geen sessie")
```

Als er geen koerssessie met index `0` is voor de betreffende dag:

* Wordt de exception opgevangen
* Wordt het bericht `Geen sessie` weergegeven

De afwezigheid van een sessie wordt behandeld als een normale situatie.

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_session_quote()` gebruikt om informatie over koerssessies voor een trading-symbool op te halen.

De methode geeft de start- en eindtijd terug voor één sessie voor de opgegeven dag van de week en index, en alle logica voor het itereren door de dagen, het opmaken van de tijd en het afhandelen van ontbrekende sessies blijft aan de kant van de gebruikerscode.
