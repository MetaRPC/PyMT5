## on_position_profit — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű streamelő `on_position_profit()` használatát **nyitott pozíciók profitváltozásaira valós időben történő reagáláshoz** és automatikus kereskedési műveletekhez, ha teljesül egy megadott feltétel.

Itt logikai take-profit valósul meg:

> ha a pozíció profitja eléri a megadott értéket — a pozíció automatikusan záródik.

Fontos: ez **nem szerver oldali TP**, hanem felhasználói logika a frissítés-streamre építve.

---

## Metódus szignatúra

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Fontos:

* a metódus aszinkron és streamelő (`async for`)
* időben működik, nem egyszeri hívásként
* **frissítéseket** ad, nem teljes állapot pillanatképet
* nem hoz kereskedési döntést

---

## 🧩 Kódpélda — automatikus take-profit célértéken

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} closed")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Description: {result.returned_code_description}")
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Feliratkozás profit-frissítés streamre

```python
async for update in account.on_position_profit(...):
```

Ebben a szakaszban:

* feliratkozás profit frissítésekre
* a szerver időnként adatot küld
* a ciklus explicit leállításig fut

Ez **stream**, nem szokásos kérés.

---

### 2️⃣ Frissítési intervallum

```python
interval_ms=500
```

A paraméter beállítja:

* a szerver lekérdezési gyakoriságát
* az egyensúlyt frissesség és terhelés között

A metódus nem „piaci eseményre” reagál, hanem megadott intervallummal.

---

### 3️⃣ Üres frissítések szűrése

```python
ignore_empty=True
```

Bekapcsolva:

* változatlan képkockák kimaradnak
* a felhasználói kód csak érdemi eseményeket kap

Egyszerűsíti a feldolgozást és csökkenti a zajt.

---

### 4️⃣ Csak megváltozott pozíciókkal való munka

```python
for pos in update.updated_positions:
```

Fontos:

* nem minden pozíció jön minden frissítésben
* csak azok, amelyeknek a profitja változott
* tipikus eseményvezérelt minta

---

### 5️⃣ Felhasználói feltétel ellenőrzése

```python
if pos.profit >= target_profit:
```

Itt **felhasználói üzleti logika** fut:

* az API nem tudja, mi a célprofit
* az API nem hasonlít értékeket
* az API csak tényeket közöl

---

### 6️⃣ Kereskedési művelet indítása

```python
result = await account.order_close(close_req)
```

Feltétel teljesülésekor:

* pozíciózárási parancs megy
* a számlaállapot változhat
* valós kereskedési művelet fut

---

### 7️⃣ Zárás eredményének ellenőrzése

```python
if result.returned_code == 10009:
```

Még az automatikus zárás sem:

* sikeresnek tekinthető alapból
* ellenőrzést igényel (10009 = sikeres végrehajtás)
* elutasítható a szerver által

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`on_position_profit()`**:

* profit-frissítés streamet szolgáltat
* nem dönt
* nem zár pozíciót

**`order_close()`**:

* kereskedési műveletet hajt végre
* megpróbálja lezárni a pozíciót
* eredményt ad vissza

**Felhasználói kód**:

* megadja a célprofitot
* meghozza a zárási döntést
* összeköti az eseményt és a műveletet

---

## Architekturális minta

Ez a példa alapmintát illusztrál:

> **stream → feltétel → művelet**

Kereskedési stratégia szempontból:

> **megfigyelés → trigger → végrehajtás**

---

## Összefoglalás

Az `on_position_profit()` **reaktív pozícióállapot-ellenőrzésre** készült.

Lehetővé teszi egyéni kezelési stratégiák építését:

* take-profit
* trailing logika
* kockázatalapú kilépések

miközben szigorúan alacsony szintű adatforrás marad, nem döntési mechanizmus.