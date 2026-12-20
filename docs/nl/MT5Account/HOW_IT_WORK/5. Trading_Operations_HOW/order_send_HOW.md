## order_send — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_send()` gebruikt voor **het daadwerkelijk verzenden van een trading-order** naar de server, met afhandeling van het resultaat en retry-logica.

De methode `order_send()` is het sleutelpunt van de hele trading-keten:

* daarvóór worden de berekeningen en controles uitgevoerd
* daarna kan de accountstatus veranderen

Dit is waar de trading-beslissing in een actie verandert.

---

## Methodesignatuur

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Belangrijkste punten:

* de methode is asynchroon
* voert een echte trading-operatie uit
* verzendt de order naar de server
* geeft het resultaat van de uitvoering terug

---

## 🧩 Codevoorbeeld — Order met retry-logica

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order met nieuwe pogingen",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[POGING {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Order uitgevoerd bij poging {attempt}")
        print(f"Deal: #{result.deal}, Prijs: {result.price}")
        break
    else:
        print(f"[FAILED] Code: {result.returned_code}")
        print(f"Reden: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Het trading-verzoek vormen

```python
request = OrderSendRequest(...)
```

In dit stadium:

* wordt een complete trading-order gevormd
* worden alle vereiste parameters opgegeven
* beschrijft het verzoek de toekomstige trade volledig

Dit is hetzelfde object dat bij het daadwerkelijke traden wordt gebruikt.

---

### 2️⃣ De order naar de server verzenden

```python
result = await account.order_send(request)
```

Bij elke aanroep:

* wordt het verzoek naar de trading-server verzonden
* probeert de server de order uit te voeren
* wordt het resultaat van de uitvoering teruggegeven

Belangrijk: de afwezigheid van een exception **betekent geen succes**.

---

### 3️⃣ Het resultaat van de uitvoering controleren

```python
result.returned_code
```

De returncode bepaalt de uitkomst van de operatie:

* `10009` — de order is succesvol uitgevoerd
* elke andere waarde — afwijzing

Daarnaast geeft de server terug:

* het dealnummer (`deal`)
* de uitvoeringskoers (`price`)
* een tekstbeschrijving van de reden van de afwijzing

---

### 4️⃣ Retry-logica

```python
for attempt in range(...)
```

De retry-logica wordt **volledig in de gebruikerscode** geïmplementeerd:

* de API probeert het niet automatisch opnieuw
* de gebruiker beslist hoe vaak het wordt geprobeerd
* er wordt een pauze aangehouden tussen de pogingen

Dit maakt aanpassing aan veranderende marktomstandigheden mogelijk.

---

### 5️⃣ Afronding van de lus

De lus stopt:

* bij een succesvolle uitvoering van de order
* of nadat alle pogingen zijn uitgeput

In beide gevallen weet de gebruikerscode precies de uitkomst van de operatie.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_send()`**:

* verzendt de trading-order
* probeert deze op de server uit te voeren
* geeft het technische resultaat terug
* garandeert geen succes
* probeert de pogingen niet opnieuw

**Gebruikerscode**:

* vormt de trading-beslissing
* definieert de retry-strategie
* analyseert het resultaat
* beheert het risico van herhaalde verzendingen

---

## Samenvatting

De methode `order_send()` is de laatste stap van de trading-keten:

> **berekening → validatie → verzenden → resultaat**

Correct gebruik houdt altijd in:

* het controleren van `returned_code`
* het afhandelen van afwijzingen
* het bewust beheren van de herhaalde pogingen

Deze aanpak maakt trading-systemen robuust en voorspelbaar onder echte marktomstandigheden.
