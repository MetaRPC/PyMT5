# MT5Sugar - Panoramica generale

> Metodi di comodo di alto livello per l'automazione del trading su MetaTrader 5 in Python

**MT5Sugar** incapsula un'istanza `MT5Service` (composizione, non ereditarietà) e aggiunge metodi di comodo per:

- Dimensionamento delle posizioni basato sul rischio (rischio percentuale, SL/TP basati sui pip)
- Normalizzazione automatica di volume e prezzo
- Operazioni in blocco (chiusura di tutte le posizioni, gestione di più ordini)
- Analisi storica e statistiche
- Validazione pre-trade e controllo del margine
- Monitoraggio del P/L in tempo reale e tracciamento delle posizioni
- Gestione semplificata della connessione

---

## Navigazione per categoria

### 🔌 [01] CONNESSIONE

**Connessione al terminale MT5 e verifica dello stato della connessione**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `quick_connect()` | Connessione tramite il nome del cluster (CONSIGLIATO) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Verifica se la connessione a MT5 è attiva | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Verifica che la connessione sia viva | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] PROPRIETÀ DEL CONTO

**Accesso rapido al saldo del conto e alle metriche di margine**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `get_balance()` | Saldo del conto (solo profitto realizzato) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity corrente (saldo + P/L flottante) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margine attualmente utilizzato | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margine disponibile per nuove posizioni | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Livello di margine in percentuale (Equity / Margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Profitto/perdita flottante totale di tutte le posizioni aperte | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Istantanea completa del conto in una sola chiamata | [Docs](2.%20Account_Properties/get_account_info.md) |

**Sintassi come proprietà:**

- `balance` -- proprietà async, equivalente a `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Strutture dati:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PREZZI E QUOTAZIONI

**Lavorare con i prezzi di mercato correnti**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `get_bid()` | Prezzo BID corrente per il simbolo | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Prezzo ASK corrente per il simbolo | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread corrente (ASK - BID) in unità di prezzo | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Istantanea completa del prezzo (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Attende un prezzo valido con timeout | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Strutture dati:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] TRADING SEMPLICE

**Piazzare ordini a mercato e pendenti senza SL/TP**

#### Ordini a mercato

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `buy_market()` | BUY al prezzo ASK corrente | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL al prezzo BID corrente | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Ordini pendenti

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- acquisto al di sotto del prezzo corrente | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- vendita al di sopra del prezzo corrente | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- acquisto al di sopra del prezzo corrente (breakout) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- vendita al di sotto del prezzo corrente (breakdown) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING CON SL/TP

**Piazzare ordini con Stop Loss e Take Profit in un'unica chiamata**

Supporta sia i valori di prezzo assoluti sia la notazione basata sui pip tramite i parametri `sl_pips` / `tp_pips`.

#### Ordini a mercato con SL/TP

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY con SL/TP (prezzi o pip) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL con SL/TP (prezzi o pip) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Ordini pendenti con SL/TP

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit con SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit con SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Esempio:**
```python
# BUY EURUSD: SL di 50 pip, TP di 100 pip (R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] GESTIONE DELLE POSIZIONI

**Modificare e chiudere le posizioni esistenti**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `close_position()` | Chiude l'intera posizione per ticket | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Chiusura parziale con il volume specificato | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Chiude tutte le posizioni aperte (facoltativamente per simbolo) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Modifica SL e/o TP (passa None per conservare) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Modifica solo lo Stop Loss | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Modifica solo il Take Profit | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] INFORMAZIONI SULLE POSIZIONI

**Interrogare e analizzare le posizioni aperte**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `get_open_positions()` | Ottiene tutte le posizioni aperte | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Ottiene una posizione specifica per ticket (None se non trovata) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Ottiene tutte le posizioni per un simbolo specifico | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Verifica se esistono posizioni (facoltativamente per simbolo) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Numero totale di posizioni aperte | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | P/L flottante totale su tutte le posizioni | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L flottante per un simbolo specifico | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Strutture dati:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] STORICO E STATISTICHE

**Recuperare lo storico di trading e le analisi delle performance**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `get_deals()` | Posizioni chiuse nel periodo specificato | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | P/L realizzato totale per il periodo specificato | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Statistiche giornaliere complete | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Wrapper di comodo per `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (da lunedì a ora)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Wrapper di comodo per `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Strutture dati:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] INFORMAZIONI SUI SIMBOLI

**Proprietà dei simboli e condizioni di trading**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `get_symbol_info()` | Parametri completi del simbolo in una sola chiamata | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Elenco di tutti i simboli disponibili sul broker | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Verifica se il simbolo esiste ed è disponibile | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Distanza minima SL/TP in points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Precisione decimale del prezzo del simbolo | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Strutture dati:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] GESTIONE DEL RISCHIO

**Dimensionamento delle posizioni, calcolo del margine e validazione pre-trade**

| Metodo | Descrizione | Documentazione |
|--------|-------------|---------------|
| `calculate_position_size()` | Calcolo automatico della dimensione del lotto in base alla percentuale di rischio | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margine necessario per una posizione specifica | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Validazione pre-trade completa tramite order_check di MT5 | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume massimo negoziabile per il simbolo | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Esempio:**
```python
# Calcolo automatico della dimensione del lotto per rischiare il 2% con SL di 50 pip
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Casi d'uso comuni

### 1. Ordine a mercato semplice
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Posizione aperta: #{ticket}")
```

### 2. Ordine a mercato con SL/TP in pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} aperto (R:R 1:2)")
```

### 3. Dimensionamento della posizione basato sul rischio
```python
symbol = "EURUSD"
risk_percent = 2.0      # Rischia il 2% del saldo
sl_pips = 50            # Stop loss di 50 pip

