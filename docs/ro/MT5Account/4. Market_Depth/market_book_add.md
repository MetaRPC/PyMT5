# Abonarea la datele din registrul de ordine (DOM)

> Abonează-te la actualizările din registrul de ordine al unui instrument.

**Date despre API:**

* **API Python:** `MT5Account.market_book_add(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.MarketInfo`
* **Definiție Protobuf:** `MarketBookAdd` (definit în `mt5-term-api-market-info.proto`)
* **Enumerări:** Metoda returnează o valoare logică în obiectul rezultat și nu folosește enumerări.

### RPC

* **Serviciu:** `mt5_term_api.MarketInfo`
* **Metodă:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Client generat de nivel jos:** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        Deschide registrul de ordine pentru instrument și activează abonamentul la actualizări.

        Rezultat:
            MarketBookAddData: Rezultatul abonării.
        """
```

**Mesajul cererii:**

```protobuf
MarketBookAddRequest {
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

Metoda returnează un obiect `MarketBookAddData`.

**Câmpurile obiectului MarketBookAddData:**

| Câmp                   | Tip    | Descriere                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully` | `bool` | `True` dacă abonarea a reușit |

---

## 💬 Pe scurt

* **Ce face.** Activează abonamentul la datele de piață de nivel 2 pentru instrument.
* **De ce e utilă.** Abonamentul trebuie activat înainte de a citi registrul cu `market_book_get`.
* **Frecvență.** Apelează metoda o singură dată pentru fiecare instrument, apoi citește datele cu `market_book_get`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* activa actualizările registrului de ordine;
* obține acces la datele de nivel 2 pentru un instrument;
* pregăti analiza registrului de ordine;
* urmări lichiditatea la cumpărare și la vânzare;
* analiza microstructura pieței.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[market_book_add— cum funcționează](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Abonament obligatoriu:** Apelează metoda înainte de `market_book_get`.
* **Selectarea instrumentului:** Verifică dacă instrumentul este în Market Watch înainte de abonare.
* **Disponibilitate:** Datele DOM depind de broker.
* **Eliberarea resurselor:** Închide abonamentul cu `market_book_release` când ai terminat.
* **Un abonament per instrument:** O singură abonare este suficientă pentru fiecare instrument.
* **Verificare:** Confirmă abonarea cu `opened_successfully == True`.

---

## 🔗 Exemple de utilizare

### 1) Abonează-te la registrul EURUSD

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
        # Activează abonamentul
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[OK] Abonament activ la registrul EURUSD")
        else:
            print(f"[EROARE] Abonarea la registru a eșuat")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Activează și verifică abonamentul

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

        # Selectează mai întâi instrumentul în Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Instrumentul {symbol} a fost selectat în Market Watch")

        # Activează abonamentul la registru
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Abonament activ la registrul {symbol}")

            # Verifică abonamentul citind registrul
            dom_data = await account.market_book_get(symbol)
            print(f"[3] Registrul are {len(dom_data.mql_book_infos)} niveluri")
        else:
            print(f"[2] Abonarea la registru a eșuat")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Abonează-te la mai multe instrumente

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
                print(f"[OK] Abonament activ pentru {symbol}")
            else:
                print(f"[EROARE] Abonarea pentru {symbol} a eșuat")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Tratează erorile de abonare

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
        # Activează abonamentul
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[OK] Abonament activ la registrul {symbol}")
            return True
        else:
            print(f"[ATENȚIE] Cererea de abonare a returnat False")
            return False

    except ApiExceptionMT5 as e:
        print(f"[EROARE API] {e}")
        return False

    except Exception as e:
        print(f"[EROARE] Eroare neașteptată: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Verifică dacă brokerul oferă date DOM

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
        print("Verific disponibilitatea datelor DOM pentru instrumente:\n")
        print(f"{'Simbol':<10} {'Date DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Încearcă să citești registrul
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'DA ('+str(len(dom_data.mql_book_infos))+' niveluri)':<15}")
                    else:
                        print(f"{symbol:<10} {'FĂRĂ DATE':<15}")

                    # Închide abonamentul
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'INDISPONIBIL':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'EROARE':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Abonează-te și monitorizează registrul

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Activează abonamentul și urmărește registrul în intervalul specificat."""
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
        # Activează abonamentul
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[EROARE] Abonarea la registrul {symbol} a eșuat")
            return

        print(f"[ABONAT] Urmăresc registrul {symbol} timp de {duration} secunde\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Citește starea curentă a registrului
            dom_data = await account.market_book_get(symbol)

            # Șterge conținutul ecranului
            print("\033[2J\033[H")

            print(f"=== Registrul de ordine pentru {symbol} ===")
            print(f"Număr total de niveluri: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tip':<10} {'Preț':<15} {'Volum':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Afișează primele 10 niveluri
                entry_type = "CUMPĂRARE" if book_entry.type in [1, 3] else "VÂNZARE"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Actualizează la fiecare secundă

        # Închide abonamentul la final
        await account.market_book_release(symbol)
        print(f"\n[DEZABONAT] Monitorizarea registrului {symbol} s-a încheiat")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Vezi și

* [MarketBookGet](./market_book_get.md) — citește starea curentă a registrului.
* [MarketBookRelease](./market_book_release.md) — închide abonamentul.
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) — adaugă instrumentul în Market Watch.
