# Ottenere il profitto flottante totale (`get_total_profit`)

> **Metodo Sugar:** restituisce il profitto/perdita non realizzato totale di tutte le posizioni aperte.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_total_profit()`
* **Restituisce:** P&L flottante totale come float
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Parametri di ingresso

Nessuno

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `float` | Profitto/perdita flottante totale nella valuta del conto (positivo = profitto, negativo = perdita) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Somma il profitto/perdita di tutte le posizioni aperte
- Restituisce il P&L non realizzato totale
- Restituisce 0.0 se non ci sono posizioni
- Calcolato nella valuta del conto (USD, EUR, ecc.)

**Comportamento principale:**

- Include TUTTE le posizioni aperte
- Positivo = profitto totale
- Negativo = perdita totale
- Restituisce 0.0 se non ci sono posizioni (non None)
- Solo P&L flottante (non realizzato)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_total_profit()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ somma tutti i valori pos.profit
    ↓ restituisce il totale
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Sugar itera su position_infos
3. Somma pos.profit per ogni posizione
4. Restituisce la somma totale

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `get_total_profit()` quando:**

- Monitori la performance complessiva del conto
- Gestione del rischio (chiudi tutto se la perdita è troppo alta)
- Monitoraggio giornaliero di profitti/perdite
- Limiti di P&L a livello di tutto il conto

**Non usarlo quando:**

- Ti serve il profitto di un simbolo specifico (usa `get_profit_by_symbol()`)
- Ti serve il profitto realizzato (usa i metodi della cronologia)
- Ti serve la proprietà del profitto flottante (usa `get_floating_profit()`)

---

## 🔗 Esempi

### Esempio 1: controllo base del P&L

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni il profitto totale
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Profitto totale: ${total:.2f}")
    elif total < 0:
        print(f"Perdita totale: ${abs(total):.2f}")
    else:
        print("Breakeven o nessuna posizione")
```

### Esempio 2: Stop Loss di tutte le posizioni

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Chiudi tutte se la perdita supera $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L attuale: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Perdita massima raggiunta (${total_profit:.2f}), chiusura di tutte le posizioni")
            closed = await sugar.close_all_positions()
            print(f"Chiuse {closed} posizioni")
            break

        await asyncio.sleep(5)
```

### Esempio 3: target di profitto

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Apri più posizioni
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Monitoraggio per ${target_profit} di profitto totale...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Target raggiunto: ${total:.2f}")

            # Chiudi tutte e blocca il profitto
            await sugar.close_all_positions()
            break

        print(f"Attuale: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Insidie comuni

**Insidia 1: confondere con la proprietà floating_profit**
```python
# Fanno la stessa cosa, ma con sintassi diversa
total1 = await sugar.get_total_profit()      # Metodo
total2 = await sugar.get_floating_profit()   # Anche metodo (Account_Properties)

# Usa get_floating_profit() del gruppo Account_Properties
```

**Insidia 2: aspettarsi None invece di 0**
```python
# Restituisce 0.0 se non ci sono posizioni, non None
profit = await sugar.get_total_profit()

if profit:  # 0.0 è falsy, ma valido
    print("C'è un profitto/perdita")
```

**Soluzione:** confronta esplicitamente
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
else:
    print("Nessun P&L o nessuna posizione")
```

**Insidia 3: usarlo per il profitto realizzato**
```python
# ERRORE: get_total_profit() mostra solo le posizioni APERTE
# Il profitto delle posizioni chiuse non è incluso
profit = await sugar.get_total_profit()
# Questo è solo il profitto flottante (non realizzato)
```

**Soluzione:** usa i metodi della cronologia per il profitto realizzato
```python
# Profitto flottante (posizioni aperte)
floating = await sugar.get_total_profit()

# Profitto realizzato (chiuse oggi)
# realized = await sugar.get_profit_today()

print(f"Flottante: ${floating:.2f}")
# print(f"Realizzato: ${realized:.2f}")
```

---

## Consigli utili

**Consiglio 1: calcola la percentuale di profitto**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L flottante: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Consiglio 2: confronta con il margine utilizzato**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Rendimento sul margine: {return_on_margin:+.2f}%")
```

**Consiglio 3: registra le variazioni di profitto**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Registra se la variazione >= $1
            print(f"P&L cambiato: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Vedi anche

- [get_profit_by_symbol](get_profit_by_symbol.md) - Profitto per un simbolo specifico
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - Equivalente a get_total_profit
- [get_open_positions](get_open_positions.md) - Ottiene tutte le posizioni
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Chiude tutte