# Ottenere le statistiche giornaliere (`get_daily_stats`)

> **Metodo Sugar:** restituisce statistiche di trading complete per un giorno specifico.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_daily_stats(target_date)`
* **Restituisce:** dataclass `DailyStats` con statistiche complete
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | No | `None` | Data per cui ottenere le statistiche (None = oggi) |

---

## Valore restituito

Dataclass `DailyStats` con i seguenti campi:

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| `date` | `date` | La data di queste statistiche |
| `deals_count` | `int` | Numero di posizioni chiuse |
| `profit` | `float` | Profitto/perdita lordo totale |
| `commission` | `float` | Commissione totale pagata |
| `swap` | `float` | Swap totale (rollover) |
| `volume` | `float` | Volume totale negoziato in lots |

**Campo calcolato:**

- `net_profit = profit + commission + swap` (da calcolare manualmente)

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera tutte le posizioni chiuse del giorno specificato
- Calcola statistiche complete
- Restituisce un oggetto DailyStats strutturato
- Include la ripartizione di commissione e swap

**Comportamento principale:**

- Per impostazione predefinita usa oggi se non si specifica una data
- Recupera fino a 10.000 posizioni
- La commissione è di solito negativa
- Lo swap può essere positivo o negativo
- Restituisce le statistiche anche senza operazioni (tutti zeri)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_daily_stats()
    ↓ converte la data in un intervallo datetime
    ↓ chiama
MT5Service.get_positions_history()
    ↓ itera sulle posizioni
    ↓ somma profit, commission, swap, volume
    ↓ restituisce la dataclass DailyStats
```

**Catena di chiamate:**

1. Sugar converte la data in un intervallo datetime (da 00:00:00 a 23:59:59)
2. Sugar chiama Service.get_positions_history() per il giorno
3. Sugar itera su history_positions
4. Sugar somma: profit, commission, swap, volume
5. Restituisce la dataclass DailyStats con i risultati

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Quando usarlo

**Usa `get_daily_stats()` quando:**

- Ti serve la ripartizione giornaliera completa
- Monitori i costi di commissione
- Analizzi il profitto netto dopo le commissioni
- Report giornalieri di performance
- Analisi del volume

**Non usarlo quando:**

- Ti serve solo il profitto lordo (usa `get_profit()`)
- Ti servono i dettagli delle operazioni (usa `get_deals()`)
- Ti servono statistiche su più giorni (chiama più volte)

---

## 🔗 Esempi

### Esempio 1: statistiche complete di oggi

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni le statistiche di oggi
    stats = await sugar.get_daily_stats()

    # Calcola il profitto netto
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Report giornaliero del {stats.date}:")
    print(f"  Operazioni: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lots")
    print(f"  Profitto lordo: ${stats.profit:.2f}")
    print(f"  Commissione: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Profitto netto: ${net_profit:.2f}")

# Output:
# Report giornaliero del 2026-02-03:
#   Operazioni: 12
#   Volume: 1.5 lots
#   Profitto lordo: $180.50
#   Commissione: $-15.30
#   Swap: $-2.10
#   Profitto netto: $163.10
```

### Esempio 2: confrontare più giorni

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni gli ultimi 5 giorni
    print("Performance degli ultimi 5 giorni:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} operazioni, "
              f"${net:+.2f} di P&L netto")

# Output:
# Performance degli ultimi 5 giorni:
# 2026-02-03: 12 operazioni, $+163.10 di P&L netto
# 2026-02-02: 8 operazioni, $-45.20 di P&L netto
# 2026-02-01: 15 operazioni, $+220.50 di P&L netto
```

### Esempio 3: analisi dei costi

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Calcola i costi per operazione
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analisi dei costi:")
        print(f"  Commissione media per operazione: ${avg_commission:.2f}")
        print(f"  Costi di trading totali: ${total_costs:.2f}")
        print(f"  Costi in % del profitto lordo: {costs_pct:.1f}%")
```

---

## Insidie comuni

**Insidia 1: dimenticare che la commissione è negativa**
```python
stats = await sugar.get_daily_stats()

# ERRORE: la commissione è già negativa, non sottrarla di nuovo
net_profit = stats.profit - stats.commission  # SBAGLIATO!

# CORRETTO: la commissione è negativa, quindi va sommata
net_profit = stats.profit + stats.commission  # GIUSTO
```

**Insidia 2: non controllare deals_count**
```python
stats = await sugar.get_daily_stats()

# Calcolare la media senza controllare lo zero
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError se non ci sono operazioni
```

**Soluzione:** controlla sempre prima deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Insidia 3: aspettarsi che i dati storici esistano**
```python
# Chiedere una data precedente all'esistenza del conto
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Restituisce tutti zeri, non un errore
```

**Soluzione:** controlla se i dati esistono
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Nessuna operazione in questa data")
```

---

## Consigli utili

**Consiglio 1: funzione per calcolare il profitto netto**
```python
def calculate_net(stats):
    """Calcola il profitto netto da DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Profitto netto: ${net:.2f}")
```

**Consiglio 2: riepilogo settimanale**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Aggrega le statistiche settimanali."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Ottieni gli ultimi 7 giorni
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Riepilogo settimanale:")
    print(f"  Operazioni totali: {total_deals}")
    print(f"  Volume totale: {total_volume} lots")
    print(f"  Profitto netto: ${net_profit:.2f}")
```

**Consiglio 3: calcolo del profit factor**
```python
async def profit_factor():
    """Calcola il profit factor (profitto lordo / perdita lorda)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Ottieni questo mese
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("Nessuna operazione in perdita")
```

---

## 📚 Vedi anche

- [get_deals](get_deals.md) - Ottiene le operazioni storiche
- [get_profit](get_profit.md) - Ottiene il profitto lordo per un periodo
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Profitto flottante
