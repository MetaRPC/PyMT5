## opened_orders_tickets — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `opened_orders_tickets()` használatát a **kereskedési számla állapotváltozásainak követésére azonosítók (ticket ID) alapján**.

Ellentétben az `opened_orders()`-szel, amely részletes adatot ad, ez a metódus **könnyű változáskövetésre** készült:

* új rendelések vagy pozíciók megjelenése
* meglévők lezárása

Különösen hasznos háttérfigyeléshez és reaktív logikához.

---

## Metódus szignatúra

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* a metódus aszinkron, `await`-tel hívandó
* nem fogad szűrési paramétereket
* csak azonosítókat (ticketeket) ad vissza
* nem tartalmaz részletes rendelés- vagy pozícióadatot

---

## 🧩 Kódpélda — változások követése ticketekkel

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
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Ez a példa egyszerű megfigyelő ciklust valósít meg a kereskedési állapot változásainak követésére.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Előző állapot tárolása

```python
previous_tickets = set()
```

* `set` a gyors összehasonlításhoz
* az előző iteráció ticketjeit tárolja

---

### 2️⃣ Aktuális ticketlista lekérése

```python
data = await account.opened_orders_tickets()
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szerver visszaadja:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Ez két független numerikus azonosítólista.

---

### 3️⃣ Rendelések és pozíciók egyesítése

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Itt:

* a listák összeadódnak
* `set`-té alakulnak
* kialakul a számla ticketjeinek aktuális halmaza

---

### 4️⃣ Állapotok összevetése

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Szokásos halmazművelet:

* `new` — az utolsó lekérdezés óta megjelent ticketek
* `closed` — eltűnt ticketek

---

### 5️⃣ Reakció a változásokra

```python
for ticket in new:
    print(f"[+] New ticket: #{ticket}")
```

A felhasználói kód:

* maga dönti el, hogyan reagál
* naplózhat, frissíthet UI-t, indíthat logikát

Az API metódus nem értelmezi a változásokat.

---

### 6️⃣ Állapot frissítése

```python
previous_tickets = current_tickets
```

Az aktuális állapot elmentődik a következő ciklusiterációhoz.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`opened_orders_tickets()`**:

* csak rendelés- és pozícióazonosítókat ad vissza
* nem tartalmaz árakat, volumeneket, profitot
* nem követi az időbeli változásokat

**`monitor_tickets()`**:

* megvalósítja a lekérdező ciklust
* összehasonlít állapotokat
* megállapítja, mi jelent meg és mi tűnt el
* döntéseket hoz

---

## Összefoglalás

Ez a példa a **könnyű állapotfigyelés** mintáját mutatja:

> **azonosítók lekérése → állapotok összevetése → reakció a változásokra**

Az `opened_orders_tickets()` minimális adathalmazt ad a változások követéséhez; a monitorozás és értelmezés teljes egészében a felhasználói kód oldalán marad.