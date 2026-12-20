## Cum funcționează symbol_info_string (SYMBOL_PATH)

---

## 📌 Prezentare

Exemplul arată cum citești o proprietate text a instrumentului cu metoda asincronă de nivel jos `symbol_info_string()` și o prelucrezi în codul aplicației.

Proprietatea `SYMBOL_PATH` descrie poziția instrumentului în arborele Market Watch din terminal.

---

## Semnătura metodei

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului.
* `property` indică proprietatea text de citit.
* Rezultatul este un obiect care conține valoarea text.

---

## 🧩 Exemplu de cod: citirea și descompunerea căii instrumentului

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Calea instrumentului: {path}")
print(f"Ierarhie: {' > '.join(folders)}")
```

Exemplul citește calea cu `symbol_info_string()` și o împarte în segmente.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea proprietății text

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

În această etapă:

* Funcția efectuează un singur apel asincron.
* Cererea trimite terminalului numele instrumentului și proprietatea de citit.
* Metoda returnează obiectul de răspuns.

Șirul asociat instrumentului este disponibil în răspuns.

---

### 2️⃣ Extragerea valorii

```python
path = result.value
```

Rezultatul conține:

* `result.value`, un șir obișnuit în Python;
* de exemplu, o cale de forma:

```
Forex\\Majors\\EURUSD
```

De aici înainte, funcția folosește valoarea primită fără alte apeluri.

---

### 3️⃣ Împărțirea căii în segmente

```python
folders = path.split("\\")
```

Nivelurile sunt delimitate de caracterul `\\`.

Rezultatul este o listă de șiruri:

```python
["Forex", "Majors", "EURUSD"]
```

Codul aplicației descompune șirul local.

---

### 4️⃣ Afișarea ierarhiei într-un format lizibil

```python
print(f"Ierarhie: {' > '.join(folders)}")
```

Expresia `join` formatează lista de segmente pentru afișare.

Rezultatul este util pentru:

* vizualizarea ierarhiei;
* depanare;
* afișarea în interfață.

---

## Ce înseamnă SYMBOL_PATH

`SYMBOL_PATH` descrie locul instrumentului în arborele Market Watch.

Ultimul segment este numele instrumentului. Segmentele anterioare reprezintă grupurile din care face parte.

De exemplu, calea:

```
Forex\\Majors\\EURUSD
```

se citește astfel:

> Instrumentul `EURUSD` se află în grupul `Majors`, din grupul `Forex`.

---

## De reținut

Structura valorii `SYMBOL_PATH`:

* depinde de organizarea instrumentelor în terminal;
* poate diferi de la un broker la altul;
* poate avea un număr diferit de niveluri.

Tratează calea ca pe o descriere a ierarhiei brokerului.

---

## Pe scurt

`symbol_info_string()` citește o proprietate text a instrumentului.

Codul aplicației decide cum descompune și afișează valoarea primită.
