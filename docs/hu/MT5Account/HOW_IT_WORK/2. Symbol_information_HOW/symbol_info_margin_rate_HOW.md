## symbol_info_margin_rate — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **egy kereskedési szimbólum margin követelményeit** a kereskedés irányától függően az alacsony szintű aszinkron `symbol_info_margin_rate()` metódussal.

Ellentétben az iránytól független paraméterekkel (digits, spread, swap stb.), a margin **eltérhet BUY és SELL esetén**.

A metódus akkor hasznos, ha tudni akarod:

* mennyi margin kell pozíció nyitásához
* egyforma-e a feltétel vásárlásnál és eladásnál
* hogyan hat a számlatípus vagy az instrumentum a margin számításra

---

## Metódus szignatúra

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév (pl. `"XAUUSD"`)
* `order_type` — kereskedés iránya (`BUY`, `SELL` stb.)
* A `deadline` és `cancellation_event` a végrehajtás idejét szabályozza
* A metódus objektumot ad vissza margin együtthatókkal

---

## 🧩 Kódpélda — BUY és SELL margin összehasonlítása

```python
# Get BUY margin rates
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Get SELL margin rates
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD Margin Rates:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Same margin rates for both directions (hedge account)")
else:
    print("  Different margin rates (check account type)")
```

Ebben a példában a metódus kétszer hívódik ugyanarra a szimbólumra, más iránnyal.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Margin paraméterek BUY-hoz

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* szimbólumnév és BUY order típus megy a terminálnak
* objektum érkezik vissza a vásárlási margin paraméterekkel

A visszaadott objektum az együtthatókat tartalmazza, amelyeket a terminál BUY pozíció marginjánál használ.

---

### 2️⃣ Margin paraméterek SELL-hez

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

A metódus újra hívódik:

* ugyanaz a szimbólum
* ugyanaz a metódus
* más kereskedési irány

Az eredmény másik objektum — most SELL pozíció margin paramétereivel.

Minden hívás:

* független
* külön kéréssel fut
* csak a megadott irány adatait adja vissza

---

### 3️⃣ A lekért adatokkal való munka

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Mindkét objektum (`buy_rates`, `sell_rates`) ugyanazokat a mezőket tartalmazza:

* `initial_margin_rate` — kezdeti margin együttható
* `maintenance_margin_rate` — fenntartó margin együttható

Ezek numerikus értékek, amelyeket:

* össze lehet vetni
* naplózni lehet
* saját számításokban fel lehet használni

---

### 4️⃣ Margin követelmények összehasonlítása

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Itt kezdődik az alkalmazáslogika.

A példa a **kezdeti margin** BUY és SELL értékeit hasonlítja:

* ha egyenlők — szimmetrikus a margin
* ha különböznek — az irány számít

Ez az összehasonlítás nem része az API-nak — felhasználói döntés.

---

### 5️⃣ Eredmény értelmezése

```python
print("Same margin rates for both directions (hedge account)")
```

Ha az értékek egyeznek, általában arra következtethetsz, hogy:

* a számla hedge módban működik
* BUY és SELL marginja megegyezik

---

```python
print("Different margin rates (check account type)")
```

Ha különböznek:

* a margin függ a pozíció irányától
* ez lehet számlatípus vagy instrumentum miatt

A kód nem feltételez, csak rögzíti a különbséget.

---

## Összefoglalás

Ebben a példában a `symbol_info_margin_rate()` egy szimbólum margin követelményeit kéri le és hasonlítja össze különböző irányokra.

A metódus a megadott szimbólum és order típus margin együtthatóit adja vissza; az elemzés és értelmezés a hívó kód oldalán marad.