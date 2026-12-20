## opened_orders_tickets — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `opened_orders_tickets()` gebruikt om **wijzigingen in de status van het trading-account op basis van identifiers (ticket-ID's)** te volgen.

In tegenstelling tot `opened_orders()`, die gedetailleerde informatie teruggeeft, is deze methode ontworpen voor **lichtgewicht monitoring van wijzigingen**:

* het verschijnen van nieuwe orders of posities
* het sluiten van bestaande

Ze is vooral nuttig voor achtergrondmonitoring en reactieve logica.

---

## Methodesignatuur

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* de methode is asynchroon en wordt met `await` aangeroepen
* accepteert geen filterparameters
* geeft alleen identifiers (tickets) terug
* bevat geen gedetailleerde informatie over orders of posities

---

## 🧩 Codevoorbeeld — Wijzigingen volgen op basis van tickets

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
                    print(f"[+] Nieuw ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Gesloten ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Dit voorbeeld implementeert een eenvoudige observatielus voor het volgen van wijzigingen in de trading-status.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De vorige status bewaren

```python
previous_tickets = set()
```

* `set` wordt gebruikt voor een snelle vergelijking
* er worden tickets van de vorige iteratie in bewaard

---

### 2️⃣ De huidige ticketlijst ophalen

```python
data = await account.opened_orders_tickets()
```

Bij deze stap:

* wordt één asynchrone aanroep uitgevoerd
* geeft de server terug:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Dit zijn twee onafhankelijke lijsten van numerieke identifiers.

---

### 3️⃣ Orders en posities samenvoegen

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Hier:

* worden de lijsten samengevoegd
* omgezet naar een `set`
* wordt de huidige status van de account-tickets gevormd

---

### 4️⃣ Statussen vergelijken

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Er wordt standaard set-bewerkingslogica gebruikt:

* `new` — tickets die sinds de laatste polling zijn verschenen
* `closed` — tickets die zijn verdwenen

---

### 5️⃣ Reageren op wijzigingen

```python
for ticket in new:
    print(f"[+] Nieuw ticket: #{ticket}")
```

De gebruikerscode:

* beslist zelf hoe te reageren
* kan loggen, de UI bijwerken, logica triggeren

De API-methode interpreteert de wijzigingen niet.

---

### 6️⃣ De status bijwerken

```python
previous_tickets = current_tickets
```

De huidige status wordt bewaard voor de volgende iteratie van de lus.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`opened_orders_tickets()`**:

* geeft alleen de identifiers van orders en posities terug
* bevat geen koersen, volumes of winst
* volgt de wijzigingen in de tijd niet

**`monitor_tickets()`**:

* implementeert de polling-lus
* vergelijkt de statussen
* bepaalt wat er is verschenen en wat er is verdwenen
* neemt beslissingen

---

## Samenvatting

Dit voorbeeld demonstreert het patroon van **lichtgewicht statusmonitoring**:

> **identifiers ophalen → statussen vergelijken → op wijzigingen reageren**

De methode `opened_orders_tickets()` levert de minimale set gegevens om wijzigingen te volgen, terwijl alle monitoring- en interpretatielogica aan de kant van de gebruikerscode wordt geïmplementeerd.
