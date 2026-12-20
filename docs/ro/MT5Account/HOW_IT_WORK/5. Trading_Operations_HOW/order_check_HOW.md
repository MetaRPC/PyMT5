## order_check — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de nivel jos `order_check()` pentru a **verifica pe server o cerere de tranzacționare** înainte de a trimite ordinul spre executare.

Verificarea preliminară răspunde la întrebarea:

> Cererea îndeplinește condițiile de tranzacționare din acest moment?

`order_check()` **verifică doar cererea**. Apelul nu deschide poziții și nu modifică starea contului.

---

## Semnătura metodei

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Caracteristici:

* metoda este asincronă
* primește o cerere de tranzacționare aproape completă
* validează cererea pe server
* nu creează ordine și nu blochează fonduri

---

## 🧩 Exemplu de cod — Verificarea mai multor volume

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Verificarea volumelor pentru un ordin de cumpărare EURUSD:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} loturi — "
                f"Marjă: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Marjă liberă: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[RESPINS] {volume:>6.2f} loturi — "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Alegerea volumelor de testat

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Codul clientului:

* stabilește volumele posibile ale poziției
* testează pe rând fiecare volum
* folosește `order_check()` pentru verificare

---

### 2️⃣ Construirea cererii de tranzacționare

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

La acest pas:

* cererea are structura unui ordin real
* se completează parametrii esențiali
* ordinul este doar propus pentru verificare

---

### 3️⃣ Validarea cererii pe server

```python
result = await account.order_check(request)
```

Serverul verifică:

* corectitudinea parametrilor
* dacă fondurile sunt suficiente
* restricțiile de tranzacționare ale brokerului
* condițiile curente ale pieței
* condițiile de executare, inclusiv politica de executare a volumului și abaterea permisă

Validarea nu modifică starea contului.

---

### 4️⃣ Interpretarea rezultatului verificării

```python
result.mql_trade_check_result.returned_code
```

Codul returnat în exemplu:

* `0` — cererea a trecut verificarea
* altă valoare — cererea a fost respinsă la verificare

Rezultatul mai poate include:

* marja calculată
* marja liberă estimată după tranzacție
* comentariul serverului cu motivul respingerii

---

### 5️⃣ Identificarea volumelor acceptate

Parcurgând lista de volume, codul clientului:

* găsește cel mai mare volum acceptat dintre cele testate
* vede ce volume sunt respinse
* citește motivul respingerii comunicat de server

Rezultatul reflectă condițiile de la momentul verificării. Acestea se pot schimba până la executare.

---

## Rolul metodei de nivel jos

Serverul validează cererea, iar aplicația decide dacă trimite ordinul:

**`order_check()`**:

* validează cererea de tranzacționare pe server
* returnează rezultatul tehnic al verificării
* furnizează datele pe care aplicația își poate baza decizia

**Codul clientului**:

* stabilește parametrii cererii
* testează pe rând volumele
* interpretează rezultatul
* decide dacă trimite ordinul

---

## Rezumat

Fluxul de verificare înaintea tranzacției:

> **verifică cererea → analizează rezultatul → ia o decizie**

Apelează `order_check()` **înainte de `order_send()`**, mai ales dacă volumul se alege dinamic sau dacă tranzacționarea este automatizată.
