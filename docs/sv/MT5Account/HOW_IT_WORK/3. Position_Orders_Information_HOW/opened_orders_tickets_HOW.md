## opened_orders_tickets — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `opened_orders_tickets()` för att följa **förändringar i trading-kontots tillstånd via identifierare (ticket-ID:n)**.

Till skillnad från `opened_orders()`, som returnerar detaljerad information, är denna metod utformad för **lättviktig övervakning av förändringar**:

* nya order eller positioner som dyker upp
* befintliga som stängs

Den är särskilt användbar för bakgrundsövervakning och reaktiv logik.

---

## Metodsignatur

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* metoden är asynkron och anropas med `await`
* tar inte emot några filtreringsparametrar
* returnerar endast identifierare (tickets)
* innehåller ingen detaljerad information om order eller positioner

---

## 🧩 Kodexempel — Övervaka förändringar via tickets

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
                    print(f"[+] Ny ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Stängd ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Detta exempel implementerar en enkel observationsloop för att följa förändringar i trading-tillståndet.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Spara det föregående tillståndet

```python
previous_tickets = set()
```

* `set` används för snabb jämförelse
* det lagrar tickets från den föregående iterationen

---

### 2️⃣ Hämta den aktuella ticket-listan

```python
data = await account.opened_orders_tickets()
```

I detta steg:

* utförs ett asynkront anrop
* servern returnerar:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Detta är två oberoende listor med numeriska identifierare.

---

### 3️⃣ Slå samman order och positioner

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Här:

* slås listorna samman
* konverteras till ett `set`
* byggs det aktuella tillståndet för kontots tickets

---

### 4️⃣ Jämföra tillstånd

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Standardlogik för mängdoperationer används:

* `new` — tickets som dykt upp sedan den senaste pollningen
* `closed` — tickets som har försvunnit

---

### 5️⃣ Reagera på förändringar

```python
for ticket in new:
    print(f"[+] Ny ticket: #{ticket}")
```

Användarkoden:

* bestämmer själv hur den ska reagera
* kan logga, uppdatera UI, trigga logik

API-metoden tolkar inte förändringarna.

---

### 6️⃣ Uppdatera tillståndet

```python
previous_tickets = current_tickets
```

Det aktuella tillståndet sparas inför nästa iteration av loopen.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`opened_orders_tickets()`**:

* returnerar endast identifierare för order och positioner
* innehåller inga priser, volymer eller vinst
* följer inte förändringar över tid

**`monitor_tickets()`**:

* implementerar pollningsloopen
* jämför tillstånd
* avgör vad som dök upp och vad som försvann
* fattar beslut

---

## Sammanfattning

Detta exempel visar mönstret för **lättviktig övervakning av tillstånd**:

> **hämta identifierare → jämför tillstånd → reagera på förändringar**

Metoden `opened_orders_tickets()` tillhandahåller den minsta uppsättningen data för att följa förändringar, medan all logik för övervakning och tolkning implementeras på användarkodens sida.
