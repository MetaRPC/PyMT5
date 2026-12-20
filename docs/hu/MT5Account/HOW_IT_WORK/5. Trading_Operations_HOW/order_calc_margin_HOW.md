## order_calc_margin — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_calc_margin()` használatát **elfogadható pozícióméret becslésére** megadott kockázat alapján.

Fontos: ebben a példában **nem történik kereskedési művelet**. A metódus kizárólag számításra szolgál — kalkulátorként, nem műveletként.

A példa fő feladata:

> megérteni, milyen pozícióvolumen nyitható anélkül, hogy túllépnéd a megadott számlakockázatot.

---

## Metódus szignatúra

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Fontos:

* a metódus aszinkron
* nem nyit ügyletet
* nem foglal le forrást
* nem változtat számlaállapotot
* csak a kiszámolt margin értéket adja vissza

---

## 🧩 Kódpélda — kockázatalapú pozícióméretezés

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculate position size based on risk percentage"""

    # Get account summary information
    summary = await account.account_summary()

    # Maximum acceptable risk in money
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risk-based position sizing for {symbol}:")
    print(f"  Account balance: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Check several possible volumes
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # calculated price
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Számlaegyenleg lekérése

```python
summary = await account.account_summary()
```

Ebben a lépésben:

* az aktuális számlaegyenleg megérkezik
* ezt használod kockázatszámítás alapjaként

Ez forrásadat, nem kapcsolódik közvetlenül a kereskedéshez.

---

### 2️⃣ Kockázat százalékból pénzre

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Példa:

* egyenleg = 10 000 $
* kockázat = 2%
* elfogadható kockázat = 200 $

Ez **tiszta felhasználói üzleti logika**, nem része az API-nak.

---

### 3️⃣ Hipotetikus ügylet összeállítása

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Fontos:

* az ügylet **nem nyílik meg**
* a paraméterek csak számításhoz kellenek
* az `open_price` lehet feltételes érték

A kérés *tervezett*, nem valós műveletet ír le.

---

### 4️⃣ Szükséges margin számítása

```python
result = await account.order_calc_margin(request)
```

Ebben a lépésben:

* a szerver kiszámítja a margint
* figyelembe veszi a számlabeállításokat, szimbólumot és order típust
* egy szám érkezik vissza — `result.margin`

A folyamat során a számlaállapot nem változik.

---

### 5️⃣ Összevetés az elfogadható kockázattal

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Itt a felhasználói kód:

* összeveti a margin százalékát az elfogadható kockázattal
* dönt arról, elfogadható-e ez a volumen

Az API nem vesz részt ebben a lépésben.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_calc_margin()`**:

* szerver oldali margin számítást végez
* semmit nem nyit
* nem befolyásolja a számlát

**Felhasználói kód**:

* meghatározza a kockázatot
* kiválasztja a volumeneket
* értelmezi az eredményt
* kereskedési döntést hoz

---

## Összefoglalás

Ez a példa biztonságos és helyes mintát mutat:

> **ügylet tervezése → margin számítása → kockázat értékelése → döntés**

Az `order_calc_margin()` a tervezési szakaszra való, és **ügyletnyitás előtt** használd, nem utána.

Tájékozott döntést tesz lehetővé a számlaállapot kockáztatása nélkül.