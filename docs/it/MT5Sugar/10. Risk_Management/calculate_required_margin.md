# Calcolare il margine richiesto (`calculate_required_margin`)

> **Metodo Sugar:** calcola il margine richiesto per aprire una posizione con i parametri specificati.

**Informazioni sull'API:**

* **Metodo:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Restituisce:** margine richiesto nella valuta del conto (float)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |
| `volume` | `float` | Sì | - | Volume della posizione in lots |
| `order_type` | `Optional[int]` | No | `None` | Enum del tipo di ordine (predefinito BUY) |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `float` | Margine richiesto nella valuta del conto (es. USD) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Calcola il margine necessario per aprire una posizione
- Usa il calcolo del margine integrato di MT5
- Tiene conto della leva e delle specifiche del simbolo
- Restituisce l'importo nella valuta del conto

**Comportamento principale:**

- Usa l'ordine BUY per impostazione predefinita se il tipo non è specificato
- Usa il prezzo di mercato corrente (ASK per BUY, BID per SELL)
- Calcolo: `margin = (volume × contract_size × price) / leverage`
- Bypassa il livello Service, chiama direttamente Account
- Restituisce il requisito di margine effettivo da MT5

**Formula:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Cosa succede internamente

```
MT5Sugar.calculate_required_margin()
    ↓ chiama
MT5Service.get_symbol_tick(symbol)
    ↓ crea OrderCalcMarginRequest
    ↓ chiama
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ il terminale MT5 calcola il margine
    ↓ restituisce result.margin
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_tick() per il prezzo corrente
2. Sugar determina il prezzo in base a order_type (ASK per BUY, BID per SELL)
3. Sugar crea OrderCalcMarginRequest con symbol, type, volume, price
4. Sugar ottiene l'istanza Account da Service
5. Sugar chiama direttamente Account.order_calc_margin()
6. Account invia la richiesta gRPC di calcolo del margine
7. Il terminale calcola il requisito di margine esatto
8. Restituisce il valore del margine come float

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Quando usarlo

**Usa `calculate_required_margin()` quando:**

- Controlli se il margine è sufficiente prima di operare
- Calcoli la dimensione massima della posizione sostenibile
- Calcoli di gestione del rischio
- Validazione prima dell'operazione
- Monitoraggio del margin level

**Non usarlo quando:**

- Non ti serve il margine esatto (usa una stima)
- Conosci già il margine approssimativo
- Non sei limitato dal margine
- Le prestazioni sono critiche

---

## 🔗 Esempi

### Esempio 1: controllare il margine prima di operare

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Calcola il margine richiesto
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Ottieni il margine disponibile
    free_margin = await sugar.get_free_margin()

    print(f"Margine richiesto: ${margin_needed:.2f}")
    print(f"Margine disponibile: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margine sufficiente - apertura posizione")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordine aperto: {ticket}")
    else:
        print("Margine insufficiente")
        shortage = margin_needed - free_margin
        print(f"Mancano: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Margine sufficiente - apertura posizione
# Ordine aperto: 123456789
```

### Esempio 2: calcolare il volume massimo sostenibile

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ottieni il margine disponibile
    free_margin = await sugar.get_free_margin()

    print(f"Margine disponibile: ${free_margin:.2f}")

    # Ricerca binaria del volume massimo
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arrotonda allo step del simbolo
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume massimo sostenibile: {best_volume} lots")
    print(f"Margine richiesto: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Volume massimo sostenibile: 4.61 lots
# Margin required: $4998.23
```

### Esempio 3: confrontare il margine per simboli diversi

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margine richiesto per {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Ottieni il margine disponibile
    free_margin = await sugar.get_free_margin()
    print(f"\nMargine disponibile: ${free_margin:.2f}")

    # Trova il simbolo più economico
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nPiù economico da operare: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margine richiesto per 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Più economico da operare: EURUSD ($1084.32)
```

---

## Insidie comuni

**Insidia 1: non considerare le posizioni esistenti**
```python
# ERRORE: il margine libero tiene già conto delle posizioni aperte
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Questo è corretto - free_margin è già ridotto dalle posizioni aperte
if margin_needed <= free_margin:
    # Sicuro aprire
```

**Insidia 2: usare un vecchio calcolo del margine**
```python
# ERRORE: il prezzo cambia, il margine cambia
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Il calcolo del margine è ora obsoleto
if margin <= free_margin:  # Vecchio valore del margine
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Soluzione:** calcola subito prima di operare
```python
# Calcola il margine aggiornato subito prima dell'operazione
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Esegui subito
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Insidia 3: ignorare il parametro order_type**
```python
# Nella maggior parte dei casi, il margine BUY/SELL è lo stesso
# Ma alcuni simboli potrebbero avere differenze di margine direzionali

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Predefinito BUY
```

**Soluzione:** specifica il tipo di ordine se necessario
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Per BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Per SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Consigli utili

**Consiglio 1: funzione per controllare il margine**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Controlla se il margine è sufficiente per la posizione."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Margine insufficiente: servono ${margin_needed:.2f}, "
            f"disponibili ${free_margin:.2f}, mancano ${shortage:.2f}"
        )

    return True

# Utilizzo
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Impossibile aprire: {e}")
```

**Consiglio 2: calcola il margin level dopo l'operazione**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Mostra come cambierebbe il margin level dopo l'operazione."""
    # Stato corrente
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Calcola il margine aggiuntivo necessario
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Stato simulato dopo l'operazione
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Stato corrente:")
    print(f"  Margine: ${margin:.2f}")
    print(f"  Margine libero: ${free_margin:.2f}")
    print(f"  Livello di margine: {margin_level:.2f}%")

    print(f"\nDopo aver aperto {volume} lots di {symbol}:")
    print(f"  Margine: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Margine libero: ${new_free_margin:.2f}")
    print(f"  Livello di margine: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nATTENZIONE: il livello di margine scenderebbe sotto il 100%!")

# Utilizzo
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Consiglio 3: trova il volume ottimale per un margin level target**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calcola il volume che mantiene il margin level target."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Calcola il margine aggiuntivo massimo consentito
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Già sotto il livello di margine target")
        return 0.0

    # Ricerca binaria del volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arrotonda allo step del simbolo
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Utilizzo
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume sicuro per mantenere il livello di margine al 200%: {volume} lots")
```

---

## 📚 Vedi anche

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Ottiene il margine disponibile
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Ottiene la percentuale di margin level
- [can_open_position](can_open_position.md) - Valida se una posizione può essere aperta
- [calculate_position_size](calculate_position_size.md) - Calcola la dimensione della posizione in base al rischio
