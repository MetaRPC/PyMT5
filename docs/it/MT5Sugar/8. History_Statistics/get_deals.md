# Ottenere le operazioni storiche (`get_deals`)

> **Metodo Sugar:** recupera le posizioni chiuse (operazioni) per un periodo di tempo specificato.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_deals(period, from_date, to_date)`
* **Restituisce:** lista di oggetti posizione chiusa
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | No | `Period.TODAY` | Enum del periodo di tempo (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | No | `None` | Data di inizio (obbligatoria se period=CUSTOM) |
| `to_date` | `Optional[date]` | No | `None` | Data di fine (obbligatoria se period=CUSTOM) |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `List` | Lista di oggetti posizione chiusa (lista vuota se non ci sono operazioni) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera le posizioni chiuse dalla cronologia
- Supporta periodi predefiniti tramite l'enum Period
- Restituisce tutti i dettagli della posizione (ticket, symbol, profit, commission, swap, ecc.)
- Recupera fino a 10.000 posizioni per richiesta

**Comportamento principale:**

- Usa positions_history (include profit/commission/swap)
- Ordinate per orario di apertura crescente
- Restituisce una lista vuota se non ci sono operazioni
- Il periodo CUSTOM richiede from_date e to_date

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_deals()
    ↓ converte il periodo in un intervallo datetime
MT5Sugar._get_period_range()
    ↓ chiama
MT5Service.get_positions_history()
    ↓ chiama
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ terminale MT5
```

**Catena di chiamate:**

1. Sugar converte l'enum Period in un intervallo datetime
2. Sugar chiama Service.get_positions_history() con l'intervallo di date
3. Service inoltra a Account.positions_history()
4. Account invia la richiesta gRPC al terminale
5. Restituisce la lista di history_positions (fino a 10.000)

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Metodi di comodità

Tutti questi metodi chiamano internamente `get_deals()` con periodi diversi:

```python
# Operazioni di oggi
deals = await sugar.get_deals_today()
# Equivalente a: await sugar.get_deals(Period.TODAY)

# Operazioni di ieri
deals = await sugar.get_deals_yesterday()
# Equivalente a: await sugar.get_deals(Period.YESTERDAY)

# Operazioni di questa settimana (da lunedì a oggi)
deals = await sugar.get_deals_this_week()
# Equivalente a: await sugar.get_deals(Period.THIS_WEEK)

# Operazioni di questo mese
deals = await sugar.get_deals_this_month()
# Equivalente a: await sugar.get_deals(Period.THIS_MONTH)

# Intervallo di date personalizzato
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Equivalente a: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quando usarlo

**Usa `get_deals()` quando:**

- Analizzi la cronologia di trading
- Calcoli statistiche (win rate, profitto medio, ecc.)
- Rivedi le operazioni passate
- Crei un diario di trading

**Non usarlo quando:**

- Ti serve solo il totale del profitto (usa `get_profit()`)
- Ti servono le posizioni aperte attuali (usa `get_open_positions()`)
- Ti servono dati in tempo reale (questi sono storici)

---

## 🔗 Esempi

### Esempio 1: operazioni di oggi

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

    # Ottieni le operazioni di oggi
    deals = await sugar.get_deals(Period.TODAY)
    # Oppure: deals = await sugar.get_deals_today()

    print(f"Operazioni di oggi: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"Profitto: ${deal.profit:.2f}")

# Output:
# Operazioni di oggi: 5
# #123456: EURUSD 0.1 lots, Profitto: $12.50
# #123457: GBPUSD 0.05 lots, Profitto: -$3.20
```

### Esempio 2: performance di questa settimana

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

    # Ottieni le operazioni di questa settimana
    deals = await sugar.get_deals_this_week()

    if deals:
        # Calcola le statistiche
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Performance di questa settimana:")
        print(f"  Operazioni totali: {total_trades}")
        print(f"  Tasso di successo: {win_rate:.1f}%")
        print(f"  P&L totale: ${total_profit:.2f}")
```

### Esempio 3: analisi di un intervallo di date personalizzato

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

    # Ottieni le operazioni di gennaio 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Oppure: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analizza per simbolo
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Gennaio 2024 per simbolo:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} operazioni, ${profit:.2f}")
```

---

## Insidie comuni

**Insidia 1: from_date/to_date mancanti per il periodo CUSTOM**
```python
# ERRORE: CUSTOM richiede le date
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Soluzione:** fornisci sempre le date per CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Insidia 2: supporre che la lista non sia mai vuota**
```python
# ERRORE: va in crash se non ci sono operazioni
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError se vuota
```

**Soluzione:** controlla se la lista è vuota
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Nessuna operazione oggi")
```

**Insidia 3: superare il limite di 10.000 posizioni**
```python
# Ottieni le operazioni di un intero anno
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Restituisce al massimo 10.000 posizioni
```

**Soluzione:** suddividi gli intervalli di date ampi
```python
# Ottieni le operazioni mese per mese per intervalli ampi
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

## Consigli utili

**Consiglio 1: calcola il win rate**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Tasso di successo: {win_rate:.1f}%")
```

**Consiglio 2: trova l'operazione migliore/peggiore**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Operazione migliore: #{best.ticket} ${best.profit:.2f}")
    print(f"Operazione peggiore: #{worst.ticket} ${worst.profit:.2f}")
```

**Consiglio 3: profitto medio per operazione**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Media per operazione: ${avg_profit:.2f}")
```

---

## 📚 Vedi anche

- [get_profit](get_profit.md) - Ottiene il profitto totale per un periodo
- [get_daily_stats](get_daily_stats.md) - Statistiche giornaliere complete
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Posizioni attuali
