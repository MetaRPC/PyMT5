## Cum funcționează positions_total

---

## 📌 Prezentare

Exemplul arată cum citești numărul curent de poziții deschise cu metoda asincronă de nivel jos `positions_total()` și îl compari cu o valoare țintă.

Comparația este utilă pentru gestionarea riscului și monitorizarea contului:

* poți limita numărul maxim de poziții;
* poți urmări o țintă pentru numărul de poziții;
* poți evita acumularea prea multor poziții pe cont.

Metoda furnizează numărul curent de poziții deschise.

---

## Semnătura metodei

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* Pentru numărare, cererea nu are parametri de filtrare.
* Rezultatul conține doar numărul pozițiilor deschise.
* Codul apelant stabilește cum îl compară cu pragul dorit.

---

## 🧩 Exemplu de cod: compararea numărului de poziții cu ținta

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Ținta a fost atinsă: {current} poziții")
    elif difference > 0:
        print(f"[INFO] Cu {abs(difference)} peste țintă ({current}/{target_positions})")
    else:
        print(f"[INFO] Cu {abs(difference)} sub țintă ({current}/{target_positions})")

    return result
```

Exemplul compară starea curentă a contului cu ținta stabilită.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea numărului curent de poziții

```python
data = await account.positions_total()
current = data.total_positions
```

La acest pas:

* funcția face o singură cerere asincronă;
* serverul returnează numărul de poziții deschise;
* funcția citește numărul din răspuns.

Valoarea reflectă starea contului la momentul apelului.

---

### 2️⃣ Compararea cu ținta

```python
difference = current - target_positions
```

Codul calculează diferența față de țintă:

* valoarea se obține scăzând ținta din numărul curent;
* o valoare pozitivă înseamnă că numărul este peste țintă;
* o valoare negativă înseamnă că numărul este sub țintă.

---

### 3️⃣ Stabilirea stării

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Funcția alege starea în funcție de diferență:

* `exact` — numărul curent este egal cu ținta;
* `above` — numărul curent este peste țintă;
* `below` — numărul curent este sub țintă.

Aceste etichete fac parte din rezultatul construit de codul apelant.

---

### 4️⃣ Reacția la rezultat

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

În funcție de comparație, codul:

* alege mesajul potrivit;
* afișează starea și abaterea;
* poate aplica reguli suplimentare, de exemplu pentru deschiderea sau închiderea unor poziții.

---

### 5️⃣ Returnarea rezultatului

```python
return result
```

Funcția returnează un dicționar cu numărul curent, ținta, diferența și starea.

---

## Rolul metodei de nivel jos

Metoda și codul apelant au roluri distincte:

**`positions_total()`**:

* citește numărul de poziții deschise;
* reflectă starea curentă a contului;
* furnizează valoarea pentru comparație.

**Codul apelant**:

* stabilește numărul țintă;
* compară numărul curent cu ținta;
* interpretează rezultatul;
* decide operațiunile ulterioare.

---

## Pe scurt

Exemplul arată cum verifici starea contului în raport cu o țintă:

> Citește valoarea curentă, compar-o cu ținta și ia o decizie.

`positions_total()` furnizează numărul curent, iar codul apelant îl folosește în regulile strategiei.
