## opened_orders — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `opened_orders()` til å hente **et gjeldende øyeblikksbilde av handelskontoens tilstand**:

* liste med ventende ordrer
* liste med åpne posisjoner

Metoden brukes til kontoovervåking, visning av handelstilstand og påfølgende beslutninger.

---

## Metodesignatur

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og kalles med `await`
* `sort_mode` påvirker **bare rekkefølgen på ventende ordrer**
* posisjoner returneres uten sortering
* Metoden returnerer ett samlet tilstandsobjekt

---

## 🧩 Kodeeksempel — Hente åpne ordrer og posisjoner

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ventende ordrer: {len(data.opened_orders)}")
print(f"Åpne posisjoner: {len(data.position_infos)}")

# Vis posisjoner
for pos in data.position_infos:
    print(
        f"Posisjon #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lot @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Vis ordrer
for order in data.opened_orders:
    print(
        f"Ordre #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lot @ {order.price_open}"
    )
```

Dette eksempelet viser arbeid med resultatet uten ekstra filtrering eller transformasjoner.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Kalle metoden opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

I dette steget:

* utføres én asynkron forespørsel
* serveren danner kontoens gjeldende handelstilstand
* dataene returneres som ett objekt

Dette objektet representerer **et øyeblikksbilde av tilstanden på et bestemt tidspunkt**.

---

### 2️⃣ Resultatstruktur

Svaret inneholder to uavhengige lister:

```python
data.opened_orders     # ventende ordrer
data.position_infos    # åpne posisjoner
```

Dette er grunnleggende ulike enheter:

* posisjoner — allerede åpnede handler
* ordrer — instruksjoner som venter på utførelse

De returneres sammen fordi de gjenspeiler samme kontotilstand.

---

### 3️⃣ Telle ordrer og posisjoner

```python
len(data.opened_orders)
len(data.position_infos)
```

Her:

* listene er allerede dannet av serveren
* klienten teller bare elementene

Metoden filtrerer eller skjuler ikke data.

---

### 4️⃣ Gå gjennom åpne posisjoner

```python
for pos in data.position_infos:
```

Hvert element i posisjonslisten inneholder et sett med felt, for eksempel:

* `ticket` — posisjonsidentifikator
* `symbol` — handelsinstrument
* `volume` — posisjonsvolum
* `price_open` — åpningspris
* `profit` — gjeldende gevinst eller tap

Brukerkode:

* velger nødvendige felt
* formaterer utskriften
* avgjør hva som regnes som viktig

---

### 5️⃣ Gå gjennom ventende ordrer

```python
for order in data.opened_orders:
```

Ventende ordrer:

* har ikke gjeldende gevinst
* bruker `volume_initial` i stedet for `volume`
* finnes separat fra posisjoner

Dette understreker hvorfor metoden returnerer to ulike lister.

---

### 6️⃣ Rollen til parameteren sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Viktig:

* sortering gjelder **bare ventende ordrer**
* posisjoner sorteres ikke
* sorteringen utføres på serversiden

Klienten mottar en allerede ordnet liste med ordrer.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`opened_orders()`**:

* returnerer gjeldende tilstand for ordrer og posisjoner
* aggregerer data på serversiden
* filtrerer eller analyserer dem ikke
* tar ikke handelsbeslutninger

**Brukerkode**:

* avgjør hvilke felt som skal brukes
* hvordan dataene skal vises
* hvilke handlinger som skal utføres videre

---

## Oppsummering

Dette eksempelet illustrerer det grunnleggende mønsteret for arbeid med aggregerende lavnivåmetoder:

> **hent tilstandsøyeblikksbilde → tolk data → ta beslutning**

Metoden `opened_orders()` gir gjeldende handelstilstand, mens all analyselogikk og påfølgende handlinger blir på siden til brukerkoden.
