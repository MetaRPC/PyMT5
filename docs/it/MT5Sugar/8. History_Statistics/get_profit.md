# Ottenere il profitto storico (`get_profit`)

> **Metodo Sugar:** calcola il profitto/perdita realizzato totale per un periodo di tempo specificato.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_profit(period, from_date, to_date)`
* **Restituisce:** profitto totale come float
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Profitto/perdita realizzato totale nella valuta del conto (positivo = profitto, negativo = perdita) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera le posizioni chiuse del periodo
- Somma il campo profit di tutte le operazioni
- Restituisce il P&L realizzato totale
- Restituisce 0.0 se non ci sono operazioni

**Comportamento principale:**

- Solo posizioni chiuse (profitto realizzato)
- Include sia profitti sia perdite
- NON sottrae commissione/swap (usa `get_daily_stats` per il netto)
- Restituisce 0.0 se non ci sono operazioni (non None)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_profit()
    ↓ chiama
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ somma order.profit per tutte le operazioni
    ↓ restituisce il totale
```

**Catena di chiamate:**

1. Sugar chiama get_deals() per recuperare le posizioni
2. Sugar somma il campo order.profit di tutte le posizioni
3. Restituisce la somma totale

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Chiama get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Metodi di comodità

Tutti questi metodi chiamano internamente `get_profit()` con periodi diversi:

```python
# Profitto di oggi
profit = await sugar.get_profit_today()
# Equivalente a: await sugar.get_profit(Period.TODAY)

# Profitto di questa settimana (da lunedì a oggi)
profit = await sugar.get_profit_this_week()
# Equivalente a: await sugar.get_profit(Period.THIS_WEEK)

# Profitto di questo mese
profit = await sugar.get_profit_this_month()
# Equivalente a: await sugar.get_profit(Period.THIS_MONTH)

# Intervallo di date personalizzato
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quando usarlo

**Usa `get_profit()` quando:**

- Controllo rapido del profitto per un periodo
- Monitoraggio della performance giornaliera/settimanale/mensile
- Confronto della redditività tra periodi
- Report di performance

**Non usarlo quando:**

- Ti servono i dettagli delle operazioni (usa `get_deals()`)
- Ti serve la ripartizione di commissione/swap (usa `get_daily_stats()`)
- Ti serve il profitto flottante (usa `get_total_profit()`)

---

## 🔗 Esempi

### Esempio 1: performance di oggi

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni il profitto di oggi
    profit = await sugar.get_profit(Period.TODAY)
    # Oppure: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Profitto di oggi: ${profit:.2f}")
    elif profit < 0:
        print(f"Perdita di oggi: ${abs(profit):.2f}")
    else:
        print("Breakeven o nessuna operazione oggi")

# Output:
# Profitto di oggi: $125.50
```

### Esempio 2: monitoraggio dei progressi settimanali

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni il profitto di questa settimana
    weekly = await sugar.get_profit_this_week()

    # Ottieni il saldo per calcolare la percentuale
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Performance di questa settimana:")
    print(f"  Profitto: ${weekly:.2f}")
    print(f"  Rendimento: {weekly_pct:+.2f}%")
```

### Esempio 3: confronto mensile

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Confronta gli ultimi 3 mesi
    months = [
        ("Gennaio", date(2024, 1, 1), date(2024, 1, 31)),
        ("Febbraio", date(2024, 2, 1), date(2024, 2, 29)),
        ("Marzo", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Performance mensile:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Performance mensile:
#   Gennaio: $+250.30
#   Febbraio: $-45.20
#   Marzo: $+180.50
```

---

## Insidie comuni

**Insidia 1: confondere con il profitto flottante**
```python
# get_profit() = profitto REALIZZATO (posizioni chiuse)
realized = await sugar.get_profit_today()

# get_total_profit() = profitto FLOTTANTE (posizioni aperte)
floating = await sugar.get_total_profit()

# Sono diversi!
print(f"Realizzato: ${realized:.2f}")
print(f"Flottante: ${floating:.2f}")
```

**Insidia 2: aspettarsi None invece di 0**
```python
# Restituisce 0.0 se non ci sono operazioni, non None
profit = await sugar.get_profit_today()

if profit:  # 0.0 è falsy, ma valido
    print("C'è stato un profitto/perdita")
```

**Soluzione:** confronta esplicitamente
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profitto: ${profit:.2f}")
elif profit < 0:
    print(f"Perdita: ${abs(profit):.2f}")
else:
    print("Nessuna operazione o breakeven")
```

**Insidia 3: non considerare commissione/swap**
```python
# get_profit() somma solo il campo order.profit
# Non sottrae commissione e swap separatamente
profit = await sugar.get_profit_today()
# Questo è il profitto lordo, non netto
```

**Soluzione:** usa get_daily_stats per la ripartizione
```python
stats = await sugar.get_daily_stats()
print(f"Profitto lordo: ${stats.total_profit:.2f}")
print(f"Commissione: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Profitto netto: ${stats.net_profit:.2f}")
```

---

## Consigli utili

**Consiglio 1: target di profitto giornaliero**
```python
# Imposta un target di profitto giornaliero
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Target raggiunto: ${profit:.2f}")

    # Interrompi il trading per la giornata
    await sugar.close_all_positions()
```

**Consiglio 2: confronta oggi con ieri**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Oggi: ${today:.2f}")
print(f"Ieri: ${yesterday:.2f}")
print(f"Variazione: ${change:+.2f}")
```

**Consiglio 3: profitto per giorno della settimana**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calcola il profitto medio per giorno della settimana."""
    from collections import defaultdict

    # Ottieni i dati dell'ultimo mese
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Lun, 6=Dom
        by_weekday[weekday].append(deal.profit)

    days = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} media")
```

---

## 📚 Vedi anche

- [get_deals](get_deals.md) - Ottiene le operazioni storiche (posizioni)
- [get_daily_stats](get_daily_stats.md) - Statistiche giornaliere complete con commissione/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Profitto flottante (posizioni aperte)