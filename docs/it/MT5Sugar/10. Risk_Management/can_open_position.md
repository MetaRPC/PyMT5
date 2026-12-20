# Verificare se una posizione può essere aperta (`can_open_position`)

> **Metodo Sugar:** verifica se una posizione può essere aperta con i parametri specificati.

**Informazioni sull'API:**

* **Metodo:** `sugar.can_open_position(symbol, volume)`
* **Restituisce:** tupla di (can_open: bool, reason: str)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading (es. "EURUSD") |
| `volume` | `float` | Sì | - | Volume della posizione in lots |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `Tuple[bool, str]` | Primo elemento: True se può aprire, False in caso contrario. Secondo elemento: stringa del motivo ("OK" o descrizione dell'errore) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Valida l'ordine prima della creazione effettiva
- Controlla i requisiti di margine
- Controlla la disponibilità del simbolo
- Controlla i vincoli di volume
- Restituisce il risultato della validazione con il motivo

**Comportamento principale:**

- Simula un ordine BUY al prezzo ASK corrente
- NON crea effettivamente l'ordine
- Usa la funzione order_check di MT5
- Restituisce una tupla (success, message)
- Codice di ritorno 0 = OK
- Codice diverso da zero = validazione fallita

---

## ⚡ Cosa succede internamente

```
MT5Sugar.can_open_position()
    ↓ chiama
MT5Service.get_symbol_tick(symbol)
    ↓ crea MrpcMqlTradeRequest (BUY all'ASK)
    ↓ incapsula in OrderCheckRequest
    ↓ chiama
MT5Service.check_order(request)
    ↓ chiama
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ il terminale MT5 valida l'ordine
    ↓ restituisce (returned_code, comment)
```

**Catena di chiamate:**

1. Sugar chiama Service.get_symbol_tick() per il prezzo corrente
2. Sugar crea MrpcMqlTradeRequest con un ordine BUY
3. Sugar incapsula la richiesta in OrderCheckRequest
4. Sugar chiama Service.check_order()
5. Service inoltra a Account.order_check()
6. Account invia la richiesta gRPC di controllo dell'ordine
7. Il terminale valida i parametri dell'ordine
8. Restituisce il risultato con codice e commento
9. Sugar restituisce una tupla (success: bool, reason: str)

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Quando usarlo

**Usa `can_open_position()` quando:**
- Validi gli ordini prima della creazione
- Controlli la disponibilità del margine
- Controlli preliminari nei sistemi di trading
- Prevenzione degli errori
- Crei applicazioni di trading sicure

**Non usarlo quando:**
- Sei già sicuro che l'ordine andrà a buon fine
- Le prestazioni sono critiche (aggiunge una chiamata extra)
- La validazione dell'ordine è ridondante
- Fai test con un conto demo

---

## 🔗 Esempi

### Esempio 1: validare prima dell'apertura

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # Controlla se può aprire
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validazione superata: {reason}")

        # Sicuro aprire
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordine aperto: {ticket}")
    else:
        print(f"Impossibile aprire la posizione: {reason}")

# Output:
# Validazione superata: OK
# Ordine aperto: 123456789
```

### Esempio 2: controllare il margine prima di operare

```python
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

    # Vuoi aprire una posizione grande
    desired_volume = 10.0

    # Controlla se è possibile
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Impossibile aprire {desired_volume} lots: {reason}")

        # Prova una dimensione più piccola
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Può aprire {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Aperto: {ticket}")
                break
    else:
        print(f"Può aprire tutti i {desired_volume} lots")

# Output:
# Impossibile aprire 10.0 lots: Check failed: code=1
# Può aprire 2.0 lots
# Aperto: 123456789
```

### Esempio 3: validare più simboli

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Controlla più simboli
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Controllo di quali simboli si possono operare:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nNegoziabili ({len(tradable)}): {tradable}")
    print(f"Non negoziabili ({len(not_tradable)}): {not_tradable}")
```

---

## Insidie comuni

**Insidia 1: aspettarsi messaggi di errore dettagliati**
```python
# ERRORE: la stringa del motivo potrebbe non essere molto descrittiva
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Potrebbe essere solo "Check failed: code=1"
```

**Soluzione:** controlla le condizioni specifiche separatamente
```python
# Controlla il margine separatamente
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Margine insufficiente: servono ${margin_needed:.2f}, disponibili ${free_margin:.2f}")
```

**Insidia 2: supporre che la validazione garantisca il successo**
```python
# La validazione è superata ma l'ordine potrebbe comunque fallire
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Le condizioni di mercato potrebbero cambiare tra il controllo e l'esecuzione
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Potrebbe comunque fallire
```

**Soluzione:** gestisci gli errori dell'ordine
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Ordine fallito nonostante la validazione: {e}")
```

**Insidia 3: validare solo gli ordini BUY**
```python
# can_open_position controlla solo gli ordini BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Ma potresti voler aprire un SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Soluzione:** la validazione è indipendente dalla direzione per il margine
```python
# Ai fini del margine, la validazione BUY/SELL è simile
# I requisiti di volume e margine sono gli stessi
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Entrambe le direzioni dovrebbero funzionare
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Consigli utili

**Consiglio 1: wrapper di trading sicuro**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Apri una posizione BUY con validazione."""
    # Valida prima
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Impossibile aprire la posizione: {reason}")

    # Apri la posizione
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Utilizzo
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Aperto: {ticket}")
except ValueError as e:
    print(f"Errore: {e}")
```

**Consiglio 2: trova il volume massimo negoziabile**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Trova il volume massimo che può essere aperto."""
    volume = start_volume

    # Ricerca binaria del massimo
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Prova la metà
        volume = volume / 2

    return 0.01  # Minimo

# Utilizzo
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume massimo: {max_vol} lots")
```

**Consiglio 3: checklist di validazione prima dell'operazione**
```python
async def validate_trade(sugar, symbol, volume):
    """Validazione completa dell'operazione."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Controllo 1: il simbolo esiste
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Simbolo non disponibile"

    # Controllo 2: può aprire la posizione
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validazione fallita: {reason}"

    # Controllo 3: controllo del margine
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Margine insufficiente: ${margin_needed:.2f} necessari, ${free_margin:.2f} disponibili"

    return checks, "Tutti i controlli superati"

# Utilizzo
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validazione: {message}")
print(f"Controlli: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Vedi anche

- [calculate_required_margin](calculate_required_margin.md) - Calcola il margine necessario
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Controlla il margine disponibile
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Apre una posizione BUY
- [calculate_position_size](calculate_position_size.md) - Calcola una dimensione di posizione sicura
