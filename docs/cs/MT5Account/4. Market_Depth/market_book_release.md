# Odhlášení z odběru hloubky trhu

> **Požadavek:** Odhlášení z odběru aktualizací hloubky trhu (kniha pokynů) pro symbol.

**Informace o API:**

* **Python API:** `MT5Account.market_book_release(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto definice:** `MarketBookRelease` (definováno v `mt5-term-api-market-info.proto`)
* **Enumy v této metodě:** 0 enumů (jednoduchý boolean výsledek)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Nízkoúrovňový klient (generovaný):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Zavře hloubku trhu (DOM) pro symbol a odhlásí se z odběru aktualizací.

        Vrací:
            MarketBookReleaseData: Výsledek odhlášení.
        """
```

**Zpráva požadavku:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Název symbolu (např. "EURUSD")                |
| `deadline`           | `Optional[datetime]`           | Deadline operace (volitelné)                  |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení požadavku (volitelné)     |

---

## ⬆️ Výstup

Vrací objekt `MarketBookReleaseData`.

**Pole MarketBookReleaseData:**

| Pole                   | Typ    | Popis                                |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, pokud bylo odhlášení úspěšné   |

---

## 💬 Jen to podstatné

* **Co to je.** Odhlásí se z odběru tržních dat úrovně 2 (kniha pokynů) pro symbol.
* **Proč to potřebujete.** Uvolnění prostředků a zastavení příjmu aktualizací DOM, když už nejsou potřeba.
* **Osvědčený postup.** Po dokončení sledování DOM vždy zavolejte pro uvolnění prostředků.

---

## 🎯 Účel

Použijte jej k:

* Odhlášení z odběru aktualizací DOM
* Uvolnění systémových prostředků
* Úklidu po analýze DOM
* Zastavení sledování hloubky trhu
* Správě životního cyklu odběru
* Snížení využití šířky pásma

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[MarketBookRelease - Jak to funguje](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Úklid prostředků:** Vždy zavolejte po dokončení sledování DOM.
* **Žádná chyba, pokud není aktivní odběr:** Bezpečné volat i v případě, že aktuálně není aktivní odběr.
* **Pro každý symbol zvlášť:** Každý symbol musí být uvolněn samostatně.
* **V páru s add:** Každé `market_book_add` by mělo mít odpovídající `market_book_release`.
* **Úklid relace:** Odběry přetrvávají, dokud nejsou explicitně uvolněny nebo neskončí relace.
* **Zkontrolujte úspěch:** Vždy ověřte `closed_successfully == True`.

---

## 🔗 Příklady použití

### 1) Základní odhlášení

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

        # Přihlášení k odběru DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[PŘIHLÁŠENO] DOM pro {symbol}")

        # Provést nějakou analýzu...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALÝZA] {len(dom_data.mql_book_infos)} úrovní DOM")

        # Po dokončení se odhlásit
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[ODHLÁŠENO] DOM pro {symbol} uvolněn")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Vzor context manageru

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager pro automatický úklid odběru DOM"""
    try:
        # Přihlášení k odběru
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nepodařilo se přihlásit k odběru DOM pro {symbol}")

        print(f"[PŘIHLÁŠENO] DOM pro {symbol}")
        yield
    finally:
        # Při ukončení vždy uvolnit
        await account.market_book_release(symbol)
        print(f"[UVOLNĚNO] DOM pro {symbol}")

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
            # DOM je zde aktivní
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALÝZA] {len(dom_data.mql_book_infos)} úrovní DOM")
        # DOM se zde automaticky uvolní

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Uvolnění více symbolů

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
        # Přihlášení k odběru více symbolů
        print("[PŘIHLAŠUJI] K více symbolům...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} přihlášeno k odběru")

        # Provést analýzu...
        await asyncio.sleep(5)

        # Uvolnění všech symbolů
        print("\n[UVOLŇUJI] Všechny odběry...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} uvolněno")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Ošetření chyb a úklid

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
        # Přihlášení k odběru
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[CHYBA] Nepodařilo se přihlásit k odběru pro {symbol}")
            return

        subscribed = True
        print(f"[PŘIHLÁŠENO] DOM pro {symbol}")

        # Provést analýzu
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALÝZA] {len(dom_data.mql_book_infos)} úrovní")

    except ApiExceptionMT5 as e:
        print(f"[CHYBA API] {e}")

    except Exception as e:
        print(f"[CHYBA] Neočekávaná chyba: {e}")

    finally:
        # Pokud je aktivní odběr, vždy ukliďte
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[ÚKLID] DOM pro {symbol} úspěšně uvolněn")
                else:
                    print(f"[VAROVÁNÍ] Nepodařilo se uvolnit DOM pro {symbol}")
            except Exception as e:
                print(f"[CHYBA ÚKLIDU] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Třída pro správu odběrů

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Přihlášení k odběru DOM se sledováním"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[PŘIHLÁŠENO] {symbol} (Celkem: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[SELHALO] Nepodařilo se přihlásit k odběru pro {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Odhlášení z odběru DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[VAROVÁNÍ] {symbol} není mezi aktivními odběry")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[ODHLÁŠENO] {symbol} (Zbývá: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[SELHALO] Nepodařilo se odhlásit z odběru pro {symbol}")
            return False

    async def release_all(self):
        """Uvolnění všech aktivních odběrů"""
        print(f"[UVOLŇUJI] Všech {len(self.active_subscriptions)} odběrů...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[HOTOVO] Všechny odběry uvolněny")

    def list_active(self):
        """Výpis všech aktivních odběrů"""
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
        # Přihlášení k odběru více symbolů
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[AKTIVNÍ] Odběry: {manager.list_active()}")

        # Provést analýzu...
        await asyncio.sleep(5)

        # Uvolnění konkrétního symbolu
        await manager.unsubscribe("GBPUSD")

        # Uvolnění všech zbývajících
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Pomocná metoda pro dočasný snímek DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Pomocná funkce pro rychlé získání snímku DOM s automatickým úklidem.
    Přihlášení -> Získání dat -> Uvolnění
    """
    try:
        # Přihlášení k odběru
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[CHYBA] Nepodařilo se přihlásit k odběru pro {symbol}")
            return None

        # Získání dat DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Vždy uvolnit
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[VAROVÁNÍ] Chyba úklidu: {e}")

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
            print(f"\n[SNÍMEK] Získávání DOM pro {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Úrovně: {len(dom_data.mql_book_infos)}")
                print(f"  Objem BUY: {buy_volume:.2f} lotů")
                print(f"  Objem SELL: {sell_volume:.2f} lotů")

            await asyncio.sleep(1)  # Krátká pauza mezi snímky

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Viz také

* [MarketBookAdd](./market_book_add.md) - Přihlášení k odběru aktualizací DOM
* [MarketBookGet](./market_book_get.md) - Získání dat DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Správa symbolů v Market Watch
