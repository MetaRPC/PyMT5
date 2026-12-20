## order_history — Paano ito gumagana

---

## 📌 Pangkalahatang-ideya

Ipinapakita ng halimbawang ito kung paano gamitin ang low-level async method na `order_history()` para kunin ang **makasaysayang data ng trading para sa isang saklaw ng oras** at gumawa ng **custom trade analysis** sa client.

Ginagamit ang method bilang pinagkukunan ng raw data para kalkulahin:

* bilang ng panalong trade
* bilang ng talong trade
* win rate
* kabuuang tubo at lugi

Lahat ng analytics logic ay nasa code ng user.

---

## Method Signature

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

Mahahalagang punto:

* async ang method at tinatawag gamit ang `await`
* `from_dt` / `to_dt` ang nagtatakda ng saklaw ng oras
* `items_per_page=0` — walang pagination, lahat ng data sa isang sagot
* record ng kasaysayan ang ibinabalik, walang analysis

---

## 🧩 Halimbawa ng code — panalo vs talo

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Suriin ang panalo vs talo"""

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

    print("Mga istatistika sa trading:")
    print(f"  Kabuuang trade: {total_trades}")
    print(f"  Panalo: {wins} ({win_rate:.1f}%)")
    print(f"  Talo: {losses}")
    print(f"  Tubo sa panalo: ${total_win_profit:.2f}")
    print(f"  Lugi sa talo: ${total_loss_profit:.2f}")
    print(f"  Netong tubo: ${result['net_profit']:+.2f}")

    return result
```

Ipinapakita ng halimbawang ito ang kumpletong analysis workflow sa user layer batay sa raw historical data.

---

## 🟢 Detalyadong paliwanag

---

### 1️⃣ Pagtawag sa `order_history`

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Sa hakbang na ito:

* isang async request ang ipinapadala
* ibinabalik ng server ang lahat ng record sa saklaw ng oras
* walang filter, aggregation, o classification

**Raw historical trading data** ang resulta.

---

### 2️⃣ Inisyalisasyon ng counter

```python
wins = 0
losses = 0
```

Bahagi ito ng user logic — hindi nagra-track ang API ng win/loss stats.

---

### 3️⃣ Pag-iterate sa historical record

```python
for item in data.history_data:
```

List ang `history_data`; maaaring iba-ibang entity ang bawat record — sa user ang pagpili kung ano ang ipoproseso.

---

### 4️⃣ Filter: executed Deal lang

```python
if item.history_deal:
```

Sa halimbawang ito, Deal lang ang sinusuri.

---

### 5️⃣ Uriin ayon sa tubo

```python
if profit > 0:
    wins += 1
...
elif profit < 0:
    losses += 1
```

Hindi tinutukoy ng API kung ano ang panalo o talo.

---

### 6️⃣ Huling istatistika

```python
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Lahat ng stats calculation ay sa user code, kasama ang edge cases.

---

### 7️⃣ Object ng resulta

```python
result = { ... }
```

Ang analytical result ay buo sa client side.

---

## Tungkulin ng low-level method

**`order_history()`**:

* kumukuha ng makasaysayang trading record
* nagfi-filter ayon sa saklaw ng oras
* may sort at pagination
* hindi nagsusuri o nag-a-aggregate

**Code ng user**:

* pipili ng record na ipoproseso
* magtatakda ng win/loss logic
* kakalkulahin ang stats
* gagawa ng analytical output

---

## Buod

> **kunin ang raw na kasaysayan → i-filter ang record → suriin → bumuo ng stats**

Nagbibigay ang `order_history()` ng access sa historical data; lahat ng analytics at desisyon ay sa user.