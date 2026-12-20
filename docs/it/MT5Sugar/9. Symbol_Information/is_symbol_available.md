# Verificare se un simbolo è disponibile (`is_symbol_available`)

> **Metodo Sugar:** controlla se un simbolo di trading esiste ed è disponibile.

**Informazioni sull'API:**

* **Metodo:** `sugar.is_symbol_available(symbol)`
* **Restituisce:** valore booleano che indica se il simbolo esiste
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sì | - | Simbolo di trading da controllare (es. "EURUSD") |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `bool` | `True` se il simbolo esiste ed è disponibile, `False` in caso contrario |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Controlla se il simbolo esiste presso il broker
- Verifica che il simbolo sia attualmente disponibile
- Validazione rapida prima di operare
- Restituisce un valore booleano (True/False)

**Comportamento principale:**

- Restituisce False se il simbolo non esiste
- Restituisce False se il simbolo è disabilitato
- Il nome del simbolo distingue maiuscole e minuscole
- Query singola e veloce (non batch)
- NON controlla se il simbolo è negoziabile (solo se esiste)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.is_symbol_available()
    ↓ chiama
MT5Service.symbol_exist(symbol)
    ↓ chiama
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ terminale MT5
    ↓ restituisce (exists: bool, _)
```

**Catena di chiamate:**

1. Sugar chiama Service.symbol_exist() con il nome del simbolo
2. Service inoltra a Account.symbol_exist()
3. Account invia la richiesta gRPC al terminale
4. Il terminale controlla se il simbolo esiste
5. Restituisce una tupla (exists: bool, unknown)
6. Sugar estrae e restituisce il booleano exists

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Quando usarlo

**Usa `is_symbol_available()` quando:**

- Validi l'input dell'utente prima di operare
- Controlli l'esistenza del simbolo prima di recuperarne le informazioni
- Prevenzione degli errori nei cicli di trading
- Validazione dei simboli nella configurazione
- Crei applicazioni di trading sicure

**Non usarlo quando:**

- Sai già che il simbolo esiste (salta il controllo)
- Ti servono tutte le informazioni sul simbolo (usa `get_symbol_info()`)
- Elenchi tutti i simboli (usa `get_all_symbols()`)
- Il simbolo è fisso e noto come valido

---

## 🔗 Esempi

### Esempio 1: validare il simbolo prima di operare

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Controlla se il simbolo esiste
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} è disponibile")

        # Sicuro operare
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ordine creato: {ticket}")
    else:
        print(f"{symbol} non disponibile presso questo broker")

# Output:
# EURUSD è disponibile
# Ordine creato: 123456789
```

### Esempio 2: validare l'input dell'utente

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # L'utente fornisce un simbolo
    user_symbol = input("Inserisci il simbolo: ").upper()

    # Valida
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Errore: '{user_symbol}' non è disponibile")
        print("Controlla il nome del simbolo e riprova")
        return

    # Continua con un simbolo valido
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Esempio di interazione:
# Inserisci il simbolo: FAKEUSD
# Errore: 'FAKEUSD' non è disponibile
# Controlla il nome del simbolo e riprova
```

### Esempio 3: validare una lista di simboli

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

    # Watchlist dell'utente
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Valida tutti i simboli
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Simboli validi ({len(valid_symbols)}): {valid_symbols}")
    print(f"Simboli non validi ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# Simboli validi (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Simboli non validi (1): ['FAKEUSD']
```

---

## Insidie comuni

**Insidia 1: distinzione tra maiuscole e minuscole**
```python
# ERRORE: le maiuscole/minuscole del simbolo contano
exists = await sugar.is_symbol_available("eurusd")
# Restituisce False se il broker usa "EURUSD"
```

**Soluzione:** usa sempre il maiuscolo
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Insidia 2: supporre che disponibile significhi negoziabile**
```python
# Il simbolo esiste ma potrebbe non essere negoziabile in questo momento
if await sugar.is_symbol_available("EURUSD"):
    # Il simbolo esiste, ma potrebbe essere:
    # - Mercato chiuso
    # - Trading disabilitato
    # - Margine insufficiente
    await sugar.buy_market("EURUSD", volume=0.1)  # Potrebbe comunque fallire
```

**Soluzione:** gestisci gli errori di trading separatamente
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Operazione fallita: {e}")
```

**Insidia 3: controllare prima di ogni operazione**
```python
# Controlli ridondanti
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Valida già

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Valida anch'esso
```

**Soluzione:** controlla una volta, poi procedi
```python
# Validazione singola
if await sugar.is_symbol_available("EURUSD"):
    # Tutte le chiamate successive funzioneranno
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Consigli utili

**Consiglio 1: valida con un fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Prova il simbolo principale, ripiega se non disponibile."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} non disponibile, uso {fallback}")
        return fallback
    else:
        raise ValueError(f"Né {primary} né {fallback} disponibili")

# Utilizzo
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Consiglio 2: funzione di validazione in blocco**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Valida più simboli in modo efficiente."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Utilizzo
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Validi: {valid}")
print(f"Non validi: {invalid}")
```

**Consiglio 3: getter sicuro del simbolo**
```python
async def get_symbol_info_safe(symbol: str):
    """Ottieni le info del simbolo con controllo di esistenza."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Simbolo '{symbol}' non disponibile")

    return await sugar.get_symbol_info(symbol)

# Utilizzo
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Info ottenute: {info.name}")
except ValueError as e:
    print(f"Errore: {e}")
```

---

## 📚 Vedi anche

- [get_symbol_info](get_symbol_info.md) - Ottiene le informazioni complete del simbolo
- [get_all_symbols](get_all_symbols.md) - Elenca tutti i simboli disponibili
- [get_symbol_digits](get_symbol_digits.md) - Ottiene i decimali
