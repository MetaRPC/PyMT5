## Cum funcționează symbol_info_session_quote

---

## 📌 Prezentare

Exemplul arată cum citești sesiunile de cotare ale unui instrument cu metoda asincronă de nivel jos `symbol_info_session_quote()`.

Metoda îți spune la ce ore publică terminalul cotații pentru instrument în ziua aleasă.

De reținut:

* Programul de cotare descrie disponibilitatea cotațiilor. Pentru plasarea ordinelor, consultă programul de tranzacționare.
* Sesiunile pot diferi de la o zi la alta.
* O zi poate avea mai multe sesiuni.

---

## Semnătura metodei

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului, de exemplu `"EURUSD"`.
* `day_of_week` indică ziua săptămânii.
* `session_index` indică sesiunea din zi, numerotată de la `0`.
* Rezultatul conține ora de început și ora de sfârșit.

---

## 🧩 Exemplu de cod: citirea primei sesiuni de cotare din fiecare zi

```python
days = {
    market_info_pb2.SUNDAY: "Duminică",
    market_info_pb2.MONDAY: "Luni",
    market_info_pb2.TUESDAY: "Marți",
    market_info_pb2.WEDNESDAY: "Miercuri",
    market_info_pb2.THURSDAY: "Joi",
    market_info_pb2.FRIDAY: "Vineri",
    market_info_pb2.SATURDAY: "Sâmbătă"
}

print("Sesiuni de cotare pentru EURUSD:")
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
        print(f"  {day_name:10s} Fără sesiune")
```

Exemplul cere **prima sesiune de cotare (`session_index = 0`)** pentru fiecare zi a săptămânii.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Parcurgerea zilelor săptămânii

```python
for day_enum, day_name in days.items():
```

Codul parcurge zilele una câte una.

* `day_enum` este transmis metodei API.
* `day_name` este numele afișat.

Fiecare zi este verificată separat.

---

### 2️⃣ Citirea sesiunii de cotare

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Codul face un singur apel asincron pentru ziua curentă.

Întrebarea pe care o adresează terminalului este:

> Există pentru acest instrument o sesiune de cotare cu indexul 0 în ziua aleasă?

Dacă sesiunea există:

* Metoda returnează orele de început și de sfârșit.

Dacă serverul semnalează lipsa sesiunii:

* Apelul ridică o excepție.
* Codul continuă în blocul `except`.

---

### 3️⃣ Formatul orelor sesiunii

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Începutul și sfârșitul sesiunii sunt exprimate în secunde de la miezul nopții.

Codul apelant le convertește în formatul `HH:MM`.

Metoda furnizează valorile temporale folosite în calcul.

---

### 4️⃣ Afișarea programului

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Dacă sesiunea există:

* Codul afișează ziua săptămânii.
* Alături de ea apare intervalul de cotare.

Formatarea se face local.

---

### 5️⃣ Tratarea unei sesiuni indisponibile

```python
except Exception:
    print(f"  {day_name:10s} Fără sesiune")
```

Dacă serverul semnalează că sesiunea cu indexul `0` lipsește:

* Blocul `except` tratează excepția.
* Codul afișează mesajul `Fără sesiune`.

O zi fără sesiune poate face parte din programul normal.

---

## Pe scurt

`symbol_info_session_quote()` citește programul de cotare al unui instrument.

Fiecare apel returnează începutul și sfârșitul unei sesiuni pentru ziua și indexul indicate. Codul apelant parcurge zilele, formatează orele și tratează sesiunile indisponibile.
