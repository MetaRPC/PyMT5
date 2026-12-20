## Cum funcționează symbol_info_margin_rate

---

## 📌 Prezentare

Exemplul arată cum citești coeficienții de marjă ai unui instrument în funcție de direcția tranzacției, cu metoda asincronă de nivel jos `symbol_info_margin_rate()`.

Cerințele de marjă pot diferi pentru cumpărare și vânzare, chiar și pentru același instrument.

Folosește metoda pentru a afla:

* câtă marjă poate fi necesară pentru deschiderea unei poziții;
* dacă se aplică aceiași coeficienți la cumpărare și la vânzare;
* cum pot influența instrumentul și tipul contului calculul marjei.

---

## Semnătura metodei

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `symbol` este numele instrumentului, de exemplu `"XAUUSD"`.
* `order_type` indică tipul ordinului, de exemplu `BUY` sau `SELL`.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea.
* Rezultatul conține coeficienții de marjă.

---

## 🧩 Exemplu de cod: compararea coeficienților de marjă pentru BUY și SELL

```python
# Citește coeficienții pentru BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Citește coeficienții pentru SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Coeficienții de marjă pentru XAUUSD:")
print(f"  BUY  — inițială: {buy_rates.initial_margin_rate}, de menținere: {buy_rates.maintenance_margin_rate}")
print(f"  SELL — inițială: {sell_rates.initial_margin_rate}, de menținere: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Coeficientul marjei inițiale este același în ambele direcții")
else:
    print("  Coeficienții marjei inițiale diferă. Verifică specificațiile instrumentului și tipul contului.")
```

Exemplul apelează metoda de două ori pentru același instrument, o dată pentru fiecare direcție.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea coeficienților de marjă pentru BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

La primul apel:

* Codul efectuează o cerere asincronă.
* Terminalul primește numele instrumentului și tipul de ordin BUY.
* Metoda returnează coeficienții de marjă pentru cumpărare.

Terminalul folosește acești coeficienți la calculul marjei unei poziții BUY.

---

### 2️⃣ Citirea coeficienților de marjă pentru SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Al doilea apel folosește:

* același instrument;
* aceeași metodă;
* tipul de ordin SELL.

Rezultatul este un al doilea obiect, cu datele pentru vânzare.

Fiecare apel:

* este independent;
* trimite o cerere separată;
* returnează date pentru tipul de ordin indicat.

---

### 3️⃣ Folosirea datelor primite

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Obiectele `buy_rates` și `sell_rates` au aceleași câmpuri:

* `initial_margin_rate` — coeficientul marjei inițiale.
* `maintenance_margin_rate` — coeficientul marjei de menținere.

Poți folosi valorile numerice pentru a:

* compara direcțiile;
* înregistra rezultatele în jurnal;
* calcula estimări proprii.

---

### 4️⃣ Compararea coeficienților

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Comparația se face în codul aplicației.

Exemplul compară **coeficientul marjei inițiale** pentru BUY și SELL:

* Dacă valorile coincid, coeficientul inițial este același în ambele direcții.
* Dacă diferă, coeficientul inițial depinde de direcție.

Codul apelant decide cum folosește rezultatul comparației.

---

### 5️⃣ Interpretarea rezultatelor

```python
print("Coeficientul marjei inițiale este același în ambele direcții")
```

Când valorile coincid:

* Concluzia privește coeficientul inițial pentru instrumentul și ordinele verificate.
* Poți verifica separat modul de marjă al contului și coeficientul de menținere.

---

```python
print("Coeficienții marjei inițiale diferă. Verifică specificațiile instrumentului și tipul contului.")
```

Dacă valorile diferă:

* Coeficientul marjei inițiale depinde de direcția poziției.
* Diferența poate ține de tipul contului sau de specificațiile instrumentului.

Exemplul afișează rezultatul comparației pentru cele două tipuri de ordin.

---

## Pe scurt

`symbol_info_margin_rate()` furnizează coeficienții de marjă pentru instrumentul și tipul de ordin specificate.

Codul apelant poate compara valorile obținute prin apeluri separate.
