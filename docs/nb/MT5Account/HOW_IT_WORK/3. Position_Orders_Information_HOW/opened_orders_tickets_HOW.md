## opened_orders_tickets — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `opened_orders_tickets()` til å følge **endringer i handelskontoens tilstand via identifikatorer (ticket-ID-er)**.

I motsetning til `opened_orders()`, som returnerer detaljert informasjon, er denne metoden laget for **lettvekts overvåking av endringer**:

* nye ordrer eller posisjoner dukker opp
* eksisterende lukkes

Den er særlig nyttig for bakgrunnsovervåking og reaktiv logikk.

---

## Metodesignatur

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* metoden er asynkron og kalles med `await`
* tar ikke imot filtreringsparametere
* returnerer bare identifikatorer (tickets)
* inneholder ikke detaljert informasjon om ordrer eller posisjoner

---

## 🧩 Kodeeksempel — Overvåke endringer via tickets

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

Dette eksempelet implementerer en enkel observasjonsløkke for å følge endringer i handelstilstanden.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Lagre forrige tilstand

```python
previous_tickets = set()
```

* `set` brukes til rask sammenligning
* den lagrer tickets fra forrige iterasjon

---

### 2️⃣ Hente gjeldende ticket-liste

```python
data = await account.opened_orders_tickets()
```

I dette steget:

* utføres ett asynkront kall
* serveren returnerer:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Dette er to uavhengige lister med numeriske identifikatorer.

---

### 3️⃣ Slå sammen ordrer og posisjoner

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Her:

* listene slås sammen
* konverteres til et `set`
* det dannes gjeldende tilstand for kontoens tickets

---

### 4️⃣ Sammenligne tilstander

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Det brukes standard logikk for mengdeoperasjoner:

* `new` — tickets som har dukket opp siden forrige spørring
* `closed` — tickets som har forsvunnet

---

### 5️⃣ Reagere på endringer

```python
for ticket in new:
    print(f"[+] Ny ticket: #{ticket}")
```

Brukerkode:

* avgjør selv hvordan den skal reagere
* kan logge, oppdatere UI eller utløse logikk

API-metoden tolker ikke endringene.

---

### 6️⃣ Oppdatere tilstand

```python
previous_tickets = current_tickets
```

Gjeldende tilstand lagres til neste iterasjon av løkken.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`opened_orders_tickets()`**:

* returnerer bare identifikatorer for ordrer og posisjoner
* inneholder ikke priser, volumer eller gevinst
* følger ikke endringer over tid

**`monitor_tickets()`**:

* implementerer spørringsløkken
* sammenligner tilstander
* avgjør hva som dukket opp og hva som forsvant
* tar beslutninger

---

## Oppsummering

Dette eksempelet viser mønsteret for **lettvekts tilstandsovervåking**:

> **hent identifikatorer → sammenlign tilstander → reager på endringer**

Metoden `opened_orders_tickets()` gir det minste datasettet for å følge endringer, mens all logikk for overvåking og tolkning implementeres i brukerkoden.
