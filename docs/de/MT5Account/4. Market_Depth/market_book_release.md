# Vom Orderbuch (Markttiefe) abmelden

> **Anfrage:** Von Aktualisierungen der Markttiefe (Depth of Market, Orderbuch) für ein Symbol abmelden.

**API-Informationen:**

* **Python API:** `MT5Account.market_book_release(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.MarketInfo`
* **Proto-Definition:** `MarketBookRelease` (definiert in `mt5-term-api-market-info.proto`)
* **Enums in dieser Methode:** 0 Enums (einfaches boolesches Ergebnis)

### RPC

* **Dienst:** `mt5_term_api.MarketInfo`
* **Methode:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Low-Level-Client (generiert):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Closes the Depth of Market (DOM) for a symbol and unsubscribes from updates.

        Returns:
            MarketBookReleaseData: Unsubscription result.
        """
```

**Anfragenachricht:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbolname
}
```

---

## 🔽 Eingabe

| Parameter            | Type                           | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Symbolname (z. B. "EURUSD")                   |
| `deadline`           | `Optional[datetime]`           | Frist für die Operation (optional)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen der Anfrage (optional)    |

---

## ⬆️ Ausgabe

Gibt ein `MarketBookReleaseData`-Objekt zurück.

**MarketBookReleaseData-Felder:**

| Field                  | Type   | Beschreibung                         |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, wenn die Abmeldung erfolgreich war|

---

## 💬 Nur das Wesentliche

* **Was es ist.** Meldet von Level-2-Marktdaten (Orderbuch) für ein Symbol ab.
* **Warum du es brauchst.** Ressourcen freigeben und den Empfang von DOM-Aktualisierungen stoppen, wenn sie nicht mehr benötigt werden.
* **Best Practice.** Immer aufrufen, wenn das Überwachen des DOM abgeschlossen ist, um Ressourcen freizugeben.

---

## 🎯 Zweck

Verwende es, um:

* Von DOM-Aktualisierungen abzumelden
* Systemressourcen freizugeben
* Nach der DOM-Analyse aufzuräumen
* Die Überwachung der Markttiefe zu stoppen
* Den Lebenszyklus der Subscription zu verwalten
* Die Bandbreitennutzung zu reduzieren

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen findest du hier:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen eingebauten Schutz gegen vorübergehende gRPC-Fehler mit automatischer Wiederverbindung über `execute_with_reconnect`.
* **Ressourcenfreigabe:** Immer aufrufen, wenn das Überwachen des DOM abgeschlossen ist.
* **Kein Fehler ohne Subscription:** Sicher aufrufbar, auch wenn aktuell keine Subscription besteht.
* **Pro Symbol:** Jedes Symbol muss separat freigegeben werden.
* **Paarweise mit add:** Zu jedem `market_book_add` sollte ein passendes `market_book_release` gehören.
* **Session-Aufräumen:** Subscriptions bleiben bestehen, bis sie explizit freigegeben werden oder die Session endet.
* **Erfolg prüfen:** Immer `closed_successfully == True` überprüfen.

---

## 🔗 Anwendungsbeispiele

### 1) Einfache Abmeldung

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

        # Für DOM anmelden
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Etwas Analyse durchführen...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-Level")

        # Nach Abschluss abmelden
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM freigegeben")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context-Manager-Muster

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
    try:
        # Anmelden
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Beim Verlassen immer freigeben
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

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
            # DOM ist hier aktiv
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM-Level")
        # DOM wird hier automatisch freigegeben

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Mehrere Symbole freigeben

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
        # Für mehrere Symbole anmelden
        print("[SUBSCRIBING] Zu mehreren Symbolen...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} abonniert")

        # Analyse durchführen...
        await asyncio.sleep(5)

        # Alle Symbole freigeben
        print("\n[RELEASING] Alle Abonnements...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} freigegeben")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Fehlerbehandlung und Aufräumen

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
        # Anmelden
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Abonnieren von {symbol} fehlgeschlagen")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Analyse durchführen
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} Level")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Unerwarteter Fehler: {e}")

    finally:
        # Immer aufräumen, falls angemeldet
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM erfolgreich freigegeben")
                else:
                    print(f"[WARNING] Freigeben von {symbol} DOM fehlgeschlagen")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Subscription-Manager-Klasse

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Subscribe to DOM with tracking"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Gesamt: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol} konnte nicht abonniert werden")
            return False

    async def unsubscribe(self, symbol: str):
        """Unsubscribe from DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} nicht in aktiven Abonnements")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Verbleibend: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol} konnte nicht abgemeldet werden")
            return False

    async def release_all(self):
        """Release all active subscriptions"""
        print(f"[RELEASING] Alle {len(self.active_subscriptions)} Abonnements...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Alle Abonnements freigegeben")

    def list_active(self):
        """List all active subscriptions"""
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
        # Für mehrere Symbole anmelden
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Abonnements: {manager.list_active()}")

        # Analyse durchführen...
        await asyncio.sleep(5)

        # Bestimmtes Symbol freigeben
        await manager.unsubscribe("GBPUSD")

        # Alle verbleibenden freigeben
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Hilfsfunktion für eine temporäre DOM-Momentaufnahme

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # Anmelden
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Abonnieren von {symbol} fehlgeschlagen")
            return None

        # DOM-Daten abrufen
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Immer freigeben
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Bereinigungsfehler: {e}")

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
            print(f"\n[SNAPSHOT] Rufe {symbol} DOM ab...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Level: {len(dom_data.mql_book_infos)}")
                print(f"  BUY-Volumen: {buy_volume:.2f} lots")
                print(f"  SELL-Volumen: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Kurze Pause zwischen Momentaufnahmen

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Siehe auch

* [MarketBookAdd](./market_book_add.md) - Für DOM-Aktualisierungen anmelden
* [MarketBookGet](./market_book_get.md) - DOM-Daten abrufen
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market-Watch-Symbole verwalten
