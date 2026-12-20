# Calcolare il margine richiesto

> **Richiesta:** calcola il margine richiesto per un'operazione di trading pianificata.

**Informazioni sull'API:**

* **API Python:** `MT5Account.order_calc_margin(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.TradeFunctions`
* **Definizione Proto:** `OrderCalcMargin` (definito in `mt5-term-api-trade-functions.proto`)
* **Enum in questo metodo:** 1 enum con 9 costanti (1 input)

### RPC

* **Servizio:** `mt5_term_api.TradeFunctions`
* **Metodo:** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **Client di basso livello (generato):** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Calcola il margine richiesto per un'operazione senza eseguirla.
* **Perché ti serve.** Pianifica il dimensionamento delle posizioni e la gestione del rischio.
* **Valuta del conto.** Restituisce il margine nella valuta del tuo conto (USD, EUR, ecc.).

---

## 🎯 Scopo

Usalo per:

* Calcolare i requisiti di margine prima di operare
* Determinare la dimensione massima della posizione in base al margine disponibile
* Pianificare più posizioni
* Calcoli di gestione del rischio
* Analisi del margine del portafoglio
* Confrontare i requisiti di margine tra simboli

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OrderCalcMargin - Come funziona](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        Calcola il margine richiesto per un'operazione di trading pianificata.

        Returns:
            OrderCalcMarginData: il margine richiesto nella valuta del conto.
        """
```

**Messaggio di richiesta:**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // Symbol name
  ENUM_ORDER_TYPE_TF order_type = 2;  // Order type
  double volume = 3;            // Trade volume in lots
  double open_price = 4;        // Order open price
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | Richiesta di calcolo del margine              |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

**Campi di OrderCalcMarginRequest:**

| Campo        | Tipo                    | Descrizione                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | Nome del simbolo (ad es. "EURUSD")   |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | Tipo di ordine (enum)                |
| `volume`     | `double`                | Volume dell'operazione in lots      |
| `open_price` | `double`                | Prezzo di apertura dell'ordine       |

---

## ⬆️ Output

Restituisce un oggetto `OrderCalcMarginData` con il calcolo del margine.

**Campi di OrderCalcMarginData:**

| Campo    | Tipo     | Descrizione                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | Margine richiesto nella valuta del conto |

---

## 🧱 Enum correlati (da proto)

### `ENUM_ORDER_TYPE_TF`

Usato in `OrderCalcMarginRequest` per specificare il tipo di ordine per il calcolo del margine.

| Nome della costante           | Valore | Descrizione                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | Ordine Market Buy                    |
| `ORDER_TYPE_TF_SELL`          | 1     | Ordine Market Sell                   |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | Ordine pendente Buy Limit            |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | Ordine pendente Sell Limit           |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | Ordine pendente Buy Stop             |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | Ordine pendente Sell Stop            |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | Ordine pendente Buy Stop Limit       |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | Ordine pendente Sell Stop Limit      |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | Chiusura tramite posizione opposta   |

**Utilizzo:**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Accedi ai valori dell'enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Nessuna esecuzione:** questo metodo calcola solo il margine, NON esegue ordini.
* **Stessa richiesta:** usa la stessa struttura di richiesta di `order_send`.
* **Impatto della leva:** il risultato dipende dalla leva del simbolo e dalle impostazioni del conto.
* **Calcolo in tempo reale:** usa i prezzi di mercato attuali per il calcolo.
* **Diverso da order_check:** questo restituisce solo il margine, `order_check` valida l'ordine completo.

---

## 🔗 Esempi di utilizzo

### 1) Calcolare il margine per una singola operazione

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Calcola il margine per 0.10 lots di EURUSD
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] Calcolo del margine:")
        print(f"  Simbolo: EURUSD")
        print(f"  Volume: 0.10 lots")
        print(f"  Margine richiesto: ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2) Confrontare il margine tra simboli

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"Requisiti di margine per {volume} lots:\n")
        print(f"{'Symbol':<10} {'Margin':<15}")
        print("-" * 30)

        for symbol in symbols:
            # Il margine dipende dal prezzo reale e dalla specifica del
            # simbolo: usa la quotazione attuale, non un prezzo fisso.
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3) Calcolare la dimensione massima della posizione

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """Calcola la dimensione massima della posizione usando l'X% del margine libero"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Ottieni il margine disponibile
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"Calcolo della posizione massima per {symbol}:")
        print(f"  Margine libero: ${summary.account_margin_free:,.2f}")
        print(f"  Uso del {margin_percent}% = ${available_margin:,.2f}\n")

        # Il margine dipende dal prezzo reale del simbolo; usa la quotazione attuale.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # Ricerca binaria del volume massimo
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] Dimensione massima della posizione: {best_volume:.2f} lots")

        # Verifica il calcolo finale
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  Margine richiesto: ${final_result.margin:,.2f}")
        print(f"  Uso del margine: {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4) Calcolo del margine del portafoglio

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Portafoglio pianificato
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # Ottieni lo stato attuale del conto
        summary = await account.account_summary()

        print(f"Analisi del margine del portafoglio\n")
        print(f"Stato attuale:")
        print(f"  Saldo: ${summary.account_balance:,.2f}")
        print(f"  Margine libero: ${summary.account_margin_free:,.2f}\n")

        print(f"Operazioni pianificate:")
        print(f"{'Symbol':<10} {'Volume':<10} {'Margin':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'TOTAL':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # Controlla se il portafoglio rientra nel margine disponibile
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] Il portafoglio rientra!")
            print(f"  Uso del margine: {usage_percent:.1f}%")
            print(f"  Margine libero restante: ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] Margine insufficiente!")
            print(f"  Richiesto: ${total_margin:,.2f}")
            print(f"  Disponibile: ${summary.account_margin_free:,.2f}")
            print(f"  Deficit: ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5) Dimensionamento della posizione per uso del margine

> **Nota:** il margine richiesto **non è** la perdita massima dell'operazione. Questo esempio limita l'**uso del margine** come percentuale del saldo; per dimensionare in base al rischio reale (perdita potenziale fino allo Stop Loss) usa `order_calc_profit` con il tuo prezzo di SL.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """Dimensiona la posizione limitando l'uso del margine all'X% del saldo"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Ottieni il saldo del conto
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # Il margine dipende dal prezzo reale del simbolo; usa la quotazione attuale.
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"Dimensionamento per uso del margine per {symbol}:")
        print(f"  Saldo del conto: ${summary.account_balance:,.2f}")
        print(f"  Uso massimo del margine: {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # Prova diversi volumi
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6) Classe helper per il calcolo del margine

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # Cache dei calcoli

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """Ottieni il margine con caching"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # Il margine dipende dal prezzo reale del simbolo; usa la quotazione attuale.
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """Calcola la leva effettiva del simbolo.

        contract_size è la dimensione del contratto del simbolo (100000 solo per
        le coppie FX standard); per altri strumenti passa la dimensione reale del contratto del simbolo.
        """
        # Prezzo attuale (symbol_info_tick restituisce il tick direttamente)
        tick = await self.account.symbol_info_tick(symbol)

        # Calcola il margine per il volume indicato
        margin = await self.get_margin(symbol, volume)

        # Valore del contratto = prezzo * contract_size * volume
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # Calcola il margine
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"Margine per 0.10 lots di EURUSD: ${margin:,.2f}")

        # Calcola la leva
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"Leva effettiva: 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vedi anche

* [OrderCheck](./order_check.md) - Validazione completa dell'ordine (include il margine)
* [OrderCalcProfit](./order_calc_profit.md) - Calcola il profitto/perdita potenziale
* [OrderSend](./order_send.md) - Esegui ordini
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Ottieni informazioni sul margine del conto
