## order_modify — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de nivel jos `order_modify()` pentru a **schimba prețul de intrare al unui ordin în așteptare**.

Caracteristicile operațiunii:

* ordinul există deja
* este identificat prin câmpul `ticket`
* metoda trimite o cerere de modificare pentru acel ordin
* ordinul rămâne în așteptare până la executare

Metoda permite ajustarea unui ordin deja plasat în funcție de condițiile pieței.

---

## Semnătura metodei

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Caracteristici:

* metoda este asincronă
* modificarea este o operațiune de tranzacționare
* identifică ordinul existent prin `ticket`
* aplică modificările conform parametrilor din cerere

---

## 🧩 Exemplu de cod — Modificarea prețului unui ordin în așteptare

```python
# Citește cotația curentă a instrumentului
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calculează prețul nou, la 15 pips sub Bid
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Construiește cererea de modificare
request = OrderModifyRequest(
    ticket=789012,      # Identificatorul ordinului în așteptare
    stop_loss=0,        # Valoarea SL transmisă în exemplu
    take_profit=0,      # Valoarea TP transmisă în exemplu
    price=new_price     # Noul preț de intrare
)

result = await account.order_modify(request)
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea cotației curente

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

La acest pas:

* se solicită ultimul tick al simbolului
* se citește prețul Bid curent
* cotația este preluată fără a trimite vreun ordin

Prețul Bid servește drept referință pentru calculul noului preț.

---

### 2️⃣ Calcularea noului preț al ordinului

```python
new_price = current_bid - (15 * pip_size)
```

Strategia stabilește noul preț:

* prețul propus este sub prețul Bid curent
* aceasta este o situație tipică pentru un ordin Buy Limit
* distanța aleasă în exemplu este de 15 pips

Calculul se face în aplicația client.

---

### 3️⃣ Construirea cererii `OrderModifyRequest`

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Câmpurile din exemplu:

* `ticket` — identificatorul ordinului de modificat
* `price` — noul preț de intrare
* `stop_loss` și `take_profit` — valorile SL și TP incluse în cerere

Dacă ordinul are deja niveluri SL și TP, verifică ce înseamnă valoarea `0` pentru aceste câmpuri înainte de a trimite cererea.

---

### 4️⃣ Trimiterea cererii de modificare

```python
result = await account.order_modify(request)
```

La acest pas:

* cererea de modificare este trimisă serverului
* serverul verifică noul preț
* se aplică regulile de tranzacționare și restricțiile brokerului

Serverul acceptă sau respinge modificarea.

---

### 5️⃣ Rezultatul operațiunii

Răspunsul poate include:

* codul de rezultat al operațiunii
* descrierea rezultatului
* datele ordinului după modificare

Codul clientului trebuie **să verifice rezultatul**.

---

## Rolul metodei de nivel jos

Aplicația pregătește modificarea, iar serverul verifică dacă o poate aplica:

**`order_modify()`**:

* primește cererea de modificare
* solicită aplicarea modificării pe server
* returnează rezultatul tehnic
* folosește parametrii furnizați în cerere

**Codul clientului**:

* decide când trebuie modificat ordinul
* calculează noul preț
* alege parametrii de modificat
* analizează rezultatul operațiunii

---

## Rezumat

Folosește `order_modify()` pentru a **actualiza parametrii unui ordin existent**.

Ordinea pașilor:

> **citește cotația → calculează noii parametri → trimite modificarea → verifică rezultatul**

Metoda permite ajustarea ordinelor în așteptare în cadrul unei strategii automatizate.
