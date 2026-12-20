## Cum funcționează symbol_is_synchronized

---

## 📌 Prezentare

Exemplul folosește metoda asincronă de nivel jos `symbol_is_synchronized()` pentru a verifica dacă datele unui instrument sunt sincronizate și pentru a aștepta sincronizarea cu serverul.

După sincronizare:

* terminalul a încărcat datele instrumentului;
* terminalul poate furniza cotații, sesiuni și actualizări de preț.

Până la sincronizare, unele interogări pot returna date goale sau neactualizate.

---

## Semnătura metodei

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului.
* Rezultatul conține un indicator de sincronizare.
* Metoda raportează starea curentă. Pentru a solicita încărcarea datelor, selectează instrumentul.

---

## 🧩 Exemplu de cod: așteptarea sincronizării

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"Instrumentul {symbol} este deja sincronizat")
        return True

    print(f"Selectez instrumentul {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"Instrumentul {symbol} s-a sincronizat la încercarea {attempt + 1}")
            return True

        print(f"Încercarea {attempt + 1}/{max_retries}: sincronizarea este încă în curs...")

    print(f"Instrumentul {symbol} nu s-a sincronizat după {max_retries} încercări")
    return False
```

Exemplul verifică starea, selectează instrumentul dacă este necesar, așteaptă și verifică din nou.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Verificarea stării curente

```python
result = await account.symbol_is_synchronized(symbol)
```

La primul apel:

* funcția trimite o cerere asincronă;
* serverul raportează starea sincronizării;
* funcția citește rezultatul din `result.synchronized`.

Dacă valoarea este `True`, funcția returnează imediat rezultatul.

---

### 2️⃣ Selectarea instrumentului în terminal

```python
await account.symbol_select(symbol, True)
```

Dacă instrumentul nu este încă sincronizat:

* funcția îl adaugă în Market Watch;
* terminalul începe să încarce datele.

Sincronizarea poate dura puțin după selectare.

---

### 3️⃣ Repetarea verificării după o pauză

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Funcția mărește treptat pauza:

* Prima verificare are loc după 0,5 secunde.
* Pauza crește la încercările următoare.

Astfel serverul are timp să termine încărcarea datelor.

---

### 4️⃣ Verificarea după fiecare pauză

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

După fiecare pauză:

* funcția verifică din nou starea;
* dacă sincronizarea s-a terminat, returnează `True`.

---

### 5️⃣ Tratarea unei sincronizări nereușite

```python
print(f"Instrumentul {symbol} nu s-a sincronizat după {max_retries} încercări")
return False
```

Dacă instrumentul rămâne nesincronizat după ultima încercare:

* funcția îl tratează ca indisponibil;
* codul apelant poate evita operațiunile care depind de datele sale.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbol_is_synchronized()`**:

* raportează starea curentă a sincronizării;
* citește starea în momentul apelului;
* returnează indicatorul de sincronizare.

**`ensure_symbol_synchronized()`**:

* decide ce urmează dacă instrumentul nu este sincronizat;
* selectează instrumentul;
* așteaptă și repetă verificarea;
* returnează decizia finală.

---

## Pe scurt

Exemplul arată cum folosești starea returnată de API:

> Verifică starea, pornește acțiunea, verifică din nou și ia o decizie.

`symbol_is_synchronized()` furnizează starea curentă, iar codul apelant gestionează selectarea, pauzele și reîncercările.
