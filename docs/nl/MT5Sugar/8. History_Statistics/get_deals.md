# Historische deals ophalen (`get_deals`)

> **Sugar-methode:** haalt gesloten posities (deals) op voor een opgegeven tijdsperiode.

**API-informatie:**

* **Methode:** `sugar.get_deals(period, from_date, to_date)`
* **Retourneert:** lijst met gesloten positie-objecten
* **Laag:** HIGH (MT5Sugar)

---

## Handtekening van de methode

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Invoerparameters

| Parameter | Type | Vereist | Standaard | Beschrijving |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Nee | `Period.TODAY` | Enum met tijdsperiode (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Nee | `None` | Startdatum (vereist als period=CUSTOM) |
| `to_date` | `Optional[date]` | Nee | `None` | Einddatum (vereist als period=CUSTOM) |

---

## Retourwaarde

| Type | Beschrijving |
|------|-------------|
| `List` | Lijst met gesloten positie-objecten (lege lijst als er geen deals zijn) |

---

## 🏛️ Essentiële begrippen

**Wat het doet:**

- Haalt gesloten posities op uit de historie
- Ondersteunt vooraf gedefinieerde perioden via de Period-enum
- Retourneert volledige positiedetails (ticket, symbol, profit, commission, swap, enz.)
- Haalt maximaal 10.000 posities per verzoek op

**Belangrijkste gedrag:**

- Gebruikt positions_history (bevat profit/commission/swap)
- Gesorteerd op openingstijd oplopend
- Retourneert een lege lijst als er geen deals zijn
- De CUSTOM-periode vereist from_date en to_date

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_deals()
    ↓ converteert de periode naar een datetime-bereik
MT5Sugar._get_period_range()
    ↓ roept aan
MT5Service.get_positions_history()
    ↓ roept aan
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5-terminal
```

**Aanroepketen:**

1. Sugar converteert de Period-enum naar een datetime-bereik
2. Sugar roept Service.get_positions_history() aan met het datumbereik
3. Service stuurt door naar Account.positions_history()
4. Account verstuurt een gRPC-verzoek naar de terminal
5. Retourneert een lijst met history_positions (maximaal 10.000)

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Gemaksmethodes

Al deze methodes roepen intern `get_deals()` aan met verschillende perioden:

```python
# Deals van vandaag
deals = await sugar.get_deals_today()
# Hetzelfde als: await sugar.get_deals(Period.TODAY)

# Deals van gisteren
deals = await sugar.get_deals_yesterday()
# Hetzelfde als: await sugar.get_deals(Period.YESTERDAY)

# Deals van deze week (maandag tot vandaag)
deals = await sugar.get_deals_this_week()
# Hetzelfde als: await sugar.get_deals(Period.THIS_WEEK)

# Deals van deze maand
deals = await sugar.get_deals_this_month()
# Hetzelfde als: await sugar.get_deals(Period.THIS_MONTH)

# Aangepast datumbereik
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Hetzelfde als: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Wanneer te gebruiken

**Gebruik `get_deals()` wanneer:**

- Je de handelshistorie analyseert
- Je statistieken berekent (winstpercentage, gemiddelde winst, enz.)
- Je eerdere trades bekijkt
- Je een handelsjournaal opbouwt

**Gebruik het niet wanneer:**

- Je alleen het winsttotaal nodig hebt (gebruik `get_profit()`)
- Je de huidige open posities nodig hebt (gebruik `get_open_positions()`)
- Je realtime gegevens nodig hebt (dit is historisch)

---

## 🔗 Voorbeelden

### Voorbeeld 1: deals van vandaag

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Haal de deals van vandaag op
    deals = await sugar.get_deals(Period.TODAY)
    # Of: deals = await sugar.get_deals_today()

    print(f"Deals van vandaag: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Winst: ${deal.profit:.2f}")

# Uitvoer:
# Deals van vandaag: 5
# #123456: EURUSD 0.1 lots, Winst: $12.50
# #123457: GBPUSD 0.05 lots, Winst: -$3.20
```

### Voorbeeld 2: prestatie van deze week

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Haal de deals van deze week op
    deals = await sugar.get_deals_this_week()

    if deals:
        # Bereken statistieken
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Prestatie van deze week:")
        print(f"  Totaal aantal trades: {total_trades}")
        print(f"  Winstpercentage: {win_rate:.1f}%")
        print(f"  Totale P&L: ${total_profit:.2f}")
```

### Voorbeeld 3: analyse van een aangepast datumbereik

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Haal de deals van januari 2024 op
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Of: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyseer per symbool
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Januari 2024 per symbool:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## Veelgemaakte fouten

**Fout 1: from_date/to_date ontbreken voor de CUSTOM-periode**
```python
# FOUT: CUSTOM vereist datums
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Oplossing:** geef altijd datums op voor CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Fout 2: ervan uitgaan dat de lijst nooit leeg is**
```python
# FOUT: crasht als er geen deals zijn
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError als leeg
```

**Oplossing:** controleer of de lijst leeg is
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Geen deals vandaag")
```

**Fout 3: de limiet van 10.000 posities overschrijden**
```python
# Haal de deals van het hele jaar op
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Retourneert maximaal 10.000 posities
```

**Oplossing:** splits grote datumbereiken op
```python
# Haal de deals maand voor maand op bij grote bereiken
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Pro-tips

**Tip 1: het winstpercentage berekenen**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Winstpercentage: {win_rate:.1f}%")
```

**Tip 2: de beste/slechtste trade vinden**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Beste trade: #{best.ticket} ${best.profit:.2f}")
    print(f"Slechtste trade: #{worst.ticket} ${worst.profit:.2f}")
```

**Tip 3: gemiddelde winst per trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Gemiddeld per trade: ${avg_profit:.2f}")
```

---

## 📚 Zie ook

- [get_profit](get_profit.md) - Totale winst over een periode ophalen
- [get_daily_stats](get_daily_stats.md) - Uitgebreide dagelijkse statistieken
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Huidige posities
