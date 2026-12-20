## Cum funcționează opened_orders_tickets

---

## 📌 Prezentare

Exemplul arată cum urmărești schimbările contului după identificatorii ordinelor și ai pozițiilor, folosind metoda asincronă de nivel jos `opened_orders_tickets()`.

Metoda oferă un răspuns mai mic decât `opened_orders()`. Poți detecta astfel:

* apariția unor ordine sau poziții noi;
* închiderea pozițiilor sau ieșirea ordinelor din lista activă.

Este utilă pentru monitorizare în fundal și reacții la schimbări.

---

## Semnătura metodei

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

**Detalii de apelare:**

* Apelează metoda asincronă cu `await`.
* Cererea nu are parametri de filtrare.
* Rezultatul conține doar identificatorii.
* Pentru detalii despre un ordin sau o poziție, folosește `opened_orders()`.

---

## 🧩 Exemplu de cod: monitorizarea schimbărilor după identificatori

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Identificator nou: nr. {ticket}")
                for ticket in closed:
                    print(f"[-] Identificator ieșit din listă: nr. {ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)
```

Exemplul verifică periodic dacă s-a schimbat starea contului.

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Păstrarea stării anterioare

```python
previous_tickets = set()
```

* Tipul `set` permite compararea rapidă.
* Mulțimea păstrează identificatorii de la iterația precedentă.

---

### 2️⃣ Citirea listelor curente

```python
data = await account.opened_orders_tickets()
```

În această etapă:

* funcția face un singur apel asincron;
* serverul returnează cele două liste:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Ele conțin identificatorii numerici ai ordinelor și ai pozițiilor.

---

### 3️⃣ Reunirea identificatorilor

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Funcția:

* reunește listele;
* transformă rezultatul într-un `set`;
* obține mulțimea curentă de identificatori ai contului.

---

### 4️⃣ Compararea stărilor

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Codul folosește diferențe de mulțimi:

* `new` conține identificatorii care au apărut de la ultima verificare.
* `closed` conține identificatorii care au dispărut din listă.

---

### 5️⃣ Reacția la schimbări

```python
for ticket in new:
    print(f"[+] Identificator nou: nr. {ticket}")
```

Codul apelant:

* decide cum reacționează;
* poate scrie în jurnal, actualiza interfața sau declanșa o altă operațiune.

Diferențele sunt calculate local din cele două liste citite succesiv.

---

### 6️⃣ Actualizarea stării

```python
previous_tickets = current_tickets
```

Funcția salvează starea curentă pentru următoarea iterație.

---

## Rolul metodei de nivel jos

Metoda și funcția din exemplu au roluri distincte:

**`opened_orders_tickets()`**:

* returnează doar identificatorii ordinelor și ai pozițiilor;
* furnizează liste compacte pentru starea curentă;
* citește starea din momentul apelului.

**`monitor_tickets()`**:

* repetă apelul la intervale regulate;
* compară stările;
* identifică elementele nou apărute și pe cele dispărute;
* afișează schimbările.

---

## Pe scurt

Exemplul arată cum monitorizezi contul folosind doar listele de identificatori:

> Citește identificatorii, compară stările și reacționează la schimbări.

`opened_orders_tickets()` furnizează identificatorii, iar codul apelant gestionează monitorizarea și interpretarea.
