## Cum funcționează symbol_info_session_trade

---

## 📌 Prezentare

Exemplul arată cum verifici dacă ora curentă intră în sesiunea de tranzacționare a unui instrument, folosind metoda asincronă de nivel jos `symbol_info_session_trade()`.

Programul de tranzacționare răspunde la întrebarea:

> Ora curentă se află în intervalul în care poți deschide și închide poziții pe acest instrument?

Aceasta este una dintre verificările pe care le poți face înainte de trimiterea ordinelor.

---

## Semnătura metodei

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului.
* `day_of_week` indică ziua pentru care ceri programul.
* `session_index` indică sesiunea din zi, numerotată de la `0`.
* Rezultatul conține ora de început și ora de sfârșit a sesiunii.

---

## 🧩 Exemplu de cod: verificarea sesiunii la ora curentă

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Duminică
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

Exemplul verifică dacă ora curentă intră într-o singură sesiune de tranzacționare.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Determinarea zilei curente

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Funcția pregătește valoarea pe care o va trimite metodei.

* `datetime.weekday()` returnează valori de la `0` (luni) la `6` (duminică).
* Enumerarea `DayOfWeek` din MT5 folosește:

  * `0` — duminică;
  * `1` — luni;
  * …

Codul convertește ziua în formatul cerut de `symbol_info_session_trade()`.

---

### 2️⃣ Citirea sesiunii de tranzacționare

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Funcția efectuează un singur apel asincron.

Întrebarea pentru terminal este:

> Există pentru acest instrument o sesiune de tranzacționare cu indexul 0 în ziua aleasă?

Dacă sesiunea există:

* Metoda returnează orele de început și de sfârșit.

Dacă serverul semnalează lipsa sesiunii:

* Apelul ridică o excepție.
* Codul continuă în blocul `except`.

---

### 3️⃣ Conversia orei curente

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Orele sesiunii sunt exprimate în secunde de la miezul nopții.

Pentru comparație, funcția exprimă și ora curentă în secunde de la miezul nopții.

---

### 4️⃣ Compararea orei cu intervalul sesiunii

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

Funcția verifică limitele intervalului:

* Dacă ora curentă intră în sesiune,
* funcția returnează `True`.

Dacă ora este în afara intervalului, funcția returnează `False`.

---

### 5️⃣ Tratarea unei sesiuni indisponibile

```python
except Exception:
    return False
```

Blocul `except` poate fi atins dacă:

* instrumentul nu are o sesiune de tranzacționare în ziua respectivă;
* piața este închisă în acea zi;
* indexul sesiunii nu există.

În acest caz, funcția returnează `False`.

O zi fără sesiune poate face parte din programul normal.

---

## Pe scurt

`symbol_info_session_trade()` furnizează programul de tranzacționare pentru instrument.

Metoda returnează limitele unei sesiuni. Codul apelant determină ora curentă, o compară cu intervalul și interpretează rezultatul.
