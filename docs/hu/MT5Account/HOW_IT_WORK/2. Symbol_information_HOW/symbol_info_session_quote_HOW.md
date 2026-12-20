## symbol_info_session_quote — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **jegyzési (quote) sessionöket** egy kereskedési szimbólumhoz az alacsony szintű aszinkron `symbol_info_session_quote()` metódussal.

A metódus azt határozza meg, **mely órákban jelennek meg jegyzések** az adott szimbólumra az adott hétköznap.

Fontos:

* Ez a *jegyzésekről* szól, nem a kereskedés elérhetőségéről
* A sessionök hétköznaponként eltérhetnek
* Egy nap több session is lehet

---

## Metódus szignatúra

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév (pl. `"EURUSD"`)
* `day_of_week` — konkrét hétköznap
* `session_index` — session indexe az adott napon (`0`-tól)
* A metódus objektumot ad vissza a session kezdő és záró idejével

---

## 🧩 Kódpélda — heti jegyzési sessionök

```python
days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD Quote Sessions:")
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
        print(f"  {day_name:10s} No session")
```

Ebben a példában minden hétköznapra az **első jegyzési session** (`session_index = 0`) kérdeződik le.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Hétköznapok bejárása

```python
for day_enum, day_name in days.items():
```

A kód sorban végigmegy a hét minden napján.

* `day_enum` — API híváshoz
* `day_name` — csak formázott kiíráshoz

Minden nap önállóan kerül feldolgozásra.

---

### 2️⃣ Jegyzési session kérése

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Ebben a lépésben egy aszinkron hívás fut.

A metódus erre válaszol:

> *Van 0. indexű jegyzési session ehhez a szimbólumhoz ezen a napon?*

Ha van session:

* objektum jön kezdő és záró idővel

Ha nincs:

* a szerver hibát ad
* az `except` veszi át az irányítást

---

### 3️⃣ Session idő formátuma

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

A kezdő és záró idő **a nap elejétől számított másodpercként** érkezik.

Az `HH:MM` formátumra váltás teljes egészében a felhasználói kódon történik.

Az API csak nyers időértékeket ad.

---

### 4️⃣ Session információ megjelenítése

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Ha van session:

* megjelenik a hétköznap
* megjelenik a jegyzési intervallum

Ez tisztán vizuális adatmegjelenítés.

---

### 5️⃣ Hiányzó session kezelése

```python
except Exception:
    print(f"  {day_name:10s} No session")
```

Ha az adott napon nincs 0. indexű jegyzési session:

* a kivételt elkapod
* `No session` üzenet jelenik meg

A session hiánya normális helyzet.

---

## Összefoglalás

Ebben a példában a `symbol_info_session_quote()` jegyzési session információt ad egy kereskedési szimbólumhoz.

A metódus egy session kezdő és záró idejét adja vissza a megadott naphoz és indexhez; a napok bejárása, az idő formázása és a hiányzó sessionök kezelése a felhasználói kód oldalán marad.