# Calcola automaticamente la dimensione del lotto
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Valida prima di operare
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Impossibile operare: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Posizione #{ticket} aperta (rischio {risk_percent}%)")
```

### 4. Flusso di trading completo
```python
# Passo 1: connessione
await sugar.quick_connect("FxPro-MT5 Demo")

# Passo 2: controlla il simbolo
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Simbolo non disponibile")

# Passo 3: calcola la dimensione della posizione (rischio 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Passo 4: valida
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Impossibile operare: {reason}")

# Passo 5: opera
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Posizione #{ticket} aperta")
```

### 5. Monitorare le posizioni e chiudere in caso di drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P/L flottante: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown di $500 -- chiusura di tutte le posizioni")
    closed_count = await sugar.close_all_positions()
    print(f"Chiuse {closed_count} posizioni")
```

### 6. Report giornaliero delle performance
```python
info = await sugar.get_account_info()
print(f"Account: #{info.login}, Saldo: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Oggi -- Deals: {stats.deals_count}, Profitto: ${stats.profit:.2f}")
```

### 7. Analisi specifica per simbolo
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} ha una posizione aperta: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} P/L flottante: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Chiuse {closed} posizioni per {symbol}")
```

### 8. Ordine pendente con validazione
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Ottieni il prezzo corrente
price_info = await sugar.get_price_info(symbol)
print(f"Bid attuale: {price_info.bid}, ask: {price_info.ask}")

# Valida il margine
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Margine insufficiente")

# Piazza un Buy Limit al di sotto del prezzo corrente
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit piazzato: #{ticket}")
```

### 9. Monitoraggio delle performance settimanali
```python
deals = await sugar.get_deals_this_week()
print(f"Trade di questa settimana: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Tasso di successo: {win_rate:.1f}%")
    print(f"Profitto totale: ${total_profit:.2f}")
```

### 10. Portafoglio multi-simbolo
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("STATO DEL PORTAFOGLIO")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} posizioni, P/L: ${profit:.2f}")

print(f"\nP/L flottante totale: ${total_floating:.2f}")
```

---

## Documentazione correlata

- **MT5Account** -- Metodi gRPC/Proto di basso livello | [MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Livello di servizio intermedio | [MT5Service Overview](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (questo documento) -- Metodi di comodo di alto livello

---

## Architettura

```
MT5Sugar (High-level)  <-- You are here
    |  Simplified trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  Type conversion, timeout management
    v
MT5Account (Low-level)
    |  Direct gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**Confronto tra i livelli:**

| Caratteristica | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Complessità | Proto di basso livello | Tipizzato di livello intermedio | Comodità di alto livello |
| Curva di apprendimento | Ripida | Moderata | Dolce |
| Verbosità | Alta | Media | Bassa |
| Gestione del rischio | Manuale | Manuale | Integrata |
| Dimensionamento posizioni | Manuale | Manuale | Automatico |
| SL/TP | Solo prezzi | Solo prezzi | Pip o prezzi |
| Caso d'uso | Wrapper personalizzati | App standard | Trading bot |

---

## Convenzioni

- Tutti i metodi sono async -- usa sempre `await`
- I prezzi sono sempre assoluti (ad es. 1.08500), non relativi
- I volumi sono sempre in lots (ad es. 0.1), non in unità di valuta
- **Points** -- incremento minimo di prezzo (per 5 cifre: 0.00001)
- **Pips** -- unità standard del trader (per 5 cifre: 1 pip = 10 points = 0.0001)
- I parametri `sl_pips` / `tp_pips` accettano pip
- `get_min_stop_level()` restituisce points (non pip)
- I timeout sono integrati (tipicamente 5 secondi) -- non è necessario specificarli
- Tutti gli orari sono nell'ora del server MT5 (non l'ora locale)
- I nomi dei simboli fanno distinzione tra maiuscole e minuscole -- usa le maiuscole (ad es. "EURUSD")
- `get_profit()` restituisce il profitto lordo -- non sottrae commissione/swap. Usa `get_daily_stats()` per il valore netto
- `get_deals()` restituisce fino a 10.000 posizioni per richiesta -- suddividi gli intervalli di date ampi

---

## Best practice

### Gestione del rischio

```python
# Usa SEMPRE calculate_position_size per il trading basato sul rischio
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Good

# Non usare dimensioni di lotto fisse -- non si adattano alla dimensione del conto
# volume = 0.1  # Bad
```

### Validazione pre-trade

```python
# Valida SEMPRE prima di operare
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Impossibile operare: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Gestione degli errori

```python
# Controlla SEMPRE gli errori
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Riuscito: #{ticket}")
except RuntimeError as e:
    print(f"Trade fallito: {e}")
```

### Usa i metodi basati sui pip

```python
# Preferisci la notazione basata sui pip (più intuitiva)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Good

# Invece di calcolare i prezzi manualmente (soggetto a errori)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Bad -- calcolo manuale
```

### Gestione della connessione

```python
# Controlla la connessione prima di operare
if not sugar.is_connected():  # is_connected() è sincrono (niente await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Verifica con ping
if not await sugar.ping():
    raise RuntimeError("Connessione persa")
```

---

## Avvio rapido

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Crea le istanze
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Connessione
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Calcola la dimensione della posizione (rischio 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Valida
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Impossibile operare: {reason}")

    # 5. Opera con i pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Posizione #{ticket} aperta")
    print(f"Rischio: 2% | SL: 50 pip | TP: 100 pip | R:R 1:2")
```

---

Inizia con `buy_market_with_sltp()`, `calculate_position_size()` e `can_open_position()` -- questi tre metodi coprono l'80% delle esigenze di trading.
