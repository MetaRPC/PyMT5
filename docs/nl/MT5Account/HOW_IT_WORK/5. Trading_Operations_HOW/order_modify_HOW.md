## order_modify — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de low-level methode `order_modify()` gebruikt om **de parameters van een reeds bestaande order te wijzigen**, specifiek — **het wijzigen van de instapkoers van een openstaande order**.

Belangrijk om te begrijpen:

* de order **bestaat al**
* ze heeft een `ticket`
* de methode **maakt geen nieuwe order aan**
* de methode **opent geen positie**

Ze wordt gebruikt wanneer je een eerder geplaatste order moet aanpassen aan de huidige marktsituatie.

---

## Methodesignatuur

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Belangrijkste punten:

* de methode is asynchroon
* voert een echte trading-actie uit
* werkt met een bestaande order op basis van `ticket`
* wijzigt **alleen de expliciet opgegeven parameters**

---

## 🧩 Codevoorbeeld — De prijs van een openstaande order wijzigen

```python
# Huidige koers van het instrument ophalen
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Nieuwe prijs berekenen (15 pips onder de markt)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Verzoek tot orderwijziging vormen
request = OrderModifyRequest(
    ticket=789012,      # ticket van bestaande openstaande order
    stop_loss=0,        # SL wordt niet gewijzigd
    take_profit=0,      # TP wordt niet gewijzigd
    price=new_price     # nieuwe instapkoers
)

result = await account.order_modify(request)
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De huidige marktkoers ophalen

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Bij deze stap:

* wordt de laatste tick voor het symbool opgevraagd
* wordt de huidige Bid-koers gebruikt
* geeft de API alleen marktgegevens terug, zonder trading-logica

De koers wordt gebruikt als basis voor het berekenen van de nieuwe orderprijs.

---

### 2️⃣ De nieuwe prijs voor de openstaande order berekenen

```python
new_price = current_bid - (15 * pip_size)
```

Dit is trading-logica van de gebruiker:

* de order wordt onder de huidige koers verschoven
* een typisch scenario voor BUY LIMIT
* de omvang van de verschuiving (15 pips) wordt door de strategie bepaald

De API neemt niet deel aan deze stap.

---

### 3️⃣ De OrderModifyRequest vormen

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Belangrijkste punten:

* `ticket` — identifier van de order die wordt gewijzigd
* **alleen de parameter `price` wordt gewijzigd**
* de parameters SL en TP worden expliciet als ongewijzigd aangegeven

De methode `order_modify()` doet geen aannames en wijzigt geen parameters die niet zijn doorgegeven.

---

### 4️⃣ Het wijzigingscommando verzenden

```python
result = await account.order_modify(request)
```

In dit stadium:

* wordt er een trading-commando naar de server verzonden
* controleert de server de geldigheid van de nieuwe prijs
* worden de beperkingen van de broker en de trading-regels meegenomen

De order wordt ofwel gewijzigd, ofwel de operatie wordt afgewezen.

---

### 5️⃣ Resultaat van de operatie

Het antwoord bevat:

* de uitvoeringscode van de operatie
* een beschrijving van het resultaat
* bijgewerkte orderinformatie

Het resultaat **moet worden gecontroleerd** door de gebruikerscode.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_modify()`**:

* accepteert het verzoek tot orderwijziging
* probeert de wijzigingen op de server toe te passen
* geeft het technische resultaat terug
* berekent geen trading-logica

**Gebruikerscode**:

* beslist wanneer en waarom de order wordt gewijzigd
* berekent de nieuwe prijs
* selecteert de te wijzigen parameters
* analyseert het resultaat van de operatie

---

## Samenvatting

De methode `order_modify()` wordt gebruikt voor het **nauwkeurig wijzigen van de parameters van een bestaande order**.

Correct gebruikspatroon:

> **marktgegevens ophalen → nieuwe parameters berekenen → wijziging verzenden → resultaat controleren**

Het is een belangrijk instrument voor het dynamisch beheren van openstaande orders in geautomatiseerde trading-strategieën.
