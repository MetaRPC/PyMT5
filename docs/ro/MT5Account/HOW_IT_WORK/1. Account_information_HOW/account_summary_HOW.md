## Cum funcționează account_summary

---

## 📌 Prezentare

Exemplul arată cum să citești **rezumatul contului de tranzacționare** cu metoda asincronă de nivel jos `account_summary()`.

Alege `account_summary()` când ai nevoie de **mai multe proprietăți ale contului simultan**. Pentru o singură valoare poți folosi metoda `account_info_*` corespunzătoare tipului.

Metoda trimite **o singură cerere** și returnează un obiect cu date despre starea curentă a contului.

---

## Semnătura metodei

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Metoda este asincronă. Apeleaz-o cu `await`.
* `deadline` stabilește termenul-limită, iar `cancellation_event` permite anularea apelului.
* Rezultatul conține un set de proprietăți, astfel că apelul nu are nevoie de `property_id`.

---

## 🧩 Exemplu de cod: evaluarea riscului înainte de tranzacționare

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Citește indicatorii folosiți la evaluarea riscului
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Stabilește nivelul inițial de risc
    if leverage > 200:
        risk = "RIDICAT"
    elif leverage > 100:
        risk = "MEDIU"
    else:
        risk = "SCĂZUT"

    # Verifică pierderea curentă
    if equity < balance * 0.9:
        risk = "RIDICAT"

    print(f"Nivelul de risc: {risk}")
    print(f"  Levier: 1:{leverage}")
    print(f"  Sold: ${balance:.2f}")
    print(f"  Capital propriu: ${equity:.2f}")

    return risk
```

Exemplul citește starea curentă a contului cu `account_summary()` și folosește valorile primite pentru a evalua riscul.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea rezumatului contului

```python
summary = await account.account_summary()
```

Funcția face un singur apel asincron.

* Metoda cere rezumatul contului de la terminal.
* Funcția păstrează răspunsul în variabila `summary`.
* Câmpurile din răspuns sunt disponibile imediat pentru citire.

După apel, funcția are local toate valorile necesare exemplului.

---

### 2️⃣ Extragerea valorilor din rezumat

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

În această etapă, funcția lucrează cu răspunsul primit.

* `summary` este un obiect ale cărui câmpuri sunt disponibile în Python.
* Valorile se accesează ca atribute.
* Citirea câmpurilor are loc local.

Fiecare linie extrage valoarea necesară din rezumatul contului.

---

### 3️⃣ Evaluarea inițială a riscului în funcție de levier

```python
if leverage > 200:
    risk = "RIDICAT"
elif leverage > 100:
    risk = "MEDIU"
else:
    risk = "SCĂZUT"
```

De aici începe evaluarea propriu-zisă.

* Funcția citește efectul de levier.
* Îl compară cu pragurile din exemplu.
* Stabilește un nivel inițial de risc.

Pragurile sunt alese de codul apelant ca parte a regulii de evaluare.

---

### 4️⃣ Verificarea pierderilor curente

```python
if equity < balance * 0.9:
    risk = "RIDICAT"
```

A doua verificare completează evaluarea inițială.

* Funcția compară capitalul propriu cu soldul.
* Dacă diferența depășește pragul din exemplu, funcția clasifică riscul drept ridicat.

Comparația se face direct pe valorile primite.

---

### 5️⃣ Afișarea și returnarea rezultatului

```python
print(f"Nivelul de risc: {risk}")
...
return risk
```

La final, funcția:

* afișează evaluarea finală a riscului;
* returnează nivelul de risc sub formă de text.

Codul apelant poate folosi rezultatul pentru a decide ce urmează.

---

## Pe scurt

`account_summary()` furnizează o imagine a stării contului la momentul apelului.

Un singur apel returnează proprietățile necesare. Analiza și deciziile ulterioare se fac local, fără alte cereri către server.
