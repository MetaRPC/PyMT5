# Piazzare un ordine SELL STOP (`sell_stop`)

> **Metodo Sugar:** piazza un ordine pendente SELL STOP per vendere al di sotto del prezzo corrente (ingresso su breakdown).

**Informazioni sull'API:**

* **Metodo:** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **Restituisce:** il numero di ticket dell'ordine (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def sell_stop(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Simbolo di trading (usa quello predefinito se non specificato) |
| `volume` | `float` | No | `0.01` | Volume dell'ordine in lots |
| `price` | `float` | Sì | `0.0` | Prezzo stop (deve essere AL DI SOTTO del BID corrente) |
| `comment` | `str` | No | `""` | Commento dell'ordine (visibile nel terminale) |
| `magic` | `int` | No | `0` | Magic number per l'identificazione dell'ordine |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di ticket dell'ordine (identificatore univoco) |

**Solleva:**

- `ValueError` se il simbolo non è specificato e non ne è impostato uno predefinito
- `RuntimeError` se il piazzamento dell'ordine fallisce (returned_code != 10009)

---

## 🏛️ Essenziale

**Cosa fa:**

- Crea un ordine pendente SELL STOP
- L'ordine si attiva quando il prezzo BID scende al livello specificato
- Si converte automaticamente in una posizione SELL quando viene attivato
- L'ordine resta pendente finché non viene attivato o annullato

**Comportamenti chiave:**

- Il prezzo del SELL STOP deve essere AL DI SOTTO del BID corrente
- Usato per il trading su breakdown (vendita quando il prezzo rompe un supporto)
- Viene eseguito a mercato una volta raggiunto il prezzo stop (non al prezzo esatto)
- Utile per le strategie di trend following e di breakdown dei supporti

---

## ⚡ Sotto il cofano

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar costruisce OrderSendRequest con TMT5_ORDER_TYPE_SELL_STOP
2. Sugar chiama Service.place_order() con la richiesta
3. Il Service inoltra ad Account.order_send()
4. L'Account invia la richiesta gRPC al terminale
5. Sugar verifica returned_code == 10009 (TRADE_RETCODE_DONE)
6. Restituisce il ticket dell'ordine da result.order
7. L'ordine resta pendente finché il prezzo non raggiunge il livello stop

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:778`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `sell_stop()` quando:**

- Operi sui breakdown al di sotto di un supporto
- Segui un trend ribassista (vendita sul momentum)
- Vuoi entrare solo se il prezzo conferma la direzione
- Implementi strategie di breakdown

**Non usarlo quando:**

- Ti serve una posizione immediata (usa `sell_market()`)
- Vuoi vendere a un prezzo più alto (usa `sell_limit()`)
- Il prezzo potrebbe invertire prima di raggiungere lo stop
- In un mercato laterale (falsi breakdown)

---

## 🔗 Esempi

### Esempio 1: ingresso su breakdown di base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # BID corrente: 1.0850
    # Supporto a 1.0830
    # Piazza un SELL STOP sotto il supporto
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Vendita breakdown a 1.0825"
    )

    print(f"Ordine SELL STOP piazzato: #{ticket}")

# Output:
# Ordine SELL STOP piazzato: #123456794
```

### Esempio 2: più livelli di supporto

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Prezzo corrente: 1.0850
    # Livelli di supporto chiave
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Piazza un SELL STOP leggermente sotto ogni supporto
        stop_price = support - 0.0005  # 5 pips sotto

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP a {stop_price}: #{ticket}")

    print(f"Totale ordini di breakdown: {len(tickets)}")
```

### Esempio 3: trend following con SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni il minimo corrente
    bid = await sugar.get_bid()

    # Piazza un SELL STOP 20 pips sotto il prezzo corrente
    # (entra solo se il trend ribassista continua)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips sotto

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Conferma del trend ribassista"
    )

    print(f"SELL STOP a {stop_price} (conferma il trend ribassista)")
    print(f"Ordine: #{ticket}")
```

---

## Insidie comuni

**Insidia 1: prezzo al di sopra del BID corrente**
```python
# ERRORE: il SELL STOP deve essere AL DI SOTTO del prezzo corrente
# BID corrente: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Sopra il prezzo corrente
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**Soluzione:** assicurati che il prezzo stop sia al di sotto del BID corrente
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (sotto il corrente)
ticket = await sugar.sell_stop(price=stop_price)
```

**Insidia 2: confondere SELL STOP con SELL LIMIT**
```python
# SELL LIMIT: vendita AL DI SOPRA del prezzo corrente (prezzo migliore)
# SELL STOP: vendita AL DI SOTTO del prezzo corrente (breakdown)

# Prezzo corrente: 1.0850

# LIMIT: vendi se il prezzo sale a 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: vendi se il prezzo scende a 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**Insidia 3: falsi breakdown**
```python
# Il prezzo tocca il livello stop e poi inverte
# L'ordine si attiva a 1.0830, poi il prezzo sale a 1.0850
# Risultato: perdita immediata

# Ordine stop piazzato a 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Il prezzo scende a 1.0829 (attiva l'ordine)
# Il prezzo ritorna a 1.0850 (perdita)
```

**Soluzione:** piazza lo stop oltre un livello significativo con un margine
```python
# Aggiungi un margine oltre il supporto
support = 1.0830
buffer = 0.0005  # Margine di 5 pips

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## Consigli dei professionisti

**Consiglio 1: usalo con il minimo giornaliero**
```python
# Strategia di breakdown: vendi sotto il minimo di ieri
yesterday_low = 1.0835

# Piazza un SELL STOP 5 pips sotto
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Sotto il minimo di ieri"
)
```

**Consiglio 2: combinalo con più timeframe**
```python
# Piazza un SELL STOP sotto il supporto su più timeframe
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Usa il supporto più forte (più basso)
main_support = min(h4_support, h1_support, m15_support)

# Piazzalo sotto il supporto più forte
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Breakdown multi-timeframe"
)
```

---

## 📚 Vedi anche

- [buy_stop](buy_stop.md) - Piazza un ordine pendente BUY STOP
- [sell_limit](sell_limit.md) - Piazza un ordine pendente SELL LIMIT
- [sell_market](sell_market.md) - Apre immediatamente una posizione SELL

