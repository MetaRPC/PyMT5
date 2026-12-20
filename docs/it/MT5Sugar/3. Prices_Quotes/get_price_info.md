# Ottenere le informazioni complete sul prezzo (`get_price_info`)

> **Metodo Sugar:** restituisce i dati di prezzo completi (BID, ASK, spread, timestamp) in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Restituisce:** un dataclass `PriceInfo` con bid, ask, spread, time, symbol
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Nome del simbolo (usa quello predefinito se non specificato) |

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

- Recupera i dati di tick completi dal terminale MT5
- Calcola automaticamente lo spread
- Restituisce un dataclass PriceInfo strutturato
- Usa il simbolo predefinito se non specificato

**Comportamenti chiave:**

- Solleva `ValueError` se non è specificato alcun simbolo e non ne è impostato uno predefinito
- Restituisce dati di mercato in tempo reale
- Lo spread è calcolato (non deriva dal campo spread del terminale)

---

## ⚡ Sotto il cofano

```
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

1. Sugar valida il simbolo (usa quello predefinito o solleva un errore)
2. Il Service recupera il tick tramite il livello Account
3. L'Account invia la richiesta gRPC al terminale
4. Sugar avvolge il risultato nel dataclass PriceInfo con lo spread calcolato

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Quando usarlo

**Usa `get_price_info()` quando:**

- Ti serve un'istantanea completa del prezzo con timestamp
- Costruisci sistemi di monitoraggio dei prezzi
- Devi registrare i dati di prezzo con l'ora esatta
- Vuoi dati strutturati invece di chiamate separate

**Non usarlo quando:**

- Ti serve solo BID o ASK (usa `get_bid()` o `get_ask()`)
- Ti serve solo lo spread (usa `get_spread()`)
- Ti servono aggiornamenti in streaming (usa invece lo streaming del profitto delle posizioni)

---

## 🔗 Esempi

### Esempio 1: informazioni di base sul prezzo

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni le informazioni complete sul prezzo
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### Esempio 2: prezzo per un simbolo specifico

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni i prezzi per più simboli
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Esempio 3: sistema di logging dei prezzi

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Registra i prezzi ogni 5 secondi
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Insidie comuni

**Insidia 1: nessun simbolo predefinito impostato**
```python
# ERRORE: nessun simbolo specificato
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Solleva ValueError
```

**Soluzione:** specifica sempre il simbolo o imposta quello predefinito
```python
# Opzione 1: imposta il simbolo predefinito
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Opzione 2: passalo esplicitamente
price = await sugar.get_price_info("EURUSD")
```

**Insidia 2: usare dati di prezzo obsoleti**
```python
# Il prezzo è un'istantanea, non si aggiorna in tempo reale
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Mostra il vecchio prezzo di 60 secondi fa
```

**Soluzione:** recupera sempre dati freschi prima di usarli
```python
# Ottieni una nuova istantanea quando serve
price = await sugar.get_price_info()
print(price.bid)  # Prezzo corrente
```

---

## Consigli dei professionisti

**Consiglio 1: dati strutturati per un accesso facile**

```python
price = await sugar.get_price_info()

# Accesso pulito a tutti i campi
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Consiglio 2: usalo per la validazione del prezzo**

```python
price = await sugar.get_price_info()

# Controlla se lo spread è troppo ampio
if price.spread > 0.0005:  # 5 pips per EURUSD
    print(f"Attenzione: rilevato spread ampio ({price.spread})")
```

**Consiglio 3: combinalo con le informazioni del simbolo**

```python
# Ottieni il prezzo e calcola nella valuta del conto
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Usa il prezzo con le cifre del simbolo per una formattazione corretta
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Vedi anche

- [get_bid](get_bid.md) - Ottiene solo il prezzo BID
- [get_ask](get_ask.md) - Ottiene solo il prezzo ASK
- [get_spread](get_spread.md) - Ottiene solo lo spread
- [wait_for_price](wait_for_price.md) - Attende un aggiornamento del prezzo con timeout
