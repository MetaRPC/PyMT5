## opened_orders — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `opened_orders()` gebruikt om **een actuele momentopname van de status van het trading-account** te verkrijgen:

* lijst met openstaande orders
* lijst met open posities

De methode wordt gebruikt voor accountmonitoring, het weergeven van de trading-status en het nemen van vervolgbeslissingen.

---

## Methodesignatuur

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `sort_mode` beïnvloedt **alleen de volgorde van de openstaande orders**
* posities worden zonder sortering teruggegeven
* De methode geeft één geaggregeerd statusobject terug

---

## 🧩 Codevoorbeeld — Openstaande orders en posities ophalen

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Openstaande orders: {len(data.opened_orders)}")
print(f"Open posities: {len(data.position_infos)}")

# Posities tonen
for pos in data.position_infos:
    print(
        f"Positie #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Orders tonen
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Dit voorbeeld demonstreert het werken met het resultaat zonder aanvullende filtering of transformaties.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De methode opened_orders aanroepen

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Bij deze stap:

* wordt één asynchroon verzoek uitgevoerd
* vormt de server de huidige trading-status van het account
* worden de gegevens als één object teruggegeven

Dit object vertegenwoordigt **een momentopname van de status op een specifiek moment in de tijd**.

---

### 2️⃣ Structuur van het resultaat

Het antwoord bevat twee onafhankelijke lijsten:

```python
data.opened_orders     # openstaande orders
data.position_infos    # open posities
```

Dit zijn fundamenteel verschillende entiteiten:

* posities — reeds geopende trades
* orders — instructies die op uitvoering wachten

Ze worden samen teruggegeven omdat ze dezelfde accountstatus weergeven.

---

### 3️⃣ Orders en posities tellen

```python
len(data.opened_orders)
len(data.position_infos)
```

Hier:

* zijn de lijsten al door de server gevormd
* telt de client simpelweg de elementen

De methode filtert of verbergt de gegevens niet.

---

### 4️⃣ Door de open posities itereren

```python
for pos in data.position_infos:
```

Elk element in de positielijst bevat een set velden, zoals:

* `ticket` — identifier van de positie
* `symbol` — trading-instrument
* `volume` — volume van de positie
* `price_open` — openingskoers
* `profit` — huidige winst of verlies

De gebruikerscode:

* selecteert de benodigde velden
* maakt de uitvoer op
* beslist wat als belangrijk wordt beschouwd

---

### 5️⃣ Door de openstaande orders itereren

```python
for order in data.opened_orders:
```

Openstaande orders:

* hebben geen huidige winst
* gebruiken `volume_initial` in plaats van `volume`
* bestaan los van posities

Dit benadrukt waarom de methode twee verschillende lijsten teruggeeft.

---

### 6️⃣ De rol van de parameter sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Belangrijk:

* de sortering geldt **alleen voor openstaande orders**
* posities worden niet gesorteerd
* de sortering wordt aan de serverkant uitgevoerd

De client ontvangt een reeds geordende lijst met orders.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`opened_orders()`**:

* geeft de huidige status van orders en posities terug
* aggregeert de gegevens aan de serverkant
* filtert of analyseert ze niet
* neemt geen trading-beslissingen

**Gebruikerscode**:

* beslist welke velden worden gebruikt
* hoe de gegevens worden weergegeven
* welke acties daarna worden uitgevoerd

---

## Samenvatting

Dit voorbeeld illustreert het basispatroon van het werken met aggregerende low-level methoden:

> **statusmomentopname ophalen → gegevens parsen → beslissing nemen**

De methode `opened_orders()` levert de huidige trading-status, terwijl alle analyselogica en vervolgacties aan de kant van de gebruikerscode blijven.
