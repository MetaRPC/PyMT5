## order_close — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de nivel jos `order_close()` pentru a **închide o poziție deschisă**.

`order_close()` inițiază o **operațiune de tranzacționare**. Dacă închiderea reușește:

* starea contului se modifică
* poziția se închide integral sau parțial, în funcție de volum
* se realizează rezultatul financiar aferent volumului închis

Metoda se folosește când poziția există deja și îi cunoști identificatorul `ticket`.

---

## Semnătura metodei

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Caracteristici:

* metoda este asincronă
* trimite o cerere de închidere
* vizează poziția cu identificatorul specificat
* returnează rezultatul executării

---

## 🧩 Exemplu de cod — Închiderea integrală a unei poziții

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = închide integral poziția
    slippage=20      # Abaterea maximă de preț acceptată
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCES] Poziția a fost închisă")
else:
    print(f"[ÎNCHIDERE NECONFIRMATĂ] Cod: {result.returned_code}")
    print(f"Descriere: {result.returned_code_description}")
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Indicarea identificatorului poziției

```python
ticket=123456
```

Câmpul `ticket` identifică în mod unic poziția:

* metoda folosește identificatorul primit în cerere
* existența poziției se confirmă la procesarea cererii
* codul clientului trebuie să furnizeze identificatorul corect

Dacă identificatorul este greșit, serverul returnează o eroare.

---

### 2️⃣ Închiderea integrală cu `volume = 0`

```python
volume=0
```

Semnificația parametrului:

* `0` înseamnă **închiderea integrală a poziției**
* serverul determină volumul curent al poziției
* codul clientului poate omite astfel volumul efectiv

Pentru o **închidere parțială**, specifică un `volume` pozitiv, mai mic decât volumul poziției.

---

### 3️⃣ Limitarea abaterii de preț

```python
slippage=20
```

Parametrul `slippage`:

* indică abaterea maximă admisă a prețului
* limitează diferența de preț acceptată la executare
* face parte din condițiile cererii de tranzacționare

Dacă prețul iese din intervalul acceptat, închiderea poate fi respinsă.

---

### 4️⃣ Trimiterea cererii de închidere

```python
result = await account.order_close(request)
```

La acest pas:

* cererea de închidere este trimisă serverului
* serverul încearcă să închidă poziția la piață
* starea contului se poate modifica

Executarea cererii are efect asupra poziției și asupra rezultatului financiar.

---

### 5️⃣ Verificarea rezultatului executării

```python
result.returned_code
```

În exemplu, codul returnat se interpretează astfel:

* `10009` — cererea a fost executată
* altă valoare — consultă descrierea pentru a afla starea cererii

Răspunsul include și o descriere a codului returnat.

Verifică rezultatul după fiecare apel.

---

## Rolul metodei de nivel jos

Metoda transmite cererea, iar aplicația stabilește condițiile de închidere:

**`order_close()`**:

* trimite cererea de închidere a poziției
* solicită executarea ei pe server
* returnează rezultatul tehnic

**Codul clientului**:

* alege poziția de închis
* stabilește volumul de închis
* fixează abaterea de preț acceptată
* analizează rezultatul
* decide ce urmează

---

## Rezumat

`order_close()` trimite o cerere de **închidere integrală sau parțială a unei poziții**.

Ordinea pașilor:

> **construiește cererea → trimite-o → verifică rezultatul → decide ce urmează**

Metoda se folosește în sisteme automatizate pentru gestionarea riscului și ieșirea din poziții.
