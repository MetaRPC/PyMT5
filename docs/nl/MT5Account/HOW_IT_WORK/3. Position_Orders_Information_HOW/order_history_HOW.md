## order_history — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld laat zien hoe je de asynchrone low-level methode `order_history()` gebruikt om **historische trading-gegevens voor een opgegeven tijdbereik** op te halen en **eigen trade-analyse** aan de clientkant uit te voeren.

In dit scenario wordt de methode gebruikt als bron van ruwe gegevens om te berekenen:

* aantal winnende trades
* aantal verliezende trades
* win rate
* totale winst en verlies

Alle analytische logica wordt in de gebruikerscode geïmplementeerd.

---

## Methodesignatuur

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

Belangrijkste punten:

* De methode is asynchroon en wordt met `await` aangeroepen
* `from_dt` / `to_dt` definiëren het tijdbereik voor het ophalen van de historie
* `items_per_page=0` schakelt paginering uit en geeft alle gegevens in één keer terug
* De methode geeft historische records terug zonder enige analyse

---

## 🧩 Codevoorbeeld — Analyse van winnende versus verliezende trades

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Winnende versus verliezende trades analyseren"""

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

    print("Trading-statistieken:")
    print(f"  Totaal aantal trades: {total_trades}")
    print(f"  Winnend: {wins} ({win_rate:.1f}%)")
    print(f"  Verliezend: {losses}")
    print(f"  Winst uit winnende trades: ${total_win_profit:.2f}")
    print(f"  Resultaat van verliezende trades: ${total_loss_profit:.2f}")
    print(f"  Nettowinst: ${result['net_profit']:+.2f}")

    return result
```

Dit voorbeeld demonstreert een complete analyse-workflow op gebruikersniveau, opgebouwd bovenop ruwe historische gegevens.

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De methode order_history aanroepen

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Bij deze stap:

* wordt één asynchroon verzoek uitgevoerd
* geeft de server alle historische records binnen het opgegeven tijdbereik terug
* wordt er geen filtering, aggregatie of classificatie toegepast

Het resultaat vertegenwoordigt **ruwe historische trading-gegevens**.

---

### 2️⃣ Tellers en accumulatoren initialiseren

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Deze variabelen maken deel uit van de gebruikerslogica:

* de API houdt geen win-/verliesstatistieken bij
* alle tellers worden handmatig geïnitialiseerd

---

### 3️⃣ Door de historische records itereren

```python
for item in data.history_data:
```

`history_data` is een lijst van historie-records.

Elk record kan verschillende entiteiten vertegenwoordigen (orders, deals enz.), dus de gebruikerscode moet beslissen wat er wordt verwerkt.

---

### 4️⃣ Alleen uitgevoerde deals filteren

```python
if item.history_deal:
```

In dit voorbeeld:

* worden alleen uitgevoerde deals geanalyseerd
* worden records zonder deal overgeslagen

Deze filterregel wordt volledig door de gebruiker bepaald.

---

### 5️⃣ Trades classificeren op basis van winst

```python
profit = item.history_deal.profit
```

De winstwaarde wordt vervolgens geclassificeerd:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

De API definieert niet wat een winst of een verlies is.

---

### 6️⃣ De uiteindelijke statistieken berekenen

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Alle statistische berekeningen worden in de gebruikerscode uitgevoerd, inclusief de afhandeling van randgevallen.

---

### 7️⃣ Het resultaatobject opbouwen

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Het uiteindelijke analyseresultaat is een pure constructie aan de clientkant.

---

## De rol van de low-level methode

Duidelijke grens van de verantwoordelijkheid:

**`order_history()`**:

* haalt historische trading-records op
* filtert op tijdbereik
* ondersteunt sortering en paginering
* analyseert of aggregeert de gegevens niet

**Gebruikerscode**:

* selecteert welke records worden verwerkt
* definieert de win-/verlieslogica
* berekent de statistieken
* produceert de analytische uitvoer

---

## Samenvatting

Dit voorbeeld illustreert het standaardpatroon voor het werken met historische gegevens:

> **ruwe historie ophalen → records filteren → resultaten analyseren → statistieken opbouwen**

De methode `order_history()` levert toegang tot historische gegevens, terwijl alle analytische en besluitvormingslogica aan de gebruikerskant blijft.
