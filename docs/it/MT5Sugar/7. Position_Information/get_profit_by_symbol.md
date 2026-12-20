# Ottenere il profitto per simbolo (`get_profit_by_symbol`)

> **Metodo Sugar:** restituisce il profitto/perdita non realizzato totale di un simbolo specifico.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_profit_by_symbol(symbol)`
* **Restituisce:** P&L flottante totale del simbolo come float
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `float` | P&L flottante totale del simbolo nella valuta del conto (positivo = profitto, negativo = perdita) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Somma il profitto/perdita di tutte le posizioni del simbolo specificato
- Restituisce il P&L non realizzato totale di quel simbolo
- Restituisce 0.0 se non ci sono posizioni per il simbolo
- Calcolato nella valuta del conto

**Comportamento principale:**

- La corrispondenza del simbolo distingue maiuscole e minuscole
- Include sia le posizioni BUY sia quelle SELL
- Restituisce 0.0 se non ci sono posizioni corrispondenti
- Solo P&L flottante (non realizzato)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_profit_by_symbol()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra per simbolo
    ↓ somma pos.profit dove pos.symbol == symbol
    ↓ restituisce il totale
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Sugar filtra position_infos per simbolo
3. Somma pos.profit per le posizioni corrispondenti
4. Restituisce la somma totale (0.0 se non ci sono corrispondenze)

**File correlati:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `get_profit_by_symbol()` quando:**

- Monitori la performance di un simbolo specifico
- Gestione del rischio basata sul simbolo
- Confronti la redditività tra i simboli
- Strategie focalizzate su un simbolo

**Non usarlo quando:**

- Ti serve il profitto totale di tutti i simboli (usa `get_total_profit()`)
- Ti serve il profitto di una posizione specifica (usa position.profit)
- Ti serve il profitto realizzato (usa i metodi della cronologia)

---

## 🔗 Esempi

### Esempio 1: P&L base per simbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni il profitto per EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Profitto EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Perdita EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD a breakeven o nessuna posizione")
```

### Esempio 2: confrontare la performance dei simboli

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Performance dei simboli:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profitto" if profit > 0 else "perdita"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: nessuna posizione")
```

### Esempio 3: Stop Loss per simbolo

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Chiudi EURUSD se la perdita supera $50

    # Apri posizioni EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Monitoraggio di {symbol} per perdita massima ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol} P&L: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Perdita massima raggiunta, chiusura di tutte le posizioni {symbol}")

            # Chiudi tutte le posizioni del simbolo
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Chiuse {closed} posizioni {symbol}")
            break

        await asyncio.sleep(5)
```

---

## Insidie comuni

**Insidia 1: simbolo sensibile a maiuscole/minuscole**
```python
# ERRORE: le maiuscole/minuscole del simbolo contano
profit = await sugar.get_profit_by_symbol("eurusd")
# Restituisce 0.0 se le posizioni sono "EURUSD"
```

**Soluzione:** usa i simboli in maiuscolo
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Insidia 2: aspettarsi None invece di 0**
```python
# Restituisce 0.0 se non ci sono posizioni, non None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 è falsy
    print("C'è un profitto/perdita")
```

**Soluzione:** confronta esplicitamente
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD P&L: ${profit:.2f}")
else:
    print("EURUSD flat o nessuna posizione")
```

**Insidia 3: non controllare se esistono posizioni**
```python
# Ottenere il profitto di un simbolo senza posizioni
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Restituisce 0.0, non si può distinguere tra:
# 1. Nessuna posizione
# 2. Posizioni a breakeven
```

**Soluzione:** controlla prima il conteggio delle posizioni
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posizioni: ${profit:.2f}")
else:
    print("Nessuna posizione XAUUSD")
```

---

## Consigli utili

**Consiglio 1: trova il simbolo migliore/peggiore**
```python
# Ottieni tutti i simboli operati
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Trova il migliore
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Migliore: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Peggiore: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Consiglio 2: esposizione del simbolo con P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Ottieni informazioni complete sull'esposizione del simbolo."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Utilizzo
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Consiglio 3: chiudi il simbolo se in perdita**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Chiudi le posizioni dei simboli con perdita > soglia."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Chiuse {closed} posizioni {symbol} (perdita: ${profit:.2f})")
```

---

## 📚 Vedi anche

- [get_total_profit](get_total_profit.md) - Profitto totale di tutti i simboli
- [get_positions_by_symbol](get_positions_by_symbol.md) - Ottiene le posizioni di un simbolo
- [count_open_positions](count_open_positions.md) - Conta per simbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Chiude tutte quelle di un simbolo
