## market_book_release — Cum funcționează

---

## 📌 Prezentare generală

Metoda `market_book_release()` **închide explicit abonamentul la registrul de ordine (Depth of Market, DOM)** pentru un simbol.

Apelul eliberează resursele asociate abonamentului.

Apelează metoda **de fiecare dată** când ai terminat de lucrat cu registrul de ordine.

---

## De ce trebuie închis abonamentul

Abonamentul la registrul de ordine rămâne activ în timp:

* se deschide prin apelul `market_book_add()`
* este menținut de server și de terminal
* ocupă resurse cât timp rămâne activ
* rămâne deschis între citiri

Prin `market_book_release()`, aplicația semnalează explicit că a terminat de folosit registrul:

> „Registrul nu mai este necesar. Resursele pot fi eliberate.”

Până la închidere, abonamentul rămâne activ.

---

## Semnătura metodei

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Caracteristici:

* metoda este asincronă
* folosește conexiunea deja stabilită
* închide doar abonamentul la registru
* lasă deschisă conexiunea la server

---

## 🧩 Exemplu de cod — Închiderea automată a abonamentului cu un manager de context

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Abonarea la registrul de ordine pentru {symbol} a eșuat.")

        print(f"[ABONARE] Registrul de ordine pentru {symbol} este activ.")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[DEZABONARE] Abonamentul la registrul de ordine pentru {symbol} s-a închis.")
```

Managerul de context apelează `market_book_release()` din blocul `finally`.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Deschiderea registrului

```python
await account.market_book_add(symbol)
```

După ce abonarea reușește:

* terminalul începe să actualizeze registrul de ordine
* datele pot fi citite cu `market_book_get()`

---

### 2️⃣ Folosirea registrului în interiorul contextului

```python
yield
```

Când execuția ajunge la `yield`:

* abonamentul este deja activ
* codul clientului poate citi starea registrului
* ieșirea din context declanșează apelul de închidere

---

### 3️⃣ Închiderea automată a abonamentului

```python
await account.market_book_release(symbol)
```

Blocul `finally` încearcă să închidă abonamentul la fiecare ieșire din context:

* la terminarea normală a blocului
* la un `return`
* când apare o excepție

Astfel, codul solicită eliberarea resurselor chiar și dacă operația din interiorul contextului eșuează.

---

## Efectele apelului `market_book_release()`

**Pentru simbolul indicat:**

* închide registrul de ordine
* eliberează resursele din terminal și de pe server
* încheie abonamentul la registru

**Conexiunea și sesiunea:**

* conexiunea rămâne deschisă
* sesiunea de tranzacționare continuă
* abonamentele pentru celelalte simboluri rămân active
* datele de piață se citesc separat, cu `market_book_get()`

---

## Rolul metodei de nivel jos

Aplicația și metoda au roluri distincte în închiderea abonamentului:

**`market_book_release()`**:

* încheie abonamentul la registru
* eliberează resursele asociate

**Codul clientului**:

* stabilește când a terminat de folosit registrul
* se asigură că metoda este apelată la ieșire
* alege mecanismul de închidere, de exemplu `try/finally` sau un manager de context

---

## Rezumat

Folosește `market_book_release()` la sfârșitul monitorizării:

> **închide explicit abonamentul la registrul de ordine**

Include apelul de închidere ori de câte ori lucrezi cu un abonament la registru.

Ordinea apelurilor:

> **deschide registrul → folosește datele → închide abonamentul**
