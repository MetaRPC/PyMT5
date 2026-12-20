## order_history — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `order_history()` för att hämta **historisk trading-data för ett givet tidsintervall** och utföra **egen analys av affärer** på klientsidan.

I detta scenario används metoden som en källa för rå data för att beräkna:

* antal vinnande affärer
* antal förlorande affärer
* win rate
* total vinst och förlust

All analyslogik implementeras i användarkoden.

---

## Metodsignatur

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

Viktiga punkter:

* Metoden är asynkron och anropas med `await`
* `from_dt` / `to_dt` definierar tidsintervallet för hämtning av historik
* `items_per_page=0` inaktiverar pagination och returnerar all data på en gång
* Metoden returnerar historiska poster utan någon analys

---

## 🧩 Kodexempel — Analys av vinnande kontra förlorande affärer

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analysera vinnande kontra förlorande affärer"""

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

    print("Trading-statistik:")
    print(f"  Totalt antal affärer: {total_trades}")
    print(f"  Vinster: {wins} ({win_rate:.1f}%)")
    print(f"  Förluster: {losses}")
    print(f"  Vinst från vinnande affärer: ${total_win_profit:.2f}")
    print(f"  Resultat från förlustaffärer: ${total_loss_profit:.2f}")
    print(f"  Nettovinst: ${result['net_profit']:+.2f}")

    return result
```

Detta exempel visar ett komplett analysflöde på användarnivå byggt ovanpå rå historisk data.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Anropa metoden order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

I detta steg:

* utförs en asynkron begäran
* servern returnerar alla historiska poster inom det givna tidsintervallet
* ingen filtrering, aggregering eller klassificering tillämpas

Resultatet representerar **rå historisk trading-data**.

---

### 2️⃣ Initiera räknare och ackumulatorer

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Dessa variabler är en del av användarlogiken:

* API:et håller ingen statistik över vinst/förlust
* alla räknare initieras manuellt

---

### 3️⃣ Iterera genom de historiska posterna

```python
for item in data.history_data:
```

`history_data` är en lista med historikposter.

Varje post kan representera olika entiteter (order, affärer osv.), så användarkoden måste bestämma vad som ska behandlas.

---

### 4️⃣ Filtrera endast exekverade affärer

```python
if item.history_deal:
```

I detta exempel:

* analyseras endast exekverade affärer
* poster utan en affär hoppas över

Denna filtreringsregel är helt användardefinierad.

---

### 5️⃣ Klassificera affärer efter vinst

```python
profit = item.history_deal.profit
```

Vinstvärdet klassificeras sedan:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API:et definierar inte vad som utgör en vinst eller en förlust.

---

### 6️⃣ Beräkna slutlig statistik

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Alla statistiska beräkningar utförs i användarkoden, inklusive hantering av gränsfall.

---

### 7️⃣ Bygga resultatobjektet

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Det slutliga analytiska resultatet är en ren konstruktion på klientsidan.

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`order_history()`**:

* hämtar historiska trading-poster
* filtrerar efter tidsintervall
* stöder sortering och pagination
* analyserar eller aggregerar inte data

**Användarkod**:

* väljer vilka poster som ska behandlas
* definierar vinst/förlust-logik
* beräknar statistik
* producerar analytisk utdata

---

## Sammanfattning

Detta exempel illustrerar standardmönstret för att arbeta med historisk data:

> **hämta rå historik → filtrera poster → analysera resultat → bygga statistik**

Metoden `order_history()` tillhandahåller åtkomst till historisk data, medan all analys- och beslutslogik ligger kvar på användarsidan.
