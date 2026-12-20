## symbol_info_session_trade — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan állapíthatod meg az alacsony szintű aszinkron `symbol_info_session_trade()` metódussal, **engedélyezett-e a kereskedés a szimbólumon az aktuális pillanatban**.

Ellentétben a jegyzési sessionökkel, a kereskedési sessionök más kérdésre válaszolnak:

> *Lehet-e **most** pozíciót nyitni és zárni** ehhez a szimbólumhoz?*

Ez tipikus biztonsági ellenőrzés rendelés küldése előtt.

---

## Metódus szignatúra

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév
* `day_of_week` — mely napon ellenőrzöd a kereskedési sessiont
* `session_index` — kereskedési session indexe az adott napon (`0`-tól)
* A metódus objektumot ad vissza a kereskedési session kezdő és záró idejével

---

## 🧩 Kódpélda — engedélyezett-e most a kereskedés

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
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

Ebben a példában a metódus **egyetlen kereskedési sessiont** ellenőriz az aktuális időpontra.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Aktuális hétköznap meghatározása

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Itt készülnek az API hívás adatai.

* `datetime.weekday()` `0` (hétfő) és `6` (vasárnap) között ad értéket
* Az MT5 `DayOfWeek` enumja:

  * `0` — vasárnap
  * `1` — hétfő
  * …

A kód átalakítja a `symbol_info_session_trade()` által várt formátumra.

---

### 2️⃣ Kereskedési session kérése

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Ebben a lépésben egy aszinkron hívás fut.

A metódus erre válaszol:

> *Van 0. indexű kereskedési session ehhez a szimbólumhoz ezen a napon?*

Ha van:

* objektum jön a kereskedés kezdő és záró idejével

Ha nincs:

* a szerver hibát ad
* az `except` blokk veszi át

---

### 3️⃣ Aktuális idő API formátumra

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

A kereskedési session ideje **a nap elejétől számított másodpercként** érkezik.

Az összehasonlításhoz az aktuális időt ugyanerre a formátumra kell hozni.

---

### 4️⃣ Időintervallum egyezés ellenőrzése

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Ez a példa kulcsellenőrzése.

* ha az aktuális idő a kereskedési sessionen belül van
* a kereskedés engedélyezettnek számít

Ha az idő kívül esik az intervallumon — a kereskedés zárva.

---

### 5️⃣ Kereskedési session hiánya

```python
except Exception:
    return False
```

Ha:

* nincs kereskedési session
* nem kereskedési nap
* hiányzik a session index

A függvény `False`-t ad vissza.

A session hiánya normális helyzet.

---

## Összefoglalás

Ebben a példában a `symbol_info_session_trade()` azt ellenőrzi, engedélyezett-e a kereskedés a szimbólumon az aktuális pillanatban.

A metódus egy kereskedési session időhatárait adja vissza; az aktuális idő meghatározása, az összehasonlítás és az eredmény értelmezése a felhasználói kód oldalán marad.