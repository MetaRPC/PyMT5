## market_book_get — Come funziona

---

## 📌 Panoramica

Questo esempio mostra come utilizzare il metodo asincrono di basso livello `market_book_get()` per ottenere **l'istantanea corrente della profondità di mercato (DOM)** ed eseguire **calcoli di liquidità personalizzati** per i lati BUY e SELL.

In questo scenario, la DOM viene usata come fonte dello stato istantaneo del mercato, mentre tutte le analisi e le interpretazioni vengono eseguite sul lato client.

---

## Firma del metodo

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Punti chiave:

* il metodo è asincrono e viene chiamato con `await`
* restituisce **l'istantanea corrente della DOM**, non uno stream di aggiornamenti
* non aggrega né analizza i dati
* presuppone che l'iscrizione alla DOM sia già aperta

---

## 🧩 Esempio di codice — Calcolare la liquidità totale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Aprire la DOM
        await account.market_book_add(symbol)

        # 2. Ottenere un'istantanea corrente della DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Calcolare il volume totale di ogni lato
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITÀ] {symbol}")
        print(f"  Livelli totali della DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volume del lato BUY: {buy_volume:.2f} lots")
        print(f"  Volume del lato SELL: {sell_volume:.2f} lots")
        print(f"  Volume totale: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SEGNALE] Liquidità nettamente superiore sul lato BUY")
            elif sell_percent > 60:
                print("  [SEGNALE] Liquidità nettamente superiore sul lato SELL")
            else:
                print("  [SEGNALE] Liquidità equilibrata")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Questo esempio illustra un calcolo completo della liquidità a livello dell'utente, basato sui dati della DOM.

---

## 🟢 Spiegazione dettagliata

---

### 1️⃣ Aprire la DOM

```python
await account.market_book_add(symbol)
```

In questo passaggio:

* il terminal inizia a mantenere il libro degli ordini per il simbolo
* senza questa chiamata, `market_book_get` può restituire dati vuoti

---

### 2️⃣ Ottenere un'istantanea della DOM

```python
dom_data = await account.market_book_get(symbol)
```

Il metodo restituisce:

* una lista dei livelli degli ordini `mql_book_infos`
* ogni elemento rappresenta un livello del libro degli ordini

Questa è **un'istantanea istantanea**, non uno stream.

---

### 3️⃣ Separare gli ordini per lato

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Il tipo di ordine determina il lato del mercato:

* SELL — offerte di liquidità
* BUY — domanda di liquidità

L'interpretazione del tipo viene eseguita dall'utente.

---

### 4️⃣ Aggregazione dei volumi

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

In questo passaggio:

* i volumi vengono sommati per lato
* l'API non esegue l'aggregazione

---

### 5️⃣ Analisi a livello dell'utente

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

I valori di soglia:

* vengono scelti dall'utente
* non hanno valori fissi nell'API

---

## Il ruolo del metodo di basso livello

Confine chiaro delle responsabilità:

**`market_book_get()`**:

* restituisce lo stato corrente del libro degli ordini
* non memorizza la cronologia
* non calcola la liquidità
* non genera segnali

**Codice dell'utente**:

* aggrega i volumi
* calcola le percentuali
* interpreta l'equilibrio tra domanda e offerta

---

## Riepilogo

Questo esempio illustra il pattern di analisi della DOM:

> **ottenere l'istantanea del libro degli ordini → aggregare i livelli → valutare la liquidità → trarre conclusioni**

Il metodo `market_book_get()` fornisce i dati grezzi della DOM, mentre tutte le analisi e i segnali vengono formati completamente sul lato dell'utente.
