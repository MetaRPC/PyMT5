# Annullare l'iscrizione alla profondità del mercato

> **Richiesta:** annulla l'iscrizione agli aggiornamenti di Profondità di mercato (libro degli ordini) per un simbolo.

**Informazioni sull'API:**

* **API Python:** `MT5Account.market_book_release(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.MarketInfo`
* **Definizione Proto:** `MarketBookRelease` (definito in `mt5-term-api-market-info.proto`)
* **Enum in questo metodo:** 0 enum (risultato booleano semplice)

### RPC

* **Servizio:** `mt5_term_api.MarketInfo`
* **Metodo:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Client di basso livello (generato):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Chiude la Profondità di mercato (DOM) per un simbolo e annulla l'iscrizione agli aggiornamenti.

        Returns:
            MarketBookReleaseData: Risultato dell'annullamento dell'iscrizione.
        """
```

**Messaggio di richiesta:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nome del simbolo (ad es. "EURUSD")            |
| `deadline`           | `Optional[datetime]`           | Scadenza per l'operazione (opzionale)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare la richiesta (opzionale) |

---

## ⬆️ Output

Restituisce un oggetto `MarketBookReleaseData`.

**Campi di MarketBookReleaseData:**

| Campo                  | Tipo   | Descrizione                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True se l'annullamento dell'iscrizione è andato a buon fine |

---

## 💬 Solo l'essenziale

* **Che cos'è.** Annulla l'iscrizione ai dati di mercato di Livello 2 (libro degli ordini) per un simbolo.
* **Perché ti serve.** Liberare le risorse e smettere di ricevere aggiornamenti DOM quando non servono più.
* **Buona pratica.** Chiamalo sempre al termine del monitoraggio del DOM per liberare le risorse.

---

## 🎯 Scopo

Usalo per:

* Annullare l'iscrizione agli aggiornamenti DOM
* Liberare le risorse di sistema
* Fare pulizia dopo l'analisi del DOM
* Interrompere il monitoraggio della profondità di mercato
* Gestire il ciclo di vita dell'iscrizione
* Ridurre l'uso di banda

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[MarketBookRelease - Come funziona](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_with_reconnect`.
* **Pulizia delle risorse:** chiamalo sempre al termine del monitoraggio del DOM.
* **Nessun errore se non iscritto:** è sicuro da chiamare anche se non sei attualmente iscritto.
* **Per singolo simbolo:** ogni simbolo deve essere rilasciato separatamente.
* **Abbinato ad add:** ogni `market_book_add` dovrebbe avere un corrispondente `market_book_release`.
* **Pulizia della sessione:** le iscrizioni persistono finché non vengono rilasciate esplicitamente o la sessione termina.
* **Verifica il successo:** verifica sempre che `closed_successfully == True`.

---

## 🔗 Esempi di utilizzo

### 1) Annullamento base dell'iscrizione

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # Iscriviti al DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM di {symbol}")

        # Esegui un'analisi...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} livelli DOM")

        # Annulla l'iscrizione quando hai finito
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM di {symbol} rilasciato")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Pattern con context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager per la pulizia automatica dell'iscrizione DOM"""
    try:
        # Iscriviti
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Impossibile iscriversi al DOM di {symbol}")

        print(f"[SUBSCRIBED] DOM di {symbol}")
        yield
    finally:
        # Rilascia sempre all'uscita
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM di {symbol}")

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

    try:
        async with dom_subscription(account, "EURUSD"):
            # Qui il DOM è attivo
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} livelli DOM")
        # Qui il DOM viene rilasciato automaticamente

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Rilasciare più simboli

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Iscriviti a più simboli
        print("[SUBSCRIBING] A più simboli...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} sottoscritto")

        # Esegui un'analisi...
        await asyncio.sleep(5)

        # Rilascia tutti i simboli
        print("\n[RELEASING] Tutte le iscrizioni...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} rilasciato")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Gestione degli errori e pulizia

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"
    subscribed = False

    try:
        # Iscriviti
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Impossibile iscriversi a {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM di {symbol}")

        # Esegui l'analisi
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} livelli")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Errore imprevisto: {e}")

    finally:
        # Fai sempre la pulizia se iscritto
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM di {symbol} rilasciato correttamente")
                else:
                    print(f"[WARNING] Impossibile rilasciare il DOM di {symbol}")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Classe manager delle iscrizioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Iscriviti al DOM con tracciamento"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Totale: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Impossibile iscriversi a {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Annulla l'iscrizione al DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} non è tra le iscrizioni attive")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Rimanenti: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Impossibile annullare l'iscrizione di {symbol}")
            return False

    async def release_all(self):
        """Rilascia tutte le iscrizioni attive"""
        print(f"[RELEASING] Tutte le {len(self.active_subscriptions)} iscrizioni...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Tutte le iscrizioni rilasciate")

    def list_active(self):
        """Elenca tutte le iscrizioni attive"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Iscriviti a più simboli
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Iscrizioni: {manager.list_active()}")

        # Esegui un'analisi...
        await asyncio.sleep(5)

        # Rilascia un simbolo specifico
        await manager.unsubscribe("GBPUSD")

        # Rilascia tutte quelle rimanenti
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Helper per snapshot temporaneo del DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Funzione helper per ottenere rapidamente uno snapshot del DOM con pulizia automatica.
    Iscriviti -> Ottieni i dati -> Rilascia
    """
    try:
        # Iscriviti
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Impossibile iscriversi a {symbol}")
            return None

        # Ottieni i dati DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Rilascia sempre
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Errore durante la pulizia: {e}")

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

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Ottenimento del DOM di {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Livelli: {len(dom_data.mql_book_infos)}")
                print(f"  Volume BUY: {buy_volume:.2f} lots")
                print(f"  Volume SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Breve pausa tra gli snapshot

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vedi anche

* [MarketBookAdd](./market_book_add.md) - Iscriviti agli aggiornamenti DOM
* [MarketBookGet](./market_book_get.md) - Ottieni i dati DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Gestisci i simboli di Market Watch
