# Ottenere le informazioni del simbolo (`get_symbol_info`)

> **Metodo Sugar:** restituisce i parametri di trading completi di un simbolo.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_symbol_info(symbol)`
* **Restituisce:** dataclass `SymbolInfo` con i parametri di trading
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |

---

## Valore restituito

Dataclass `SymbolInfo` con i seguenti campi:

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| `name` | `str` | Nome del simbolo |
| `bid` | `float` | Prezzo BID corrente |
| `ask` | `float` | Prezzo ASK corrente |
| `spread` | `int` | Spread corrente in points |
| `digits` | `int` | Cifre decimali nel prezzo |
| `point` | `float` | Variazione di prezzo minima (0.00001 per EURUSD) |
| `volume_min` | `float` | Volume minimo in lots |
| `volume_max` | `float` | Volume massimo in lots |
| `volume_step` | `float` | Step di volume (es. 0.01) |
| `contract_size` | `float` | Dimensione del contratto (100.000 per il forex standard) |

**Solleva:**

- `ValueError` se il simbolo non viene trovato

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera i parametri completi del simbolo in una sola chiamata
- Restituisce un oggetto SymbolInfo strutturato
- Più efficiente di più chiamate separate
- Include i prezzi correnti e i vincoli di trading

**Comportamento principale:**

- Solleva ValueError se il simbolo non esiste
- Restituisce i prezzi correnti (bid/ask)
- Include i vincoli di volume per la validazione
- Dimensione del contratto per i calcoli di margine/pip

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_symbol_info()
    ↓ chiama
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ chiama
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminale MT5
    ↓ estrae 10 campi chiave in SymbolInfo
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_params_many() con il filtro del simbolo
2. Service inoltra a Account.symbol_params_many()
3. Account invia la richiesta gRPC al terminale
4. Sugar estrae 10 campi chiave da SymbolParams
5. Restituisce la dataclass SymbolInfo

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- Dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quando usarlo

**Usa `get_symbol_info()` quando:**

- Ti servono più parametri del simbolo
- Validi il volume prima di operare
- Calcoli i valori dei pip
- Formatti i prezzi con le cifre corrette
- Controlli i vincoli di trading

**Non usarlo quando:**

- Ti serve solo il prezzo corrente (usa `get_bid()`/`get_ask()`)
- Ti serve un solo parametro (usa i metodi specifici)
- Ti servono tutti i simboli (usa `get_all_symbols()`)

---

## 🔗 Esempi

### Esempio 1: informazioni base del simbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni le informazioni EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Simbolo: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Cifre: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Limiti di volume: {info.volume_min} - {info.volume_max}")
    print(f"Step di volume: {info.volume_step}")
    print(f"Dimensione del contratto: {info.contract_size}")

# Output:
# Simbolo: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Cifre: 5
# Point: 0.00001
# Limiti di volume: 0.01 - 100.0
# Step di volume: 0.01
# Dimensione del contratto: 100000.0
```

### Esempio 2: validazione del volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Ottieni le info del simbolo
    info = await sugar.get_symbol_info(symbol)

    # Valida il volume
    if desired_volume < info.volume_min:
        print(f"Volume troppo piccolo (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume troppo grande (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Arrotonda allo step più vicino
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume adattato: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Ora è sicuro operare
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Esempio 3: calcolare il valore del pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Calcola il valore del pip per 1 lot
    # Per il forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"Valore del pip {symbol} (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Dimensione del contratto: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Per 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# Valore del pip EURUSD (1 lot):
#   Point: 1e-05
#   Dimensione del contratto: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Insidie comuni

**Insidia 1: non gestire ValueError**
```python
# ERRORE: il simbolo non esiste
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Soluzione:** usa try-except o controlla prima
```python
# Controlla prima se esiste
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Insidia 2: usare prezzi obsoleti**
```python
# I prezzi in SymbolInfo sono un'istantanea
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid e info.ask ora hanno 60 secondi!
```

**Soluzione:** aggiorna le info o usa get_bid()/get_ask()
```python
# Per il prezzo corrente, usa i metodi dedicati
current_bid = await sugar.get_bid("EURUSD")

# Oppure aggiorna le info del simbolo
info = await sugar.get_symbol_info("EURUSD")
```

**Insidia 3: confondere point e pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = variazione di prezzo minima (0.00001)
# Pip = 10 points (0.0001)

# Calcola i pips dai points
spread_pips = info.spread / 10  # Converti i points in pips
```

---

## Consigli utili

**Consiglio 1: formatta i prezzi correttamente**
```python
info = await sugar.get_symbol_info("EURUSD")

# Usa digits per la formattazione
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Prezzo: {formatted}")  # 1.08432 (5 decimali)
```

**Consiglio 2: valida e adatta il volume**
```python
def adjust_volume(desired, info):
    """Adatta il volume ai vincoli del simbolo."""
    # Limita a min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Arrotonda allo step
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Consiglio 3: metti in cache le info del simbolo**
```python
# Metti in cache i simboli usati di frequente
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Ottieni le info del simbolo con cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Usa le info in cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Vedi anche

- [get_all_symbols](get_all_symbols.md) - Elenca tutti i simboli disponibili
- [is_symbol_available](is_symbol_available.md) - Controlla se un simbolo esiste
- [get_symbol_digits](get_symbol_digits.md) - Ottiene solo i decimali
- [get_min_stop_level](get_min_stop_level.md) - Ottiene la distanza minima SL/TP
