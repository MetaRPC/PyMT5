## opened_orders_tickets — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `opened_orders_tickets()` til at spore **ændringer i handelskontoens tilstand ud fra identifikatorer (ticket-ID'er)**.

I modsætning til `opened_orders()`, som returnerer detaljerede oplysninger, er denne metode designet til **letvægts-overvågning af ændringer**:

* nye ordrer eller positioner dukker op
* eksisterende lukkes

Den er især nyttig til baggrundsovervågning og reaktiv logik.

---

## Metodesignatur

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige pointer:

* metoden er asynkron og kaldes med `await`
* accepterer ingen filtreringsparametre
* returnerer kun identifikatorer (tickets)
* indeholder ingen detaljerede oplysninger om ordrer eller positioner

---

## 🧩 Kodeeksempel — Overvågning af ændringer via tickets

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
                    print(f"[-] Lukket ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Dette eksempel implementerer en simpel observationsløkke til at spore ændringer i handelstilstanden.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Lagring af tidligere tilstand

```python
previous_tickets = set()
```

* `set` bruges til hurtig sammenligning
* den gemmer tickets fra den forrige iteration

---

### 2️⃣ Hent den aktuelle ticket-liste

```python
data = await account.opened_orders_tickets()
```

I dette trin:

* udføres ét asynkront kald
* serveren returnerer:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Dette er to uafhængige lister af numeriske identifikatorer.

---

### 3️⃣ Sammenlægning af ordrer og positioner

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Her:

* lægges listerne sammen
* konverteres til et `set`
* dannes den aktuelle tilstand af kontoens tickets

---

### 4️⃣ Sammenligning af tilstande

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Standard mængdeoperationslogik anvendes:

* `new` — tickets, der er dukket op siden sidste poll
* `closed` — tickets, der er forsvundet

---

### 5️⃣ Reaktion på ændringer

```python
for ticket in new:
    print(f"[+] Ny ticket: #{ticket}")
```

Brugerkode:

* beslutter selv, hvordan der skal reageres
* kan logge, opdatere UI, udløse logik

API-metoden fortolker ikke ændringerne.

---

### 6️⃣ Opdatering af tilstand

```python
previous_tickets = current_tickets
```

Den aktuelle tilstand gemmes til næste løkkeiteration.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`opened_orders_tickets()`**:

* returnerer kun ordre- og positionsidentifikatorer
* indeholder ingen kurser, volumener eller profit
* sporer ikke ændringer over tid

**`monitor_tickets()`**:

* implementerer polling-løkken
* sammenligner tilstande
* bestemmer, hvad der er dukket op, og hvad der er forsvundet
* træffer beslutninger

---

## Opsummering

Dette eksempel demonstrerer mønsteret for **letvægts-overvågning af tilstand**:

> **hent identifikatorer → sammenlign tilstande → reager på ændringer**

Metoden `opened_orders_tickets()` leverer det minimale sæt data til at spore ændringer, mens al overvågnings- og fortolkningslogik implementeres på brugerkodens side.
