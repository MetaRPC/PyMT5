# Dezabonarea de la registrul de ordine

> Închide abonamentul la actualizările registrului de ordine pentru un instrument.

**Date despre API:**

* **API Python:** `MT5Account.market_book_release(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `MarketBookRelease` (definit în `mt5-term-api-market-info.proto`)
* **Enumerări:** Metoda returnează o valoare logică în obiectul rezultat și nu folosește enumerări.

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Client generat de nivel jos:** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        Închide registrul pentru instrument și oprește abonamentul la actualizări.

        Rezultat:
            MarketBookReleaseData: Rezultatul dezabonării.
        """
```

**Mesajul cererii:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // Numele instrumentului
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Numele instrumentului, de exemplu "EURUSD"                  |
| `deadline`           | `Optional[datetime]`           | Termenul-limită al operațiunii (opțional)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de anulare a cererii (opțional)        |

---

## ⬆️ Rezultat

Metoda returnează un obiect `MarketBookReleaseData`.

**Câmpurile obiectului MarketBookReleaseData:**

| Câmp                   | Tip    | Descriere                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully` | `bool` | `True` dacă dezabonarea a reușit |

---

## 💬 Pe scurt

* **Ce face.** Oprește abonamentul la datele de piață de nivel 2 pentru instrument.
* **De ce e utilă.** Oprești actualizările și eliberezi resursele când nu mai ai nevoie de date.
* **Când o folosești.** La finalul monitorizării registrului.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* opri actualizările registrului;
* elibera resursele folosite;
* închide abonamentul după analiză;
* opri monitorizarea adâncimii pieței;
* controla durata de viață a abonamentului;
* reduce traficul de rețea.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[MarketBookRelease— cum funcționează](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Eliberarea resurselor:** Apelează metoda la finalul monitorizării.
* **Abonament inactiv:** Poți apela metoda și pentru un instrument fără abonament activ.
* **Per instrument:** Închide separat abonamentul fiecărui instrument.
* **Apeluri pereche:** Pentru fiecare `market_book_add` folosește un apel corespunzător `market_book_release`.
* **Durata abonamentului:** Abonamentul rămâne activ până la dezabonarea explicită sau până la încheierea sesiunii.
* **Verificare:** Confirmă dezabonarea cu `closed_successfully == True`.

---

## 🔗 Exemple de utilizare

### 1) Închide un abonament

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

        # Activează abonamentul la registru
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[ABONAT] Registrul {symbol}")

        # Analizează datele
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALIZĂ] {len(dom_data.mql_book_infos)} niveluri în registru")

        # Închide abonamentul la final
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[DEZABONAT] Abonamentul pentru {symbol} a fost închis")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Folosește un gestionar de context

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Închide automat abonamentul la ieșirea din context."""
    try:
        # Activează abonamentul
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Abonarea la registrul {symbol} a eșuat")

        print(f"[ABONAT] Registrul {symbol}")
        yield
    finally:
        # Închide abonamentul la ieșire
        await account.market_book_release(symbol)
        print(f"[DEZABONAT] Registrul {symbol}")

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
            # Abonamentul este activ aici
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALIZĂ] {len(dom_data.mql_book_infos)} niveluri în registru")
        # Abonamentul se închide automat aici

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Închide abonamentele pentru mai multe instrumente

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
        # Activează abonamentele
        print("[ABONARE] Activez abonamentele pentru mai multe instrumente...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] Abonament activ pentru {symbol}")

        # Analizează datele
        await asyncio.sleep(5)

        # Închide toate abonamentele
        print("\n[DEZABONARE] Închid toate abonamentele...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] Abonamentul pentru {symbol} a fost închis")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Tratează erorile și eliberează resursele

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
        # Activează abonamentul
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[EROARE] Abonarea pentru {symbol} a eșuat")
            return

        subscribed = True
        print(f"[ABONAT] Registrul {symbol}")

        # Analizează datele
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALIZĂ] {len(dom_data.mql_book_infos)} niveluri")

    except ApiExceptionMT5 as e:
        print(f"[EROARE API] {e}")

    except Exception as e:
        print(f"[EROARE] Eroare neașteptată: {e}")

    finally:
        # Închide abonamentul dacă a fost activat
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[DEZABONAT] Abonamentul pentru {symbol} a fost închis")
                else:
                    print(f"[ATENȚIE] Dezabonarea pentru {symbol} a eșuat")
            except Exception as e:
                print(f"[EROARE LA DEZABONARE] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Gestionează abonamentele printr-o clasă

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Activează și înregistrează abonamentul."""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[ABONAT] {symbol} (total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[EROARE] Abonarea pentru {symbol} a eșuat")
            return False

    async def unsubscribe(self, symbol: str):
        """Închide abonamentul."""
        if symbol not in self.active_subscriptions:
            print(f"[ATENȚIE] Nu există un abonament activ pentru {symbol}")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[DEZABONAT] {symbol} (abonamente rămase: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[EROARE] Dezabonarea pentru {symbol} a eșuat")
            return False

    async def release_all(self):
        """Închide toate abonamentele active."""
        print(f"[DEZABONARE] Închid cele {len(self.active_subscriptions)} abonamente...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[GATA] Toate abonamentele au fost închise")

    def list_active(self):
        """Listează abonamentele active."""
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
        # Activează abonamentele pentru mai multe instrumente
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Abonamente: {manager.list_active()}")

        # Analizează datele
        await asyncio.sleep(5)

        # Închide abonamentul pentru instrumentul ales
        await manager.unsubscribe("GBPUSD")

        # Închide abonamentele rămase
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Citește registrul printr-un abonament temporar

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Citește o singură stare a registrului și eliberează automat resursele.
    Activează abonamentul, citește datele, apoi închide abonamentul.
    """
    try:
        # Activează abonamentul
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[EROARE] Abonarea pentru {symbol} a eșuat")
            return None

        # Citește registrul
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Închide abonamentul la ieșire
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[ATENȚIE] Eroare la dezabonare: {e}")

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
            print(f"\n[DOM] Citesc registrul {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Niveluri: {len(dom_data.mql_book_infos)}")
                print(f"  Volum la cumpărare: {buy_volume:.2f} loturi")
                print(f"  Volum la vânzare: {sell_volume:.2f} loturi")

            await asyncio.sleep(1)  # Scurtă pauză între citiri

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Vezi și

* [MarketBookAdd](./market_book_add.md) — activează abonamentul la registru.
* [MarketBookGet](./market_book_get.md) — citește registrul.
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) — gestionează instrumentele din Market Watch.
