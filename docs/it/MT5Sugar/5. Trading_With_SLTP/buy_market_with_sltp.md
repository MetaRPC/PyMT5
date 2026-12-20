# Aprire una posizione BUY con SL/TP (`buy_market_with_sltp`)

> **Metodo Sugar:** apre una posizione BUY a mercato con Stop Loss e Take Profit in una sola chiamata.

**Informazioni sull'API:**

* **Metodo:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Restituisce:** il numero di ticket della posizione (`int`)
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Parametri di input

| Parametro | Tipo | Obbligatorio | Predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | No | `None` | Simbolo di trading (usa quello predefinito se non specificato) |
| `volume` | `float` | No | `0.01` | Volume della posizione in lots |
| `sl` | `Optional[float]` | No | `None` | Prezzo dello Stop Loss (prezzo assoluto) |
| `tp` | `Optional[float]` | No | `None` | Prezzo del Take Profit (prezzo assoluto) |
| `sl_pips` | `Optional[float]` | No | `None` | Stop Loss in pips (alternativa a sl) |
| `tp_pips` | `Optional[float]` | No | `None` | Take Profit in pips (alternativa a tp) |
| `comment` | `str` | No | `""` | Commento dell'ordine (visibile nel terminale) |
| `magic` | `int` | No | `0` | Magic number per l'identificazione dell'ordine |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `int` | Numero di ticket della posizione (identificatore univoco) |

**Solleva:**

- `ValueError` se il simbolo non è specificato e non ne è impostato uno predefinito
- `RuntimeError` se l'esecuzione dell'ordine fallisce (returned_code != 10009)

---

## 🏛️ Essenziale

**Cosa fa:**

- Apre una posizione BUY al prezzo ASK corrente
- Imposta automaticamente Stop Loss e Take Profit
- Supporta sia i prezzi assoluti sia la notazione in pips
- Calcola SL/TP dai pips usando il valore point del simbolo

**Comportamenti chiave:**

- BUY: SL sotto l'ingresso, TP sopra l'ingresso
- Può usare prezzi assoluti (sl, tp) OPPURE pips (sl_pips, tp_pips)
- Calcolo dei pips: `price ± (pips × point × 10)`
- Recupera le informazioni del simbolo se si usano i pips
- Slippage predefinito: 10 points

---

## ⚡ Sotto il cofano

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Catena di chiamate:**

1. Sugar recupera il tick corrente (prezzo ASK)
2. Se sono forniti sl_pips o tp_pips, recupera le informazioni del simbolo per il valore point
3. Calcola i prezzi SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Costruisce OrderSendRequest con i campi stop_loss e take_profit
5. Invia l'ordine tramite Service → Account → gRPC
6. Restituisce il numero di ticket in caso di successo

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usarlo

**Usa `buy_market_with_sltp()` quando:**

- Ti serve la gestione del rischio fin dall'ingresso (SL/TP necessari)
- Vuoi impostare SL/TP in pips (più facile che calcolare i prezzi)
- Implementi strategie automatiche con rischio/rendimento fisso
- Hai bisogno che la posizione si apra subito protetta

**Non usarlo quando:**

- Vuoi aggiungere SL/TP più tardi (usa `buy_market()` e poi `modify_position_sltp()`)
- Ti serve una logica complessa di modifica degli ordini
- SL/TP non sono necessari all'inizio

---

## 🔗 Esempi

### Esempio 1: usando i pips (consigliato)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Apri un BUY con SL di 50 pips e TP di 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips sotto l'ingresso
        tp_pips=100,  # Take Profit 100 pips sopra l'ingresso
        comment="1:2 rischio/rendimento"
    )

    print(f"Posizione BUY aperta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Posizione BUY aperta: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Esempio 2: usando prezzi assoluti

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ottieni il prezzo corrente
    ask = await sugar.get_ask()  # 1.0850

    # Apri un BUY con prezzi SL/TP specifici
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss a 1.0800
        tp=1.0950,  # Take Profit a 1.0950
        comment="Livelli di supporto/resistenza"
    )

    print(f"BUY a {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Esempio 3: strategia di gestione del rischio

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Rischio fisso: 1% del saldo del conto
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # rischio 1%

    # Calcola il volume in base a uno SL di 50 pip
    # Per EURUSD: 1 pip = $1 per 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Semplificato

    # Apri con rischio/rendimento 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # rendimento 2x
        comment=f"rischio 1% = ${risk_amount:.2f}"
    )

    print(f"Posizione: #{ticket}")
    print(f"Rischio: ${risk_amount:.2f} (1% di ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## Insidie comuni

**Insidia 1: mescolare pips e prezzi**
```python
# ERRORE: non mescolare sl/tp con sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Prezzo assoluto
    tp_pips=100     # Pips
)
# Verranno usati entrambi, tp_pips sovrascrive tp
```

**Soluzione:** usa o i prezzi assoluti O i pips, non entrambi
```python
# Opzione 1: tutto in pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opzione 2: tutto in prezzi assoluti
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Insidia 2: direzione SL/TP errata per un BUY**
```python
# ERRORE: SL sopra l'ingresso, TP sotto l'ingresso (al contrario!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # SBAGLIATO: SL sopra l'ingresso
    tp=1.0800   # SBAGLIATO: TP sotto l'ingresso
)
# L'ordine probabilmente fallirà o si attiverà immediatamente
```

**Soluzione:** ricorda per un BUY: SL sotto, TP sopra
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Corretto: SL sotto l'ingresso (50 pips)
    tp=1.0950   # Corretto: TP sopra l'ingresso (100 pips)
)
```

**Insidia 3: SL/TP troppo vicini all'ingresso**
```python
# ERRORE: distanza minima di stop del broker non rispettata
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Troppo vicino (il minimo del broker è 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Soluzione:** controlla la distanza minima di stop del broker
```python
# Usa distanze SL/TP ragionevoli
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Sopra il minimo del broker
    tp_pips=40
)
```

---

## Consigli dei professionisti

**Consiglio 1: rapporto rischio/rendimento 1:2 rapido**
```python
# Imposta il TP a 2x lo SL per un R/R di 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Consiglio 2: usa i pips per un rischio uniforme tra i simboli**
```python
# Gli stessi valori in pips funzionano su simboli diversi
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} posizione: #{ticket}")
```

**Consiglio 3: calcola l'importo di rischio effettivo**
```python
# Controlla il rischio reale in dollari prima di operare
sl_pips = 50
volume = 0.1

# Per EURUSD: 1 pip ≈ $1 per 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Rischio: ${risk_dollars} per {volume} lots con SL di {sl_pips} pip")

if risk_dollars <= 100:  # Controllo del rischio massimo
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Vedi anche

- [sell_market_with_sltp](sell_market_with_sltp.md) - Apre un SELL con SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT con SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Apre un BUY senza SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifica SL/TP dopo l'apertura
