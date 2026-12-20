## order_send — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de nivel jos `order_send()` pentru a **trimite un ordin de tranzacționare** și ilustrează verificarea rezultatului și repetarea apelului.

`order_send()` intervine în etapa de executare:

* calculele și verificările se fac înainte de apel
* starea contului se poate modifica după apel

Prin acest apel, aplicația trimite decizia de tranzacționare serverului.

---

## Semnătura metodei

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Caracteristici:

* metoda este asincronă
* inițiază o operațiune de tranzacționare
* trimite ordinul serverului
* returnează rezultatul executării

---

## 🧩 Exemplu de cod — Trimiterea unui ordin cu mai multe încercări

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Ordin cu reîncercare",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ÎNCERCAREA {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCES] Ordin executat la încercarea {attempt}")
        print(f"Tranzacția nr. {result.deal}, preț: {result.price}")
        break
    else:
        print(f"[EXECUTARE NECONFIRMATĂ] Cod: {result.returned_code}")
        print(f"Descriere: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Construirea cererii de tranzacționare

```python
request = OrderSendRequest(...)
```

La acest pas:

* se construiește cererea de plasare a ordinului
* se completează parametrii necesari
* cererea descrie tranzacția dorită

Același obiect este transmis serverului când se plasează ordinul.

---

### 2️⃣ Trimiterea ordinului către server

```python
result = await account.order_send(request)
```

La fiecare apel:

* cererea ajunge la serverul de tranzacționare
* serverul încearcă să execute ordinul
* aplicația primește rezultatul executării

Verifică rezultatul chiar dacă apelul se încheie fără excepție.

---

### 3️⃣ Verificarea rezultatului executării

```python
result.returned_code
```

În exemplu, codul returnat se interpretează astfel:

* `10009` — ordinul a fost executat
* altă valoare — consultă descrierea și verifică starea ordinului

Răspunsul mai poate include:

* identificatorul tranzacției (`deal`)
* prețul de executare (`price`)
* descrierea codului returnat

---

### 4️⃣ Reîncercarea

```python
for attempt in range(...)
```

În exemplu, repetarea apelului este controlată **de codul clientului**:

* metoda trimite o singură cerere la fiecare apel
* aplicația limitează numărul de încercări
* între încercări se așteaptă o secundă

Într-o aplicație reală, repetă trimiterea numai pentru rezultate care confirmă că ordinul nu a fost executat sau acceptat pentru executare și pentru care o nouă încercare este potrivită.

---

### 5️⃣ Ieșirea din buclă

Bucla se oprește:

* când primește codul `10009`
* sau când se epuizează numărul de încercări

Dacă răspunsul nu confirmă starea finală, verifică ordinele și tranzacțiile înainte de a trimite din nou cererea.

---

## Rolul metodei de nivel jos

Aplicația stabilește regulile de trimitere și interpretează răspunsul:

**`order_send()`**:

* transmite ordinul de tranzacționare
* solicită executarea pe server
* returnează rezultatul tehnic
* comunică starea raportată de server
* efectuează un singur apel la fiecare invocare

**Codul clientului**:

* ia decizia de tranzacționare
* stabilește când poate repeta trimiterea
* analizează rezultatul
* gestionează riscul de a trimite același ordin de mai multe ori

---

## Rezumat

`order_send()` transmite ordinul după etapa de pregătire:

> **calcul → validare → trimitere → verificarea rezultatului**

După trimitere:

* verifică `returned_code`
* tratează respingerile și rezultatele neconcludente
* repetă apelul doar după ce ai confirmat starea ordinului

Aceeași cerere retrimisă poate genera încă un ordin. Verificarea stării înainte de reîncercare reduce riscul de dublare.
