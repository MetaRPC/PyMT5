## Cum funcționează symbol_exist

---

## 📌 Prezentare

Exemplul arată cum verifici dacă terminalul recunoaște un instrument, folosind metoda asincronă de nivel jos `symbol_exist()`.

Verifică numele înainte de abonare, tranzacționare sau citirea parametrilor instrumentului.

Metoda răspunde la o singură întrebare:

> Terminalul recunoaște instrumentul cu acest nume?

---

## Semnătura metodei

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Metoda este asincronă. Apeleaz-o cu `await`.
* `symbol` este numele instrumentului, de exemplu `"EURUSD"`.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea.
* Rezultatul este un obiect care indică dacă instrumentul există.

---

## 🧩 Exemplu de cod: verificarea mai multor instrumente

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[EROARE]"
        print(f"{status} {symbol}: {'există' if exists else 'nu a fost găsit'}")

    return results
```

Exemplul apelează `symbol_exist()` pentru fiecare instrument din listă.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Parcurgerea listei de instrumente

```python
for symbol in symbols:
```

Funcția parcurge o listă de șiruri care conțin numele instrumentelor.

Verifică instrumentele pe rând.

---

### 2️⃣ Verificarea existenței instrumentului

```python
data = await account.symbol_exist(symbol=symbol)
```

Funcția efectuează un singur apel asincron pentru instrumentul curent.

* Trimite numele instrumentului.
* Terminalul verifică dacă îl recunoaște.
* Metoda returnează un obiect cu rezultatul verificării.

Dacă instrumentul lipsește, terminalul semnalează acest lucru prin obiectul returnat.

---

### 3️⃣ Citirea rezultatului

```python
results[symbol] = data.exists
```

Obiectul returnat conține câmpul `exists`.

* `True` — instrumentul există.
* `False` — instrumentul nu a fost găsit.

Funcția salvează în dicționar doar valoarea logică.

---

### 4️⃣ Prelucrarea rezultatelor

```python
for symbol, exists in results.items():
```

După încheierea verificărilor, funcția parcurge rezultatele separat.

Astfel poți:

* colecta mai întâi datele;
* afișa apoi informațiile sau lua o decizie.

---

### 5️⃣ Afișarea informațiilor

```python
status = "[OK]" if exists else "[EROARE]"
print(f"{status} {symbol}: {'există' if exists else 'nu a fost găsit'}")
```

Codul pregătește afișarea:

* Alege un indicator ușor de citit.
* Afișează numele instrumentului și rezultatul verificării.

Această etapă formatează rezultatul primit de la terminal.

---

## Pe scurt

`symbol_exist()` verifică dacă terminalul recunoaște numele dat.

Funcția apelează metoda separat pentru fiecare instrument și decide cum să prelucreze rezultatele.
