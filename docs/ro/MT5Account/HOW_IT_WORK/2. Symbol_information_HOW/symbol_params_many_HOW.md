## Cum funcționează symbol_params_many

---

## 📌 Prezentare

Exemplul arată cum citești parametrii tuturor instrumentelor pe pagini cu metoda asincronă de nivel jos `symbol_params_many()`.

Metoda citește mai multe proprietăți în același apel. Paginarea îți permite să împarți o listă lungă în răspunsuri mai mici.

---

## Semnătura metodei

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* Construiește parametrii într-un obiect `SymbolParamsManyRequest`.
* Specifică în cerere setările de paginare.
* Fiecare apel returnează o pagină de date.

---

## 🧩 Exemplu de cod: parcurgerea tuturor paginilor

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Pagina {page_number}: {len(data.symbol_infos)} instrumente citite")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Număr total de instrumente citite: {len(all_symbols)}")
    return all_symbols
```

Exemplul apelează `symbol_params_many()` într-o buclă pentru a citi paginile pe rând.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Inițializarea parametrilor de paginare

```python
page_number = 0
items_per_page = 100
```

* `page_number` este numărul paginii, începând de la `0`.
* `items_per_page` stabilește numărul maxim de instrumente pe pagină.

Alege o mărime a paginii potrivită pentru volumul datelor și numărul de apeluri.

---

### 2️⃣ Construirea cererii

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

La fiecare iterație:

* funcția construiește o cerere nouă;
* completează parametrii paginii curente.

Starea paginării este gestionată de codul apelant.

---

### 3️⃣ Citirea unei pagini

```python
data = await account.symbol_params_many(request)
```

În această etapă:

* funcția face un apel asincron;
* serverul returnează o pagină;
* răspunsul conține:

  * lista parametrilor pentru instrumentele de pe pagina curentă;
  * numărul total de instrumente (`symbols_total`).

---

### 4️⃣ Colectarea rezultatelor

```python
all_symbols.extend(data.symbol_infos)
```

Funcția adaugă instrumentele primite la lista completă.

Codul apelant reunește datele de pe toate paginile.

---

### 5️⃣ Condițiile de oprire

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Bucla se oprește când:

* numărul de instrumente strânse ajunge la totalul raportat.

---

```python
if len(data.symbol_infos) == 0:
    break
```

Există și o verificare suplimentară:

* dacă serverul returnează o pagină goală,
* funcția întrerupe parcurgerea.

---

### 6️⃣ Trecerea la pagina următoare

```python
page_number += 1
```

După prelucrarea paginii curente, funcția mărește numărul paginii și continuă bucla.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`symbol_params_many()`**:

* returnează o pagină cu parametrii instrumentelor;
* raportează numărul total de instrumente;
* citește pagina specificată în cerere;
* furnizează datele acelei pagini.

**`get_all_symbols()`**:

* gestionează numerele paginilor;
* colectează rezultatele;
* verifică condițiile de oprire;
* construiește lista finală.

---

## Pe scurt

Exemplul arată cum se lucrează cu un API paginat:

> Cere o pagină, prelucrează datele, verifică dacă ai terminat și cere pagina următoare.

`symbol_params_many()` furnizează datele pe pagini, iar codul apelant gestionează parcurgerea și reunirea rezultatelor.
