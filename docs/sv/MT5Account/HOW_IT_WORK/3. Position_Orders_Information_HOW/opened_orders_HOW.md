## opened_orders — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `opened_orders()` för att hämta **en aktuell ögonblicksbild av trading-kontots tillstånd**:

* lista med väntande order
* lista med öppna positioner

Metoden används för kontoövervakning, för att visa trading-tillståndet och för att fatta efterföljande beslut.

---

## Metodsignatur

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `sort_mode` påverkar **endast ordningen på väntande order**
* positioner returneras utan sortering
* Metoden returnerar ett aggregerat tillståndsobjekt

---

## 🧩 Kodexempel — Hämta öppna order och positioner

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Väntande order: {len(data.opened_orders)}")
print(f"Öppna positioner: {len(data.position_infos)}")

# Visa positioner
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Visa order
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Detta exempel visar hur du arbetar med resultatet utan ytterligare filtrering eller transformationer.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Anropa metoden opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

I detta steg:

* utförs en asynkron begäran
* servern bygger kontots aktuella trading-tillstånd
* data returneras som ett objekt

Detta objekt representerar **en ögonblicksbild av tillståndet vid en specifik tidpunkt**.

---

### 2️⃣ Resultatets struktur

Svaret innehåller två oberoende listor:

```python
data.opened_orders     # väntande order
data.position_infos    # öppna positioner
```

Detta är fundamentalt olika entiteter:

* positioner — redan öppnade affärer
* order — instruktioner som väntar på exekvering

De returneras tillsammans eftersom de återspeglar samma kontotillstånd.

---

### 3️⃣ Räkna order och positioner

```python
len(data.opened_orders)
len(data.position_infos)
```

Här:

* listorna är redan byggda av servern
* klienten räknar helt enkelt elementen

Metoden filtrerar eller döljer inte data.

---

### 4️⃣ Iterera genom öppna positioner

```python
for pos in data.position_infos:
```

Varje element i positionslistan innehåller en uppsättning fält, såsom:

* `ticket` — positionens identifierare
* `symbol` — trading-instrument
* `volume` — positionens volym
* `price_open` — öppningspris
* `profit` — aktuell vinst eller förlust

Användarkoden:

* väljer de fält som behövs
* formaterar utskriften
* bestämmer vad som ska anses viktigt

---

### 5️⃣ Iterera genom väntande order

```python
for order in data.opened_orders:
```

Väntande order:

* har ingen aktuell vinst
* använder `volume_initial` istället för `volume`
* existerar separat från positioner

Detta understryker varför metoden returnerar två olika listor.

---

### 6️⃣ Rollen för parametern sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Viktigt:

* sorteringen gäller **endast väntande order**
* positioner sorteras inte
* sorteringen utförs på serversidan

Klienten tar emot en redan ordnad lista med order.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`opened_orders()`**:

* returnerar det aktuella tillståndet för order och positioner
* aggregerar data på serversidan
* filtrerar eller analyserar dem inte
* fattar inga trading-beslut

**Användarkod**:

* bestämmer vilka fält som ska användas
* hur data ska visas
* vilka åtgärder som ska utföras därefter

---

## Sammanfattning

Detta exempel illustrerar det grundläggande mönstret för att arbeta med aggregerande lågnivåmetoder:

> **hämta ögonblicksbild av tillståndet → tolka data → fatta beslut**

Metoden `opened_orders()` tillhandahåller det aktuella trading-tillståndet, medan all analyslogik och efterföljande åtgärder ligger kvar på användarkodens sida.
