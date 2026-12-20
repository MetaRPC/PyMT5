## Cum funcționează symbol_info_double

---

## 📌 Prezentare

Exemplul arată cum citești o proprietate numerică a unui instrument cu metoda asincronă de nivel jos `symbol_info_double()`.

Metoda citește proprietăți în virgulă mobilă, cum ar fi valorile swap, prețurile sau pasul de preț.

Fiecare apel citește o singură proprietate numerică a unui instrument.

---

## Semnătura metodei

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului, de exemplu `"GBPUSD"`.
* `property` indică proprietatea numerică de citit.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea.
* Metoda returnează un obiect care conține valoarea numerică.

---

## 🧩 Exemplu de cod: citirea valorilor swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Citește swap-ul pentru pozițiile long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Citește swap-ul pentru pozițiile short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pentru {symbol}:")
    print(f"  Poziție long: {long_swap_data.value:.2f}")
    print(f"  Poziție short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Exemplul citește valorile swap pentru poziții long și short pe același instrument.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Cererea unei proprietăți numerice

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Funcția efectuează un singur apel asincron.

* Trimite numele instrumentului.
* Al doilea argument indică proprietatea numerică de citit.
* Clientul trimite cererea către terminal.

Răspunsul conține valoarea proprietății.

---

### 2️⃣ Citirea celeilalte proprietăți

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Al doilea apel specifică o altă valoare pentru `property`.

Cum funcționează apelurile:

* Fiecare apel cere o singură proprietate.
* Metoda citește valorile de la terminal la fiecare apel.
* Fiecare proprietate se cere separat.

---

### 3️⃣ Extragerea valorii numerice

```python
long_swap_data.value
short_swap_data.value
```

Obiectul returnat conține câmpul `value`.

* Câmpul conține valoarea proprietății cerute.
* Valoarea este de tip `float`.

Poți folosi `.value` direct în calcule sau mesaje.

---

### 4️⃣ Folosirea datelor primite

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Funcția reunește cele două valori într-un dicționar.

Dicționarul este construit de codul apelant:

* Fiecare apel `symbol_info_double()` furnizează o proprietate.
* Codul aplicației extrage valoarea din răspuns.
* Apelantul decide cum să grupeze și să folosească valorile.

---

## Pe scurt

`symbol_info_double()` furnizează proprietățile numerice ale instrumentelor.

Apelează metoda pentru fiecare proprietate necesară, apoi prelucrează și combină valorile în codul aplicației.
