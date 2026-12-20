## symbol_info_margin_rate — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert hoe je de **margevereisten voor een trading-symbool** kunt ophalen, afhankelijk van de trade-richting, met de asynchrone low-level methode `symbol_info_margin_rate()`.

In tegenstelling tot symboolparameters die niet van de richting afhangen (digits, spread, swap enz.), kunnen margevereisten **verschillen voor BUY en SELL**.

De methode wordt gebruikt wanneer je wilt begrijpen:

* Hoeveel marge er nodig is om een positie te openen
* Of de condities hetzelfde zijn voor kopen en verkopen
* Hoe het accounttype of het instrument de margeberekeningen beïnvloedt

---

## Methodesignatuur

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en moet met `await` worden aangeroepen
* `symbol` — naam van het trading-symbool (bijv. `"XAUUSD"`)
* `order_type` geeft de trade-richting aan (`BUY`, `SELL` enz.)
* `deadline` en `cancellation_event` bepalen de uitvoeringstijd
* De methode geeft een object terug met margecoëfficiënten

---

## 🧩 Codevoorbeeld — De marge voor BUY en SELL vergelijken

```python
# BUY-margetarieven ophalen
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# SELL-margetarieven ophalen
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Margetarieven voor XAUUSD:")
print(f"  BUY  - Initieel: {buy_rates.initial_margin_rate}, Onderhoud: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initieel: {sell_rates.initial_margin_rate}, Onderhoud: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Dezelfde margetarieven voor beide richtingen (hedge-account)")
else:
    print("  Verschillende margetarieven (controleer het accounttype)")
```

In dit voorbeeld wordt de methode twee keer aangeroepen voor hetzelfde symbool, maar met verschillende trade-richtingen.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ Margeparameters opvragen voor BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Bij deze stap:

* Wordt één asynchrone aanroep uitgevoerd
* Worden de symboolnaam en het BUY-ordertype aan de terminal doorgegeven
* Wordt een object met margeparameters voor kopen teruggegeven

Het teruggegeven object bevat coëfficiënten die de terminal gebruikt bij het berekenen van de marge voor een BUY-positie.

---

### 2️⃣ Margeparameters opvragen voor SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

De methode wordt opnieuw aangeroepen:

* Hetzelfde symbool
* Dezelfde methode
* Een andere trade-richting

Het resultaat is een tweede object met margeparameters — nu voor een SELL-positie.

Elke aanroep:

* Is onafhankelijk
* Wordt met een afzonderlijk verzoek uitgevoerd
* Geeft alleen gegevens terug voor de opgegeven richting

---

### 3️⃣ Werken met de opgehaalde gegevens

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Beide objecten (`buy_rates` en `sell_rates`) bevatten dezelfde velden:

* `initial_margin_rate` — coëfficiënt van de initiële marge
* `maintenance_margin_rate` — coëfficiënt van de onderhoudsmarge

Dit zijn numerieke waarden die kunnen worden:

* Vergeleken
* Gelogd
* Gebruikt in je eigen berekeningen

---

### 4️⃣ Margevereisten vergelijken

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

De applicatielogica begint.

In het voorbeeld wordt de **initiële marge** voor BUY en SELL vergeleken:

* Als de waarden gelijk zijn — zijn de margecondities symmetrisch
* Als ze verschillen — hangen de vereisten af van de trade-richting

Deze vergelijking maakt geen deel uit van de API — het is een beslissing van de gebruikerscode.

---

### 5️⃣ De resultaten interpreteren

```python
print("Dezelfde margetarieven voor beide richtingen (hedge-account)")
```

Wanneer de waarden overeenkomen, kun je meestal concluderen dat:

* Het account in hedge-modus werkt
* De margevereisten hetzelfde zijn voor BUY en SELL

---

```python
print("Verschillende margetarieven (controleer het accounttype)")
```

Als de waarden verschillen:

* Hangt de marge af van de positierichting
* Dit kan verband houden met het accounttype of het instrument

De code maakt geen aannames, maar registreert alleen het feit dat er een verschil is.

---

## Samenvatting

In dit voorbeeld wordt `symbol_info_margin_rate()` gebruikt om margevereisten voor één symbool bij verschillende trade-richtingen op te halen en te vergelijken.

De methode geeft margecoëfficiënten terug voor het opgegeven symbool en ordertype, en alle analyse- en interpretatielogica blijft aan de kant van de aanroepende code.
