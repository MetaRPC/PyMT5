## opened_orders — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `opened_orders()` til at få **et aktuelt øjebliksbillede af handelskontoens tilstand**:

* liste over afventende ordrer
* liste over åbne positioner

Metoden bruges til kontoovervågning, visning af handelstilstanden og til at træffe efterfølgende beslutninger.

---

## Metodesignatur

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige pointer:

* Metoden er asynkron og kaldes med `await`
* `sort_mode` påvirker **kun rækkefølgen af afventende ordrer**
* positioner returneres uden sortering
* Metoden returnerer ét samlet tilstandsobjekt

---

## 🧩 Kodeeksempel — Hent åbne ordrer og positioner

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Afventende ordrer: {len(data.opened_orders)}")
print(f"Åbne positioner: {len(data.position_infos)}")

# Vis positioner
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Vis ordrer
for order in data.opened_orders:
    print(
        f"Ordre #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Dette eksempel demonstrerer arbejde med resultatet uden yderligere filtrering eller transformationer.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Kald af opened_orders-metoden

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

I dette trin:

* udføres én asynkron anmodning
* serveren danner kontoens aktuelle handelstilstand
* data returneres som ét objekt

Dette objekt repræsenterer **et øjebliksbillede af tilstanden på et bestemt tidspunkt**.

---

### 2️⃣ Resultatstruktur

Svaret indeholder to uafhængige lister:

```python
data.opened_orders     # afventende ordrer
data.position_infos    # åbne positioner
```

Dette er grundlæggende forskellige entiteter:

* positioner — allerede åbnede handler
* ordrer — instruktioner, der venter på udførelse

De returneres sammen, fordi de afspejler den samme kontotilstand.

---

### 3️⃣ Optælling af ordrer og positioner

```python
len(data.opened_orders)
len(data.position_infos)
```

Her:

* er listerne allerede dannet af serveren
* klienten tæller blot elementer

Metoden filtrerer eller skjuler ikke data.

---

### 4️⃣ Iteration gennem åbne positioner

```python
for pos in data.position_infos:
```

Hvert element i positionslisten indeholder et sæt felter, såsom:

* `ticket` — positionsidentifikator
* `symbol` — handelsinstrument
* `volume` — positionsvolumen
* `price_open` — åbningskurs
* `profit` — aktuel profit eller tab

Brugerkode:

* vælger de nødvendige felter
* formaterer output
* beslutter, hvad der skal anses for vigtigt

---

### 5️⃣ Iteration gennem afventende ordrer

```python
for order in data.opened_orders:
```

Afventende ordrer:

* har ikke aktuel profit
* bruger `volume_initial` i stedet for `volume`
* eksisterer adskilt fra positioner

Dette understreger, hvorfor metoden returnerer to forskellige lister.

---

### 6️⃣ sort_mode-parameterens rolle

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Vigtigt:

* sortering gælder **kun for afventende ordrer**
* positioner sorteres ikke
* sorteringen udføres på serversiden

Klienten modtager en allerede ordnet liste over ordrer.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`opened_orders()`**:

* returnerer den aktuelle tilstand af ordrer og positioner
* samler data på serversiden
* filtrerer eller analyserer dem ikke
* træffer ingen handelsbeslutninger

**Brugerkode**:

* beslutter, hvilke felter der skal bruges
* hvordan data vises
* hvilke handlinger der udføres herefter

---

## Opsummering

Dette eksempel illustrerer det grundlæggende mønster for arbejde med samlende lav-niveau metoder:

> **hent øjebliksbillede af tilstand → fortolk data → træf beslutning**

Metoden `opened_orders()` leverer den aktuelle handelstilstand, mens al analyselogik og efterfølgende handlinger forbliver på brugerkodens side.
