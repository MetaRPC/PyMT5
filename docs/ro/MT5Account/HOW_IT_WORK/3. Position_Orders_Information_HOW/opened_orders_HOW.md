## Cum funcționează opened_orders

---

## 📌 Prezentare

Exemplul arată cum citești **starea curentă a contului de tranzacționare** cu metoda asincronă de nivel jos `opened_orders()`:

* lista ordinelor în așteptare;
* lista pozițiilor deschise.

Poți folosi rezultatul pentru a monitoriza contul, a afișa pozițiile și ordinele și a decide ce urmează.

---

## Semnătura metodei

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* `sort_mode` stabilește **doar ordinea ordinelor în așteptare**.
* Pozițiile sunt returnate fără sortare.
* Metoda returnează un singur obiect care conține ambele liste.

---

## 🧩 Exemplu de cod: citirea ordinelor în așteptare și a pozițiilor deschise

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ordine în așteptare: {len(data.opened_orders)}")
print(f"Poziții deschise: {len(data.position_infos)}")

# Afișează pozițiile
for pos in data.position_infos:
    print(
        f"Poziția nr. {pos.ticket}, {pos.symbol}: "
        f"{pos.volume} loturi la {pos.price_open}, rezultat: ${pos.profit:.2f}"
    )

# Afișează ordinele
for order in data.opened_orders:
    print(
        f"Ordinul nr. {order.ticket}, {order.symbol}: "
        f"{order.volume_initial} loturi la {order.price_open}"
    )
```

Exemplul afișează direct datele primite.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Apelarea metodei opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

În această etapă:

* codul trimite o singură cerere asincronă;
* serverul colectează datele curente ale contului;
* metoda returnează un singur obiect.

Obiectul reflectă starea contului la momentul cererii.

---

### 2️⃣ Structura rezultatului

Răspunsul conține două liste independente:

```python
data.opened_orders     # ordine în așteptare
data.position_infos    # poziții deschise
```

Fiecare listă descrie un tip de entitate:

* Pozițiile reprezintă expunerea deschisă.
* Ordinele în așteptare sunt instrucțiuni care așteaptă executarea.

Ambele liste fac parte din aceeași stare a contului.

---

### 3️⃣ Numărarea ordinelor și a pozițiilor

```python
len(data.opened_orders)
len(data.position_infos)
```

La acest pas:

* serverul a construit deja listele;
* clientul folosește `len()` pentru a număra elementele.

Numărătoarea reflectă direct listele returnate.

---

### 4️⃣ Parcurgerea pozițiilor deschise

```python
for pos in data.position_infos:
```

Fiecare poziție are câmpuri precum:

* `ticket` — identificatorul poziției;
* `symbol` — instrumentul tranzacționat;
* `volume` — volumul poziției;
* `price_open` — prețul de deschidere;
* `profit` — profitul sau pierderea curentă.

Codul aplicației:

* alege câmpurile necesare;
* formatează datele pentru afișare;
* stabilește ce informații sunt relevante.

---

### 5️⃣ Parcurgerea ordinelor în așteptare

```python
for order in data.opened_orders:
```

Pentru ordinele în așteptare:

* profitul curent apare abia după ce există o poziție;
* volumul inițial se citește din `volume_initial`;
* detaliile se află în lista `opened_orders`.

De aceea, exemplul parcurge separat ordinele și pozițiile.

---

### 6️⃣ Rolul parametrului sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Cum se aplică sortarea:

* Pentru ordinele în așteptare se folosește `sort_mode`.
* Pentru poziții se păstrează ordinea returnată.
* Serverul sortează ordinele.

Clientul primește lista ordinelor în ordinea cerută.

---

## Rolul metodei de nivel jos

Metoda și codul apelant au roluri distincte:

**`opened_orders()`**:

* citește starea curentă a ordinelor și pozițiilor;
* reunește datele pe server;
* returnează listele într-un singur obiect;
* lasă analiza datelor în seama aplicației.

**Codul apelant**:

* alege câmpurile necesare;
* stabilește cum să afișeze datele;
* decide ce operațiuni urmează.

---

## Pe scurt

Exemplul arată cum folosești un răspuns care grupează mai multe tipuri de date:

> Citește starea contului, parcurge datele și ia o decizie.

`opened_orders()` furnizează starea curentă de tranzacționare, iar codul apelant o interpretează.
