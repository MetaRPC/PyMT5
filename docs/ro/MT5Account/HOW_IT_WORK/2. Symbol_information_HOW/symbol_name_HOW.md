## Cum funcționează symbol_name

---

## 📌 Prezentare

Exemplul citește numele instrumentelor după index cu metoda asincronă de nivel jos `symbol_name()` și construiește o listă, tratând erorile pe parcurs.

În practică, citești mai întâi numărul instrumentelor cu `symbols_total()`, apoi folosești `symbol_name()` pentru fiecare index.

---

## Semnătura metodei

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `index` este poziția instrumentului, numerotată de la `0`.
* `selected` alege lista în care se caută:

  * `True` — instrumentele din Market Watch;
  * `False` — toate instrumentele disponibile.
* Rezultatul este un obiect cu numele instrumentului.

---

## 🧩 Exemplu de cod: citirea listei cu tratarea erorilor

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Nu am putut citi instrumentul de la indexul {i}: {e}")
                continue

        print(f"Am citit {len(symbols)} din {total} instrumente")

    except Exception as e:
        print(f"Nu am putut citi numărul de instrumente: {e}")

    return symbols
```

Exemplul arată cum continui parcurgerea listei dacă interogarea unui instrument eșuează.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Numărarea instrumentelor

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

În prima etapă:

* funcția face un apel separat de nivel jos;
* serverul returnează numărul total din lista aleasă;
* funcția folosește totalul ca limită a buclei.

Totalul stabilește intervalul de indexuri pe care le poți transmite lui `symbol_name()`.

---

### 2️⃣ Parcurgerea indexurilor

```python
for i in range(total):
```

Codul parcurge indexurile de la 0 până la total minus 1:

* fiecare index corespunde unui instrument;
* ordinea listei este stabilită de server.

Indexul se poate schimba odată cu lista, așa că folosește numele pentru a identifica instrumentul ulterior.

---

### 3️⃣ Citirea numelui după index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

La fiecare iterație:

* funcția face un apel asincron;
* serverul returnează numele instrumentului de la indexul dat;
* numele este disponibil în `symbol_data.name`.

Pentru alte proprietăți, folosește metodele de informare despre instrument.

---

### 4️⃣ Tratarea unei erori pentru un singur index

```python
except Exception as e:
    print(f"Nu am putut citi instrumentul de la indexul {i}: {e}")
    continue
```

Dacă o interogare eșuează:

* funcția afișează eroarea pentru indexul respectiv;
* omite elementul care nu a putut fi citit;
* continuă cu următorul index.

Astfel, o singură eroare nu compromite lista deja citită.

---

### 5️⃣ Tratarea erorii la citirea totalului

```python
except Exception as e:
    print(f"Nu am putut citi numărul de instrumente: {e}")
```

Dacă totalul nu a putut fi citit:

* funcția nu poate stabili limita buclei;
* returnează o listă goală.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbol_name()`**:

* returnează numele de la indexul indicat;
* prelucrează o singură cerere;
* folosește lista selectată prin `selected`;
* lasă repetarea apelurilor în seama codului apelant.

**`get_symbols_safe()`**:

* citește numărul de instrumente;
* parcurge indexurile;
* tratează erorile;
* construiește lista finală.

---

## Pe scurt

Exemplul arată cum să parcurgi o listă indexată prin API:

> Citește mărimea listei, parcurge indexurile, tratează erorile și colectează rezultatele.

`symbol_name()` furnizează numele, iar codul apelant gestionează parcurgerea și erorile.
