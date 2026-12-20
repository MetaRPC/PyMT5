## Cum funcționează symbols_total

---

## 📌 Prezentare

Exemplul folosește metoda asincronă de nivel jos `symbols_total()` pentru a număra instrumentele și a calcula ponderea celor din Market Watch.

Metoda returnează totalul în câmpul `total`. Codul apelant folosește această valoare pentru calcule.

---

## Semnătura metodei

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `selected_only=True` — numără doar instrumentele din Market Watch.
* `selected_only=False` — numără toate instrumentele disponibile pe server.
* Rezultatul este un obiect cu valoarea numerică `total`.

---

## 🧩 Exemplu de cod: calculul ponderii instrumentelor din Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Utilizarea listei Market Watch:")
    print(f"  Sunt selectate {used} din {total} instrumente ({usage_pct:.1f}%)")

    return result
```

Exemplul apelează metoda de două ori pentru a compara numărul total de instrumente cu numărul celor din Market Watch.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea numărului total de instrumente

```python
all_data = await account.symbols_total(selected_only=False)
```

La primul apel:

* funcția trimite o cerere asincronă;
* serverul returnează numărul instrumentelor disponibile;
* valoarea se află în `all_data.total`.

---

### 2️⃣ Numărarea instrumentelor din Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Al doilea apel folosește aceeași metodă pentru o listă mai restrânsă:

* serverul numără doar instrumentele din Market Watch;
* rezultatul se află în `mw_data.total`.

---

### 3️⃣ Extragerea valorilor numerice

```python
total = all_data.total
used = mw_data.total
```

În această etapă:

* funcția citește local câmpurile returnate;
* apoi lucrează cu ele ca numere în Python.

---

### 4️⃣ Calcularea procentului

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Codul aplicației:

* evită împărțirea la zero;
* calculează procentul instrumentelor selectate în Market Watch.

---

### 5️⃣ Construirea rezultatului

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

`symbols_total()` furnizează totalul pentru lista cerută. Codul apelant construiește dicționarul cu statisticile.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbols_total()`**:

* numără instrumentele;
* alege lista în funcție de `selected_only`;
* returnează valoarea în câmpul `total`;
* lasă calculele suplimentare în seama codului apelant.

**`calculate_mw_usage()`**:

* apelează metoda cu parametri diferiți;
* compară rezultatele;
* calculează procentul;
* construiește statisticile.

---

## Pe scurt

Exemplul arată cum să folosești valorile citite prin API:

> Citește valorile numerice, efectuează calculul și interpretează rezultatul.

`symbols_total()` furnizează datele de bază, iar codul apelant efectuează analiza.
