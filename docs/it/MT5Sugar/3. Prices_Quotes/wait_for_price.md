# Attendere un aggiornamento del prezzo (`wait_for_price`)

> **Metodo Sugar:** attende un aggiornamento di prezzo valido con timeout configurabile.

**Informazioni sull'API:**

* **Metodo:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Restituisce:** un dataclass `PriceInfo` quando il prezzo viene ricevuto
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Nome del simbolo (usa quello predefinito se non specificato) |
| `timeout` | `float` | No | `5.0` | Tempo massimo di attesa in secondi |

---

## Valore restituito

| Campo | Tipo | Descrizione |
|-------|------|-------------|
| `symbol` | `str` | Nome del simbolo |
| `bid` | `float` | Prezzo BID corrente (prezzo di vendita) |
| `ask` | `float` | Prezzo ASK corrente (prezzo di acquisto) |
| `spread` | `float` | Spread corrente (ask - bid) |
| `time` | `datetime` | Timestamp del prezzo |

---

## 🏛️ Essenziale

**Cosa fa:**

- Tenta di recuperare il prezzo entro il periodo di timeout
- Usa asyncio.timeout per un'operazione a tempo limitato
- Solleva TimeoutError se non viene ricevuto alcun prezzo in tempo
- Restituisce PriceInfo in caso di successo

**Comportamenti chiave:**

- Solleva `ValueError` se non è specificato alcun simbolo e non ne è impostato uno predefinito
- Solleva `TimeoutError` se il timeout scade prima di ricevere il prezzo
- Il timeout predefinito è di 5 secondi
- Internamente chiama `get_price_info()`

---

## ⚡ Sotto il cofano

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar avvolge get_price_info() in un contesto asyncio.timeout
2. Se il prezzo viene ricevuto entro il timeout, restituisce PriceInfo
3. Se il timeout scade, solleva TimeoutError con un messaggio descrittivo
4. Il meccanismo di timeout evita blocchi indefiniti

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Chiamata interna a get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Quando usarlo

**Usa `wait_for_price()` quando:**

- Sei in fase di avvio e devi garantire la connessione al mercato
- Validi che un simbolo abbia quotazioni live
- Ti serve un prezzo con garanzia di timeout
- Costruisci sequenze di avvio robuste

**Non usarlo quando:**

- Sai che il mercato è aperto (usa `get_price_info()`)
- Ti servono aggiornamenti in streaming (usa lo streaming del profitto delle posizioni)
- Il timeout non è importante (usa `get_price_info()`)

---

## 🔗 Esempi

### Esempio 1: avvio sicuro della connessione

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Attendi fino a 10 secondi un prezzo valido
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connessione convalidata! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Impossibile ottenere il prezzo: {e}")
        await sugar.disconnect()
        return

    # Continua con la logica di trading
    await sugar.disconnect()
```

### Esempio 2: validazione di più simboli

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Nessuna quotazione disponibile")

    await sugar.disconnect()
```

### Esempio 3: retry con backoff esponenziale

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Successo al tentativo {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Tentativo {attempt + 1} fallito, nuovo tentativo...")
            timeout *= 2  # Backoff esponenziale

            if attempt == max_attempts - 1:
                print("Tutti i tentativi sono falliti")

    await sugar.disconnect()
```

---

## Insidie comuni

**Insidia 1: timeout troppo breve**
```python
# ERRORE: timeout troppo breve per connessioni lente
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Fallisce anche con una connessione valida
    pass
```

**Soluzione:** usa un timeout ragionevole (5-10 secondi)
```python
# Dai abbastanza tempo alla rete e al terminale
price = await sugar.wait_for_price(timeout=10.0)
```

**Insidia 2: usarlo a mercato chiuso**
```python
# Mercato chiuso, andrà sempre in timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Previsto durante i weekend/festivi
    pass
```

**Soluzione:** controlla prima gli orari di mercato o gestisci il timeout in modo controllato
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Il mercato potrebbe essere chiuso o il simbolo non disponibile")
```

**Insidia 3: non gestire TimeoutError**
```python
# ERRORE: un'eccezione non gestita manda in crash il programma
price = await sugar.wait_for_price(timeout=3.0)  # Può sollevare!
```

**Soluzione:** avvolgi sempre in un try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Gestisci il timeout in modo controllato
    logger.error(f"Timeout del prezzo: {e}")
```

---

## Consigli dei professionisti

**Consiglio 1: valida la connessione dopo esserti connesso**
```python
await sugar.quick_connect("YourBroker-Demo")

# Assicurati che la connessione sia pienamente operativa
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connessione pronta")
except TimeoutError:
    print("Connessione stabilita ma nessun dato di mercato")
```

**Consiglio 2: usalo per rilevare gli orari di mercato**
```python
# Controllo rapido della disponibilità del mercato
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Mercato {'aperto' if market_open else 'chiuso'}")
```

**Consiglio 3: combinalo con la selezione del simbolo**
```python
# Assicurati che il simbolo sia selezionato e abbia quotazioni
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Attendi un prezzo per confermare che la selezione ha funzionato
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} selezionato e riceve quotazioni")
except TimeoutError:
    print(f"{symbol} selezione fallita o nessuna quotazione")
```

---

## 📚 Vedi anche

- [get_price_info](get_price_info.md) - Ottiene il prezzo senza timeout
- [get_bid](get_bid.md) - Ottiene solo il prezzo BID
- [get_ask](get_ask.md) - Ottiene solo il prezzo ASK
- [get_spread](get_spread.md) - Ottiene solo lo spread
