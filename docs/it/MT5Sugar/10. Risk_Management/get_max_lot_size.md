# Ottenere la dimensione massima del lot (`get_max_lot_size`)

> **Metodo Sugar:** restituisce la dimensione massima consentita per la posizione di un simbolo di trading.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_max_lot_size(symbol)`
* **Restituisce:** volume massimo in lots (float)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | Volume massimo in lots (es. 100.0 per la maggior parte delle coppie forex) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera la dimensione massima del lot consentita dal broker
- Vincolo specifico del simbolo
- Essenziale per la validazione del volume
- Parte dei parametri di trading del simbolo

**Comportamento principale:**

- Restituisce il massimo definito dal broker
- Tipicamente 100.0 lots per le major forex
- Può variare in base al tipo di simbolo
- Superare questo limite causa il rifiuto dell'ordine
- Uguale a SymbolInfo.volume_max

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_max_lot_size()
    ↓ chiama
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ chiama
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ terminale MT5
    ↓ restituisce il volume massimo
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_double() con la proprietà SYMBOL_VOLUME_MAX
2. Service inoltra a Account.symbol_info_double()
3. Account invia la richiesta gRPC con l'enum della proprietà
4. Il terminale recupera il volume massimo per il simbolo
5. Restituisce un valore float (lots massimi)

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Quando usarlo

**Usa `get_max_lot_size()` quando:**

- Validi dimensioni di posizione grandi
- Crei validatori della dimensione della posizione
- Controlli i limiti di trading
- Limiti i volumi calcolati
- Crei sistemi di gestione del rischio

**Non usarlo quando:**

- Hai già SymbolInfo (usa info.volume_max)
- Operi con posizioni piccole (improbabile raggiungere il limite)
- Il massimo è fisso e noto
- Non validi i volumi

---

## 🔗 Esempi

### Esempio 1: controllare la dimensione massima del lot

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Dimensioni massime del lot:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Dimensioni massime del lot:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### Esempio 2: validare il volume prima di operare

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Troppo grande

    # Ottieni il massimo
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERRORE: {desired_volume} lots supera il massimo di {max_volume}")
        print(f"Riduco al massimo: {max_volume}")
        desired_volume = max_volume

    # Ora è sicuro operare
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ordine creato: {ticket} ({desired_volume} lots)")

# Output:
# ERRORE: 150.0 lots supera il massimo di 100.0
# Riduco al massimo: 100.0
# Ordine creato: 123456789 (100.0 lots)
```

### Esempio 3: limitare il volume calcolato

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Calcola la dimensione della posizione in base al rischio
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Rischio alto
        sl_pips=10  # SL stretto
    )

    print(f"Volume calcolato: {calculated_volume} lots")

    # Ottieni i limiti
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Limita all'intervallo
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume limitato a: {final_volume} lots")

    # Opera con un volume sicuro
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ordine creato: {ticket}")

# Output:
# Volume calcolato: 200.0 lots
# Volume limitato a: 100.0 lots
# Ordine creato: 123456789
```

---

## Insidie comuni

**Insidia 1: supporre lo stesso massimo per tutti i simboli**
```python
# ERRORE: il massimo varia da simbolo a simbolo
max_forex = 100.0  # Fisso per il forex

# Le crypto potrebbero avere un massimo diverso
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Potrebbe fallire
```

**Soluzione:** recupera sempre dinamicamente
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Insidia 2: non controllare anche il minimo**
```python
# Controllare solo il massimo
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Ma il minimo potrebbe essere 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Fallisce
```

**Soluzione:** controlla sia il minimo sia il massimo
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Insidia 3: superare per un piccolo errore di arrotondamento**
```python
# Il calcolo potrebbe superare leggermente a causa del floating point
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# Il confronto rigoroso fallisce
if calculated > max_vol:
    # Arrotonda per difetto inutilmente
```

**Soluzione:** arrotonda prima al volume step
```python
info = await sugar.get_symbol_info("EURUSD")

# Arrotonda allo step
volume = round(calculated / info.volume_step) * info.volume_step

# Poi limita
volume = min(volume, info.volume_max)
```

---

## Consigli utili

**Consiglio 1: funzione di validazione del volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Valida e adatta il volume ai vincoli."""
    info = await sugar.get_symbol_info(symbol)

    # Arrotonda allo step
    volume = round(volume / info.volume_step) * info.volume_step

    # Limita all'intervallo
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Utilizzo
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Adattato da {desired} a {safe_volume}")
```

**Consiglio 2: ottieni tutti i vincoli di volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Ottieni tutti i vincoli relativi al volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Utilizzo
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Intervallo di volume: {constraints['range']}")
print(f"Step: {constraints['step']}")
print(f"Valori possibili: {constraints['step_count']}")

# Output:
# Intervallo di volume: 0.01 - 100.0
# Step: 0.01
# Valori possibili: 9991
```

**Consiglio 3: calcolatore di volume sicuro**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calcola il volume garantendo tutti i vincoli."""
    info = await sugar.get_symbol_info(symbol)

    # Arrotonda allo step
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Limita all'intervallo
    if volume < info.volume_min:
        print(f"Volume {desired_volume} sotto il minimo {info.volume_min}, uso il minimo")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} sopra il massimo {info.volume_max}, uso il massimo")
        volume = info.volume_max

    # Validazione finale
    if volume != desired_volume:
        print(f"Volume adattato: {desired_volume} → {volume}")

    return volume

# Utilizzo
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 sopra il massimo 100.0, uso il massimo
# Output: Volume adattato: 150.0 → 100.0
```

---

## 📚 Vedi anche

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Ottiene le informazioni complete del simbolo (incluso volume_max)
- [calculate_position_size](calculate_position_size.md) - Calcola la dimensione della posizione in base al rischio
- [can_open_position](can_open_position.md) - Valida se una posizione può essere aperta
