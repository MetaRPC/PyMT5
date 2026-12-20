# Ottenere il valore del tick e la dimensione del contratto per i simboli

> **Richiesta:** informazioni sul valore del tick e sulla dimensione del contratto per più simboli.

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.tick_value_with_size(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `TickValueWithSize` (definito in `mt5-term-api-account-helper.proto`)
* **Enum in questo metodo:** 0 enum (struttura dati semplice)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Client di basso livello (generato):** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni i valori di tick e le dimensioni del contratto per più simboli in una sola chiamata.
* **Perché ti serve.** Calcola il valore della posizione, i requisiti di margine e il profitto/perdita nella valuta del conto.
* **Quando usarlo.** Usalo prima di operare per conoscere il valore del tick e la dimensione del contratto per il calcolo del rischio.

---

## 🎯 Scopo

Usalo per ottenere parametri di trading fondamentali:

* Ottenere il valore del tick (valore di un movimento di un tick)
* Ottenere la dimensione del tick (variazione minima del prezzo)
* Ottenere la dimensione del contratto (dimensione del lotto)
* Calcolare profitto/perdita per tick
* Comprendere i requisiti di margine
* Interrogare più simboli in batch in modo efficiente

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [tick_value_with_size - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Firma del metodo

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Messaggio di richiesta:**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Messaggio di risposta:**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (obbligatorio) | Lista dei nomi dei simboli da interrogare            |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione           |

**Utilizzo:**

```python
from datetime import datetime, timedelta, timezone

# Interroga più simboli
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Output - `TickValueWithSizeData`

| Campo                    | Tipo                      | Tipo Python            | Descrizione                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Lista con le informazioni sul valore/dimensione del tick per ogni simbolo |

**Ogni TickSizeSymbol contiene:**

| Campo                  | Tipo     | Tipo Python | Descrizione                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Indice nel set di risultati                          |
| `Name`                 | `string` | `str`       | Nome del simbolo                                     |
| `TradeTickValue`       | `double` | `float`     | Valore del tick (sia per profitto che per perdita)   |
| `TradeTickValueProfit` | `double` | `float`     | Valore del tick per il calcolo del profitto          |
| `TradeTickValueLoss`   | `double` | `float`     | Valore del tick per il calcolo della perdita         |
| `TradeTickSize`        | `double` | `float`     | Variazione minima del prezzo (dimensione del tick)   |
| `TradeContractSize`    | `double` | `float`     | Dimensione del contratto (dimensione del lotto, ad es. 100000 per EURUSD) |

---

## 🧩 Note e consigli

* **Interrogazione in batch:** interroga più simboli in una sola chiamata per efficienza.
* **Valore del tick:** il valore, nella valuta del conto, di un movimento di un tick.
* **Dimensione del contratto:** la dimensione di un lotto standard (ad es. 100000 unità per EURUSD).
* **Calcolo di profitto/perdita:** usa il valore del tick e la dimensione del tick per calcolare il P/L per pip/tick.
* **Riconnessione automatica:** protezione integrata contro gli errori gRPC transitori.
* **Connessione necessaria:** chiama prima `connect_by_host_port()` o `connect_by_server_name()`.
* **Thread safety:** è sicuro chiamarlo in modo simultaneo da più task asyncio.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere i valori del tick di più simboli

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Valore del tick: ${info.TradeTickValue:.2f}")
            print(f"  Dimensione del tick: {info.TradeTickSize}")
            print(f"  Dimensione del contratto: {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calcolare il profitto per pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calcola il profitto per pip per il simbolo e il volume indicati"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcola il profitto per pip (supponendo 10 tick per pip per la maggior parte delle coppie)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Profitto per pip: ${profit_per_pip:.2f}")

    return profit_per_pip

# Utilizzo:
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Calcolare il margine richiesto

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Calcola il margine richiesto per una posizione"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Margine = (Dimensione del contratto * Lotti * Prezzo) / Leva
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Calcolo del margine per {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Prezzo: {price}")
    print(f"  Leva: 1:{leverage}")
    print(f"  Dimensione del contratto: {info.TradeContractSize:.0f}")
    print(f"  Margine richiesto: ${margin:.2f}")

    return margin

# Utilizzo:
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Ottenere le informazioni sul tick di tutte le principali coppie

```python
async def get_major_pairs_info(account: MT5Account):
    """Ottieni le informazioni sul valore del tick delle principali coppie di valute"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformazioni sui tick delle principali coppie:")
    print(f"{'Symbol':<10} {'Tick Value':<12} {'Tick Size':<12} {'Contract Size':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Utilizzo:
await get_major_pairs_info(account)
```

### 5) Calcolare il valore di una posizione

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calcola il valore totale di una posizione"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Valore della posizione = Dimensione del contratto * Lotti * Prezzo
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nCalcolo del valore della posizione:")
    print(f"  Simbolo: {symbol}")
    print(f"  Volume: {lots} lots")
    print(f"  Prezzo: {price}")
    print(f"  Dimensione del contratto: {info.TradeContractSize:.0f}")
    print(f"  Valore della posizione: ${position_value:,.2f}")

    return result

# Utilizzo:
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Confrontare i valori del tick tra simboli

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Confronta i valori del tick di più simboli"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Ordina per valore del tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSimboli ordinati per valore del tick:")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} per tick")

    return sorted_infos

# Utilizzo:
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Calcolare la distanza dello stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calcola la distanza massima dello SL per la perdita massima indicata"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calcola i pip consentiti
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalcolo dello Stop Loss per {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Perdita massima: ${max_loss:.2f}")
    print(f"  Profitto per pip: ${profit_per_pip:.2f}")
    print(f"  Distanza massima dello SL: {max_pips:.1f} pips")

    return max_pips

# Utilizzo:
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Validare l'esistenza dei simboli

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Controlla quali simboli sono validi e disponibili"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nValidazione dei simboli:")
    print(f"  Simboli validi: {valid}")
    if invalid:
        print(f"  Simboli non validi: {invalid}")

    return result

# Utilizzo:
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Pattern comuni

### Ottenere il valore del tick di un singolo simbolo

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Ottieni il valore del tick di un singolo simbolo"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Calcolare il rischio per posizione

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Calcola l'importo del rischio per una posizione con SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Vedi anche

* [opened_orders](./opened_orders.md) - Ottieni le posizioni attualmente aperte
* [positions_total](./positions_total.md) - Ottieni il numero di posizioni aperte
