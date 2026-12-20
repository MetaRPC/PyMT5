## Cum funcționează symbol_select

---

## 📌 Prezentare

Exemplul arată cum adaugi sau scoți instrumente din Market Watch cu metoda asincronă de nivel jos `symbol_select()`.

Funcția păstrează doar instrumentele dintr-o listă stabilită în prealabil.

---

## Semnătura metodei

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului.
* `select=True` adaugă instrumentul în Market Watch.
* `select=False` scoate instrumentul din Market Watch.
* Metoda returnează rezultatul operațiunii.

---

## 🧩 Exemplu de cod: păstrarea instrumentelor dorite în Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Scos din listă: {symbol}")

    print(f"Am scos {len(removed)} instrumente din Market Watch")
    return removed
```

Exemplul gestionează lista instrumentelor afișate prin apeluri `symbol_select()`.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Numărarea instrumentelor selectate

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

La început, funcția:

* cere numărul de instrumente din Market Watch;
* folosește valoarea ca limită pentru parcurgerea listei.

---

### 2️⃣ Parcurgerea instrumentelor după index

```python
for i in range(total):
```

Codul parcurge instrumentele care se află deja în Market Watch.

---

### 3️⃣ Citirea numelui instrumentului

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Pentru fiecare element:

* funcția obține numele după index;
* folosește numele pentru a decide dacă păstrează instrumentul.

---

### 4️⃣ Scoaterea instrumentului din Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Dacă instrumentul lipsește din `keep_symbols`:

* funcția apelează `symbol_select()` cu `select=False`;
* terminalul primește cererea de eliminare din Market Watch.

---

### 5️⃣ Verificarea rezultatului

```python
if data.success:
```

Metoda returnează un obiect cu indicatorul `success`:

* `True` — operațiunea a reușit;
* `False` — operațiunea nu s-a finalizat.

Codul apelant folosește acest indicator pentru a actualiza lista de instrumente eliminate.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbol_select()`**:

* adaugă sau scoate un instrument din Market Watch;
* execută operațiunea pentru un singur instrument;
* returnează rezultatul.

**`cleanup_market_watch()`**:

* stabilește instrumentele de păstrat;
* parcurge lista;
* alege instrumentele de eliminat;
* reunește rezultatele.

---

## Pe scurt

Exemplul arată cum gestionezi starea prin API-ul de nivel jos:

> Citește starea curentă, ia o decizie, schimbă starea și verifică rezultatul.

`symbol_select()` modifică un singur instrument, iar codul apelant gestionează întreaga listă Market Watch.
