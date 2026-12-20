## Cum funcționează symbol_info_integer

---

## 📌 Prezentare

Exemplul arată cum citești o proprietate întreagă a unui instrument cu metoda asincronă de nivel jos `symbol_info_integer()`.

MetaTrader reprezintă ca întregi numărul de zecimale, spread-ul în puncte, modurile de tranzacționare și alte proprietăți.

Fiecare apel citește o singură proprietate a unui instrument.

---

## Semnătura metodei

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului, de exemplu `"EURUSD"`.
* `property` indică proprietatea întreagă de citit.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea.
* Metoda returnează un obiect care conține valoarea întreagă.

---

## 🧩 Exemplu de cod: citirea numărului de zecimale și a spread-ului

```python
# Citește numărul de zecimale
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Zecimale: {result.value}")

# Citește spread-ul în puncte
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} puncte")
```

Exemplul citește două proprietăți folosite în calculele de preț și la verificarea condițiilor de tranzacționare.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea numărului de zecimale

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Primul apel asincron cere numărul de zecimale.

* Transmite numele instrumentului.
* Al doilea argument indică proprietatea `SYMBOL_DIGITS`.
* Terminalul trimite obiectul de răspuns.

Valoarea numerică se află în `result.value`.

---

### 2️⃣ Folosirea valorii

```python
print(f"Zecimale: {result.value}")
```

* `result.value` conține numărul de zecimale.
* Valoarea este de tip `int`.
* O poți folosi direct în calcule de preț.

Citirea atributului are loc local.

---

### 3️⃣ Citirea spread-ului

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Al doilea apel folosește același instrument și o altă proprietate.

Cum funcționează apelurile:

* Fiecare apel citește o singură proprietate.
* Metoda nu memorează automat valorile.
* Fiecare proprietate se cere separat.

---

### 4️⃣ Folosirea spread-ului

```python
print(f"Spread: {spread_result.value} puncte")
```

* `spread_result.value` conține spread-ul în puncte.
* Valoarea este întreagă.
* Exemplul o afișează direct, în puncte.

---

## Pe scurt

`symbol_info_integer()` furnizează proprietăți întregi ale instrumentelor.

Apelează metoda pentru fiecare proprietate necesară și folosește valorile returnate în codul aplicației.
