# Ottenere tutti i simboli (`get_all_symbols`)

> **Metodo Sugar:** restituisce la lista completa di tutti i simboli di trading disponibili.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_all_symbols()`
* **Restituisce:** lista di nomi di simboli (stringhe)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 Parametri di ingresso

Nessun parametro richiesto.

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `List[str]` | Lista di tutti i nomi dei simboli disponibili (es. ["EURUSD", "GBPUSD", ...]) |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Recupera la lista completa di tutti i simboli disponibili presso il broker
- Usa un recupero batch ottimizzato con paginazione
- Restituisce 100 simboli per pagina
- Più efficiente delle query sui singoli simboli

**Comportamento principale:**

- Gestisce automaticamente la paginazione
- Restituisce TUTTI i simboli (non solo quelli visibili)
- Recupera 100 simboli per richiesta
- Può restituire centinaia di simboli
- Restituisce solo i nomi dei simboli (non tutte le informazioni)

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_all_symbols()
    ↓ cicla con paginazione (100 per pagina)
    ↓ chiama
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ chiama
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ terminale MT5
    ↓ estrae i nomi dei simboli da SymbolParams
```

**Catena di chiamate:**

1. Sugar avvia il ciclo di paginazione (page=1, size=100)
2. Sugar chiama Service.get_symbol_params_many() senza filtro
3. Service inoltra a Account.symbol_params_many()
4. Account invia la richiesta gRPC al terminale
5. Sugar estrae il nome da ogni SymbolParams
6. Continua la paginazione finché non recupera tutti i simboli
7. Restituisce la lista completa dei nomi dei simboli

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quando usarlo

**Usa `get_all_symbols()` quando:**

- Crei un'interfaccia di selezione dei simboli
- Scansioni tutti i simboli in cerca di opportunità
- Verifichi le liste di simboli
- Scopri gli strumenti disponibili
- Funzioni di completamento automatico dei simboli

**Non usarlo quando:**

- Ti servono solo simboli specifici (scrivili direttamente)
- Ti servono solo coppie forex (usa un approccio filtrato)
- Ti servono tutte le informazioni sul simbolo (usa `get_symbol_info()`)
- Controlli se esiste un singolo simbolo (usa `is_symbol_available()`)

---

## 🔗 Esempi

### Esempio 1: elencare tutti i simboli disponibili

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni tutti i simboli
    symbols = await sugar.get_all_symbols()

    print(f"Simboli totali disponibili: {len(symbols)}")
    print(f"Primi 10 simboli: {symbols[:10]}")

# Output:
# Simboli totali disponibili: 358
# Primi 10 simboli: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### Esempio 2: trovare solo le coppie forex

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni tutti i simboli
    all_symbols = await sugar.get_all_symbols()

    # Codici valutari forex comuni
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # Filtra le coppie forex (entrambe le valute nella lista comune)
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"Coppie forex: {len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Coppie forex: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### Esempio 3: cercare simboli specifici

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ottieni tutti i simboli
    all_symbols = await sugar.get_all_symbols()

    # Trova i simboli dell'oro
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"Simboli oro: {gold_symbols}")

    # Trova le coppie EUR
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"Coppie EUR ({len(eur_pairs)}): {eur_pairs}")

    # Trova le crypto
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"Crypto: {crypto}")
```

---

## Insidie comuni

**Insidia 1: aspettarsi risultati ordinati**
```python
# I simboli potrebbero non essere in ordine alfabetico
symbols = await sugar.get_all_symbols()
# L'ordine dipende dalla risposta del broker
```

**Soluzione:** ordina manualmente se necessario
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**Insidia 2: non memorizzare i risultati in cache**
```python
# Recuperare tutti i simboli ripetutamente è lento
for i in range(10):
    symbols = await sugar.get_all_symbols()  # Lento!
    # Fai qualcosa con i simboli
```

**Soluzione:** metti la lista in cache
```python
# Recupera una sola volta
symbols_cache = await sugar.get_all_symbols()

# Usa la lista in cache
for i in range(10):
    # Usa symbols_cache
    pass
```

**Insidia 3: supporre che tutti i simboli siano negoziabili**
```python
# Non tutti i simboli potrebbero essere attualmente negoziabili
symbols = await sugar.get_all_symbols()

# Alcuni potrebbero essere disabilitati o soggetti a restrizioni
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # Potrebbe fallire!
```

**Soluzione:** controlla prima se il simbolo è negoziabile
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # Controlla la disponibilità
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # Ora è sicuro operare
        pass
```

---

## Consigli utili

**Consiglio 1: metti in cache i simboli con un TTL**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """Ottieni i simboli con cache di 1 ora."""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# Utilizzo
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**Consiglio 2: raggruppa i simboli per tipo**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """Raggruppa i simboli in categorie."""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metalli'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # Probabilmente forex
            groups['Forex'].append(symbol)
        else:
            groups['Altro'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} simboli")
```

**Consiglio 3: crea un completamento automatico dei simboli**
```python
async def autocomplete_symbol(prefix: str):
    """Completa automaticamente i nomi dei simboli."""
    all_symbols = await sugar.get_all_symbols()

    # Trova le corrispondenze
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # Restituisci le prime 10 corrispondenze

# Utilizzo
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 Vedi anche

- [get_symbol_info](get_symbol_info.md) - Ottiene i parametri completi del simbolo
- [is_symbol_available](is_symbol_available.md) - Controlla se un simbolo esiste
- [get_symbol_digits](get_symbol_digits.md) - Ottiene i decimali di un simbolo
