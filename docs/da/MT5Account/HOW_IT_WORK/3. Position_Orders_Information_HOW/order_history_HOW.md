## order_history — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `order_history()` til at hente **historiske handelsdata for et givet tidsinterval** og udføre **brugerdefineret handelsanalyse** på klientsiden.

I dette scenarie bruges metoden som en rå datakilde til at beregne:

* antal vindende handler
* antal tabende handler
* win rate
* samlet profit og tab

Al analyselogik implementeres i brugerkode.

---

## Metodesignatur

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

Vigtige pointer:

* Metoden er asynkron og kaldes med `await`
* `from_dt` / `to_dt` definerer tidsintervallet for hentning af historik
* `items_per_page=0` deaktiverer paginering og returnerer alle data på én gang
* Metoden returnerer historiske registreringer uden nogen analyse

---

## 🧩 Kodeeksempel — Analyse af vindende vs. tabende handler

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysér vindende vs. tabende handler"""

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

    print("Handelsstatistik:")
    print(f"  Handler i alt: {total_trades}")
    print(f"  Gevinster: {wins} ({win_rate:.1f}%)")
    print(f"  Tab: {losses}")
    print(f"  Gevinstprofit: ${total_win_profit:.2f}")
    print(f"  Tabsprofit: ${total_loss_profit:.2f}")
    print(f"  Nettoprofit: ${result['net_profit']:+.2f}")

    return result
```

Dette eksempel demonstrerer et komplet analyseflow på brugerniveau, bygget oven på rå historiske data.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Kald af order_history-metoden

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

I dette trin:

* udføres én asynkron anmodning
* serveren returnerer alle historiske registreringer inden for det givne tidsinterval
* ingen filtrering, aggregering eller klassificering anvendes

Resultatet repræsenterer **rå historiske handelsdata**.

---

### 2️⃣ Initialisering af tællere og akkumulatorer

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Disse variabler er en del af brugerlogikken:

* API'et sporer ikke win/loss-statistik
* alle tællere initialiseres manuelt

---

### 3️⃣ Iteration gennem historiske registreringer

```python
for item in data.history_data:
```

`history_data` er en liste af historikregistreringer.

Hver registrering kan repræsentere forskellige entiteter (ordrer, handler osv.), så brugerkoden skal beslutte, hvad der skal behandles.

---

### 4️⃣ Filtrering af kun udførte handler

```python
if item.history_deal:
```

I dette eksempel:

* analyseres kun udførte handler
* registreringer uden en handel springes over

Denne filtreringsregel er fuldstændig brugerdefineret.

---

### 5️⃣ Klassificering af handler efter profit

```python
profit = item.history_deal.profit
```

Profitværdien klassificeres derefter:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API'et definerer ikke, hvad der udgør en gevinst eller et tab.

---

### 6️⃣ Beregning af endelig statistik

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Alle statistiske beregninger udføres i brugerkode, herunder håndtering af grænsetilfælde.

---

### 7️⃣ Opbygning af resultatobjektet

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Det endelige analyseresultat er en ren klientsidekonstruktion.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`order_history()`**:

* henter historiske handelsregistreringer
* filtrerer efter tidsinterval
* understøtter sortering og paginering
* analyserer eller aggregerer ikke data

**Brugerkode**:

* vælger, hvilke registreringer der skal behandles
* definerer win/loss-logik
* beregner statistik
* producerer analytisk output

---

## Opsummering

Dette eksempel illustrerer standardmønsteret for arbejde med historiske data:

> **hent rå historik → filtrer registreringer → analysér resultater → opbyg statistik**

Metoden `order_history()` giver adgang til historiske data, mens al analyse- og beslutningslogik forbliver på brugersiden.
