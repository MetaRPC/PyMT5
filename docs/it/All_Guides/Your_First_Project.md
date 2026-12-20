# Il tuo primo progetto in 10 minuti (Python)

> **Quick Start pratico** - Costruisci uno script PyMT5 piccolo e completo: connettiti, leggi una quotazione, fai trading con dimensionamento basato sul rischio e produci un report.

---

## Passo 0: ottieni la tua API Key

Per connetterti agli endpoint MetaRPC (`mt5.mrpc.pro:443`), ottieni la tua API key:

1. Registrati gratuitamente su [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Genera il tuo token API nella tua dashboard su [https://mrpc.pro/my](https://mrpc.pro/my).
3. Tieni il token a portata di mano — forniscilo tramite la variabile d'ambiente `MRPC_API_KEY` (oppure passa il valore letterale `TRIAL` per un primo sguardo senza chiave).

Imposta la variabile nella tua shell prima di eseguire lo script:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Hai bisogno anche di un account MT5 **demo** (login / password / server, ad es. `MetaQuotes-Demo`) — vedi [MT5 for Beginners](MT5_For_Beginners.md) per crearne uno.

---

## Passo 1: imposta il tuo progetto

L'SDK a tre livelli (`MT5Account` → `MT5Service` → `MT5Sugar`) è fornito con il repository, quindi clonalo e installa il client di basso livello:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Crea `main.py` nella radice del repo. Ogni chiamata è asincrona, quindi l'intero script viene eseguito dentro `asyncio.run(...)`.

---

## Passo 2: connettiti

PyMT5 è organizzato in **tre livelli** che puoi combinare liberamente — `MT5Account` di basso livello (gRPC grezzo), `MT5Service` di livello intermedio (oggetti tipizzati) e `MT5Sugar` di alto livello (helper in una riga). Questo progetto guida il comodo livello **Sugar**, che avvolge gli altri due:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Costruisci il client di basso livello (il session id viene generato e collegato automaticamente).
    account = MT5Account(
        user=591129415,                  # il tuo login MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # l'indirizzo del gateway MetaRPC
    )

    # Avvolgilo in Service + Sugar, con un simbolo predefinito per ogni helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Connettiti per nome broker/cluster (usa le credenziali qui sopra).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("connesso?", sugar.is_connected())
```

> Preferisci non scrivere i segreti direttamente nel codice? Leggi `user` / `password` dalle variabili d'ambiente e passa la tua API key tramite `MRPC_API_KEY` (oppure `TRIAL` per un rapido test senza chiave). Vedi [Getting Started → API Key](GETTING_STARTED.md).

---

## Passo 3: osserva il mercato

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` restituisce un `PriceInfo` con `.bid`, `.ask`, `.spread` (ask − bid, in unità di prezzo) e `.time`.

---

## Passo 4: fai trading con dimensionamento basato sul rischio

Lascia che l'SDK dimensioni la posizione per te — rischia l'1% del saldo su uno stop di 20 pips, con un target di 40 pips:

```python
    # Dimensiona un trade: rischia l'1% del saldo su uno stop di 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Controllo preliminare prima di inviare qualsiasi cosa al broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # BUY a mercato con SL/TP espressi in pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"aperta #{ticket} con {lots} lots")
```

`can_open_position()` restituisce una tupla `(can_open, reason)`; `buy_market_with_pips()` restituisce il **ticket della posizione**.

---

## Passo 5: gestisci e produci il report

```python
    print("posizioni aperte:", await sugar.count_open_positions())
    print("P&L fluttuante:", await sugar.get_total_profit())

    # Riordina per la demo — chiudi tutto ciò che abbiamo aperto.
    await sugar.close_all_positions()

    # Riepilogo giornaliero, direttamente dallo storico delle posizioni.
    stats = await sugar.get_daily_stats()
    print(f"oggi: {stats.deals_count} operazioni, netto {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` restituisce quante posizioni ha chiuso; `get_daily_stats()` restituisce un `DailyStats` con `.deals_count`, `.profit`, `.volume`, `.commission` e `.swap`.

---

## Passo 6: eseguilo

```bash
python main.py
```

Dovresti vedere il flag di connessione, la quotazione live, il ticket aperto e il riepilogo giornaliero, ad es.:

```
connesso? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
aperta #123456789 con 0.5 lots
posizioni aperte: 1
P&L fluttuante: -0.17
oggi: 1 operazioni, netto -0.02
```

---

## 🚀 Dove andare dopo

Congratulazioni! Hai costruito un ciclo completo connetti → quotazione → trade → report. Il prossimo passo:

- Fai streaming dei prezzi live → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Cicli di strategia → **[Strategies Overview](../Strategies/Strategies.Master.Overview.md)**.
- Ogni helper → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 metodi + 7 proprietà).
- API completa del terminale → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 metodi).
