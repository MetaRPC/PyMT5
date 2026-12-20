## order_history — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `order_history()` használatát **történelmi kereskedési adatok** lekérésére adott időtartományban és **egyéni ügyletelemzés** végzésére a kliensen.

Ebben a forgatókönyvben a metódus nyers adatforrás:

* nyertes ügyletek száma
* vesztes ügyletek száma
* win rate
* összes profit és veszteség

Minden elemző logika a felhasználói kódban van.

---

## Metódus szignatúra

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `from_dt` / `to_dt` — időtartomány a történethez
* `items_per_page=0` kikapcsolja a lapozást, minden adat egyszerre jön
* A metódus történelmi rekordokat ad vissza elemzés nélkül

---

## 🧩 Kódpélda — nyertes vs vesztes ügyletek elemzése

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze winning vs losing trades"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Trading Statistics:")
    print(f"  Total trades: {total_trades}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Win profit: ${total_win_profit:.2f}")
    print(f"  Loss profit: ${total_loss_profit:.2f}")
    print(f"  Net profit: ${result['net_profit']:+.2f}")

    return result
```

Ez a példa teljes felhasználói szintű elemzési folyamatot mutat nyers történelmi adaton.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Az order_history metódus hívása

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Ebben a lépésben:

* egy aszinkron kérés fut
* a szerver az időtartomány összes történelmi rekordját visszaadja
* nincs szűrés, aggregáció vagy osztályozás

Az eredmény **nyers történelmi kereskedési adat**.

---

### 2️⃣ Számlálók és akkumulátorok inicializálása

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Ezek a felhasználói logika részei:

* az API nem követi a win/loss statisztikát
* minden számláló manuálisan indul

---

### 3️⃣ Történelmi rekordok bejárása

```python
for item in data.history_data:
```

A `history_data` történelmi rekordok listája.

Minden rekord különböző entitást jelenthet (rendelés, deal stb.), a felhasználói kód dönti el, mit dolgoz fel.

---

### 4️⃣ Csak végrehajtott dealek szűrése

```python
if item.history_deal:
```

Ebben a példában:

* csak végrehajtott dealeket elemzel
* deal nélküli rekordok kimaradnak

Ez teljes egészében felhasználói szabály.

---

### 5️⃣ Ügyletek osztályozása profit alapján

```python
profit = item.history_deal.profit
```

A profit értéke osztályozódik:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

Az API nem definiálja, mi számít nyereségnek vagy veszteségnek.

---

### 6️⃣ Végső statisztikák számítása

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Minden statisztika a felhasználói kódban készül, határesetekkel együtt.

---

### 7️⃣ Eredményobjektum összeállítása

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

A végső elemző eredmény tisztán kliens oldali konstrukció.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_history()`**:

* történelmi kereskedési rekordokat kér le
* időtartomány szerint szűr
* támogat rendezést és lapozást
* nem elemzi és nem aggregál

**Felhasználói kód**:

* kiválasztja, mely rekordokat dolgozza fel
* definiálja a win/loss logikát
* számít statisztikákat
* elemző kimenetet állít elő

---

## Összefoglalás

Ez a példa a történelmi adatok szokásos mintáját mutatja:

> **nyers történet → rekordok szűrése → eredmény elemzése → statisztika**

Az `order_history()` történelmi adathozzáférést ad; az elemzés és döntéshozatal a felhasználói oldalon marad.