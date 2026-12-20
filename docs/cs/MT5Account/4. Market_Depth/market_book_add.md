# Přihlášení k odběru hloubky trhu (DOM)

> **Požadavek:** Přihlášení k odběru aktualizací hloubky trhu (kniha pokynů) pro symbol.

**Informace o API:**

* **Python API:** `MT5Account.market_book_add(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto definice:** `MarketBookAdd` (definováno v `mt5-term-api-market-info.proto`)
* **Enumy v této metodě:** 0 enumů (jednoduchý boolean výsledek)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Nízkoúrovňový klient (generovaný):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Otevře hloubku trhu (DOM) pro symbol a přihlásí se k odběru aktualizací.

        Vrací:
            MarketBookAddData: Výsledek odběru.
        """
```

**Zpráva požadavku:**

```protobuf
MarketBookAddRequest {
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

Vrací objekt `MarketBookAddData`.

**Pole MarketBookAddData:**

| Pole                   | Typ    | Popis                                |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, pokud byl odběr úspěšný        |

---

## 💬 Jen to podstatné

* **Co to je.** Přihlásí se k odběru tržních dat úrovně 2 (kniha pokynů) pro symbol.
* **Proč to potřebujete.** Je vyžadováno předtím, než můžete zavolat `market_book_get` pro získání dat DOM.
* **Jednorázový odběr.** Zavolejte jednou pro každý symbol, poté pro načítání dat používejte `market_book_get`.

---

## 🎯 Účel

Použijte jej k:

* Přihlášení k odběru aktualizací hloubky trhu (DOM)
* Umožnění přístupu k datům úrovně 2 pro symbol
* Přípravě na analýzu knihy pokynů
* Sledování úrovní likvidity bid/ask
* Analýze mikrostruktury trhu

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[market_book_add - Jak to funguje](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Vyžadován odběr:** Před `market_book_get` je nutné zavolat tuto metodu.
* **Symbol musí být vybrán:** Před přihlášením k odběru zajistěte, aby byl symbol v Market Watch.
* **Podpora brokera:** Ne všichni brokeři poskytují data DOM.
* **Úklid prostředků:** Po dokončení zavolejte `market_book_release` pro odhlášení.
* **Jeden odběr:** K odběru se stačí přihlásit jednou pro každý symbol.
* **Zkontrolujte úspěch:** Vždy ověřte `opened_successfully == True`.

---

## 🔗 Příklady použití

### 1) Přihlášení k odběru DOM pro EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # Přihlášení k odběru DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[ÚSPĚCH] Přihlášeno k odběru DOM pro EURUSD")
        else:
            print(f"[SELHALO] Nepodařilo se přihlásit k odběru DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Přihlášení k odběru a ověření

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Nejprve zajistěte, aby byl symbol vybrán v Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} vybrán v Market Watch")

        # Nyní se přihlaste k odběru DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Úspěšně přihlášeno k odběru DOM pro {symbol}")

            # Ověření získáním dat DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM má {len(dom_data.mql_book_infos)} úrovní")
        else:
            print(f"[2] Nepodařilo se přihlásit k odběru DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Přihlášení k odběru více symbolů

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM přihlášeno k odběru")
            else:
                print(f"[SELHALO] {symbol} - Nepodařilo se přihlásit k odběru")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Přihlášení k odběru s ošetřením chyb

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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

    try:
        # Přihlášení k odběru DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[ÚSPĚCH] Přihlášeno k odběru DOM pro {symbol}")
            return True
        else:
            print(f"[VAROVÁNÍ] Odběr vrátil false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[CHYBA API] {e}")
        return False

    except Exception as e:
        print(f"[CHYBA] Neočekávaná chyba: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Kontrola podpory DOM u brokera

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Kontrola podpory DOM pro symboly:\n")
        print(f"{'Symbol':<10} {'Podpora DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Pokus o získání dat DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'ANO ('+str(len(dom_data.mql_book_infos))+' úrovní)':<15}")
                    else:
                        print(f"{symbol:<10} {'ŽÁDNÁ DATA':<15}")

                    # Úklid
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NEPODPOROVÁNO':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'CHYBA':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Přihlášení k odběru a sledování DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Přihlášení k odběru a sledování DOM po zadanou dobu"""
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
        # Přihlášení k odběru DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[SELHALO] Nepodařilo se přihlásit k odběru DOM pro {symbol}")
            return

        print(f"[PŘIHLÁŠENO] Sledování DOM pro {symbol} po dobu {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Získání aktuálního stavu DOM
            dom_data = await account.market_book_get(symbol)

            # Vymazání obrazovky
            print("\033[2J\033[H")

            print(f"=== Hloubka trhu {symbol} ===")
            print(f"Celkem úrovní: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Cena':<15} {'Objem':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Zobrazit prvních 10 úrovní
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Aktualizace každou sekundu

        # Po dokončení se odhlásit
        await account.market_book_release(symbol)
        print(f"\n[ODHLÁŠENO] Sledování DOM pro {symbol} zastaveno")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Viz také

* [MarketBookGet](./market_book_get.md) - Získání aktuálních dat DOM
* [MarketBookRelease](./market_book_release.md) - Odhlášení z odběru DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Přidání symbolu do Market Watch
