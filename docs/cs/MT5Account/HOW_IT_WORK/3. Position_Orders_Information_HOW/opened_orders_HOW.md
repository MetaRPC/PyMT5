## opened_orders — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `opened_orders()` získat **aktuální snímek stavu obchodního účtu**:

* seznam čekajících pokynů
* seznam otevřených pozic

Metoda se používá pro monitorování účtu, zobrazování obchodního stavu a následné rozhodování.

---

## Signatura metody

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a volá se pomocí `await`
* `sort_mode` ovlivňuje **pouze pořadí čekajících pokynů**
* pozice se vracejí bez řazení
* Metoda vrací jeden agregovaný objekt stavu

---

## 🧩 Příklad kódu — Získání otevřených pokynů a pozic

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Čekající pokyny: {len(data.opened_orders)}")
print(f"Otevřené pozice: {len(data.position_infos)}")

# Zobrazení pozic
for pos in data.position_infos:
    print(
        f"Pozice #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Zobrazení pokynů
for order in data.opened_orders:
    print(
        f"Pokyn #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Tento příklad demonstruje práci s výsledkem bez dalšího filtrování nebo transformací.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Volání metody opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

V tomto kroku:

* se provede jeden asynchronní požadavek
* server sestaví aktuální obchodní stav účtu
* data se vrátí jako jeden objekt

Tento objekt představuje **snímek stavu v konkrétním okamžiku**.

---

### 2️⃣ Struktura výsledku

Odpověď obsahuje dva nezávislé seznamy:

```python
data.opened_orders     # čekající pokyny
data.position_infos    # otevřené pozice
```

Jde o zásadně odlišné entity:

* pozice — již otevřené obchody
* pokyny — instrukce čekající na provedení

Vracejí se společně, protože odrážejí stejný stav účtu.

---

### 3️⃣ Počítání pokynů a pozic

```python
len(data.opened_orders)
len(data.position_infos)
```

Zde:

* seznamy jsou již sestaveny serverem
* klient pouze spočítá prvky

Metoda data nefiltruje ani neskrývá.

---

### 4️⃣ Iterace přes otevřené pozice

```python
for pos in data.position_infos:
```

Každý prvek v seznamu pozic obsahuje sadu polí, například:

* `ticket` — identifikátor pozice
* `symbol` — obchodní nástroj
* `volume` — objem pozice
* `price_open` — otevírací cena
* `profit` — aktuální zisk nebo ztráta

Uživatelský kód:

* vybírá potřebná pole
* formátuje výstup
* rozhoduje, co považovat za důležité

---

### 5️⃣ Iterace přes čekající pokyny

```python
for order in data.opened_orders:
```

Čekající pokyny:

* nemají aktuální zisk
* používají `volume_initial` místo `volume`
* existují odděleně od pozic

To zdůrazňuje, proč metoda vrací dva různé seznamy.

---

### 6️⃣ Role parametru sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Důležité:

* řazení se vztahuje **pouze na čekající pokyny**
* pozice se neřadí
* řazení se provádí na straně serveru

Klient obdrží již seřazený seznam pokynů.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`opened_orders()`**:

* vrací aktuální stav pokynů a pozic
* agreguje data na straně serveru
* nefiltruje je ani neanalyzuje
* nečiní obchodní rozhodnutí

**Uživatelský kód**:

* rozhoduje, která pole použít
* jak data zobrazit
* jaké akce provést dále

---

## Shrnutí

Tento příklad ilustruje základní vzor práce s agregujícími nízkoúrovňovými metodami:

> **získat snímek stavu → zpracovat data → rozhodnout**

Metoda `opened_orders()` poskytuje aktuální obchodní stav, zatímco veškerá logika analýzy a následné akce zůstávají na straně uživatelského kódu.
