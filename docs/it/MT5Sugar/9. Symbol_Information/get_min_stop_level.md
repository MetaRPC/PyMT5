# Ottenere il livello di stop minimo (`get_min_stop_level`)

> **Metodo Sugar:** restituisce la distanza minima consentita per Stop Loss e Take Profit in points.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_min_stop_level(symbol)`
* **Restituisce:** livello di stop minimo in points (intero)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Livello di stop minimo in points (0 significa nessuna restrizione) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Ottiene la distanza minima consentita tra il prezzo e SL/TP
- Restituisce il valore in points (non in pips)
- Usato per validare il posizionamento di SL/TP
- Restrizione definita dal broker

**Comportamento principale:**

- Restituisce 0 se non c'è una restrizione minima
- Il valore è in points (EURUSD: 1 point = 0.00001)
- Lo stesso minimo vale sia per SL sia per TP
- Misurato dal prezzo corrente, non dal prezzo di apertura
- Violarlo causa il rifiuto dell'operazione

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_min_stop_level()
    ↓ chiama
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ chiama
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ terminale MT5
    ↓ restituisce il livello di stop minimo
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_integer() con la proprietà SYMBOL_TRADE_STOPS_LEVEL
2. Service inoltra a Account.symbol_info_integer()
3. Account invia la richiesta gRPC con l'enum della proprietà
4. Il terminale recupera il livello di stop minimo per il simbolo
5. Restituisce il valore intero in points

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quando usarlo

**Usa `get_min_stop_level()` quando:**

- Validi SL/TP prima della creazione dell'ordine
- Calcoli distanze SL/TP sicure
- Crei logica di validazione degli ordini
- Prevenzione degli errori nel trading automatico
- Adatti SL/TP ai requisiti del broker

**Non usarlo quando:**

- Il broker non ha restrizioni (restituisce comunque 0)
- Conosci già il livello minimo
- Non usi SL/TP negli ordini
- Esegui solo ordini a mercato senza SL/TP

---

## 🔗 Esempi

### Esempio 1: controllare il livello di stop minimo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ottieni il livello di stop minimo
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: Nessuna restrizione sul livello di stop minimo")
    else:
        print(f"{symbol}: Livello di stop minimo = {min_level} points")

        # Ottieni le info del simbolo per convertire i points in prezzo
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Distanza minima SL/TP: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Livello di stop minimo = 20 points
# Distanza minima SL/TP: 0.00020
```

### Esempio 2: validare SL/TP prima dell'ordine

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ottieni il prezzo corrente e il livello minimo
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL desiderato a 10 points dal prezzo
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Valida
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERRORE: SL troppo vicino al prezzo")
        print(f"Desiderato: {desired_sl_points} points")
        print(f"Minimo: {min_level} points")

        # Adatta al minimo
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL adattato: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Validazione SL superata")

        # Sicuro creare l'ordine
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERRORE: SL troppo vicino al prezzo
# Desiderato: 10 points
# Minimo: 20 points
# SL adattato: 1.08412
```

### Esempio 3: calcolatore SL/TP sicuro

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Ottieni i requisiti
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # L'utente vuole SL/TP di 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Confronta con il minimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adattato da {desired_pips} a {actual_points/10} pips (minimo del broker)")

    # Calcola SL/TP per un ordine BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Ingresso: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Crea l'ordine
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ordine creato: {ticket}")
```

---

## Insidie comuni

**Insidia 1: confondere points e pips**
```python
# ERRORE: min_level è in points, non in pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Restituisce 20 (points), non 2 (pips)

# Impostare SL a 20 pips invece di 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # SBAGLIATO! Troppo lontano
```

**Soluzione:** usa direttamente i points
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Corretto: min_level è già in points
sl = bid - (min_level * info.point)
```

**Insidia 2: non controllare lo zero**
```python
# Supporre che il minimo esista sempre
min_level = await sugar.get_min_stop_level("EURUSD")

# Se restituisce 0, non è richiesto alcun minimo
# La tua logica di validazione potrebbe fallire
if desired_points < min_level:  # Sempre False se min_level=0
    print("Troppo vicino")
```

**Soluzione:** controlla esplicitamente lo zero
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Troppo vicino, il minimo è {min_level} points")
```

**Insidia 3: usare il prezzo di apertura invece del prezzo corrente**
```python
# ERRORE: il minimo parte dal prezzo CORRENTE, non dal prezzo di apertura
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Se il prezzo corrente si è mosso, questo SL potrebbe violare il minimo
```

**Soluzione:** usa sempre il prezzo di mercato corrente
```python
# Per una posizione BUY (controlla rispetto al BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Per una posizione SELL (controlla rispetto all'ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Consigli utili

**Consiglio 1: funzione di validazione SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Valida che SL/TP rispettino il requisito di distanza minima."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Nessuna restrizione

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Controlla SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL troppo vicino: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Controlla TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP troppo vicino: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Utilizzo
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Consiglio 2: adatta automaticamente al minimo**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Assicura che SL/TP rispetti il requisito minimo."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Usa il maggiore tra il desiderato e il minimo
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adattato da {desired_points} a {actual_points} points (minimo del broker)")

    return actual_points

# Utilizzo
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Consiglio 3: funzione per convertire points in prezzo**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calcola i prezzi SL/TP garantendo la distanza minima."""
    # Ottieni il minimo e adatta
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Utilizzo
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Ingresso: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Vedi anche

- [get_symbol_info](get_symbol_info.md) - Ottiene i parametri del simbolo, incluso il valore del point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Apre un BUY con SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifica SL/TP su una posizione
