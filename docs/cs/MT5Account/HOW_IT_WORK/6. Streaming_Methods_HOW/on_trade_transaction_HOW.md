## on_trade_transaction — Jak to funguje

---

## 📌 Přehled

`on_trade_transaction()` je nízkoúrovňová streamovací metoda pro příjem **atomických obchodních transakcí** v reálném čase.

Každá transakce odráží **jednu konkrétní obchodní akci nebo přechod stavu**, například:

* objevení se pokynu
* změnu stavu pokynu
* provedení
* uzavření

Na rozdíl od agregovaných obchodních streamů je tato metoda navržena pro **audit, ladění a obnovení kompletní historie událostí**.

V tomto příkladu se `on_trade_transaction()` používá ke **sledování životního cyklu pokynu**, přičemž zaznamenává všechny jeho stavy podle `order_ticket`.

---

## Signatura metody

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Klíčové vlastnosti:

* asynchronní stream (`async for`)
* vrací atomické obchodní transakce
* neagreguje události
* neukládá historii
* navržena pro detailní analýzu obchodních procesů

---

## 🧩 Příklad kódu — Sledovač životního cyklu pokynu

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> seznam stavů

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Pokyn #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nZastavuji sledovač životního cyklu...")
        print(f"\nSledováno {len(order_states)} pokynů")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Přihlášení ke streamu obchodních transakcí

```python
async for tx_data in account.on_trade_transaction():
```

Vytvoří se odběr nízkoúrovňového obchodního streamu:

* server posílá každou obchodní transakci
* události přicházejí tak, jak nastávají
* stream neagreguje ani nefiltruje data

Každá iterace smyčky je **jedna atomická událost**.

---

### 2️⃣ Extrakce transakce

```python
tx = tx_data.trade_transaction
```

`trade_transaction` popisuje jednu obchodní akci a obsahuje:

* identifikátor pokynu (`order_ticket`)
* aktuální stav pokynu (`order_state`)
* typ operace
* cenu a objem

Toto je minimální jednotka obchodní historie.

---

### 3️⃣ Filtrování transakcí pokynů

```python
if tx.order_ticket > 0:
```

Ne každá obchodní transakce se vztahuje k pokynům.

Filtrování umožňuje:

* vyloučit servisní a nerelevantní události
* zaměřit se na životní cyklus pokynu
* nemíchat různé typy obchodních entit

---

### 4️⃣ Inicializace historie pokynu

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Při prvním objevení `order_ticket`:

* se vytvoří nový záznam
* se zahájí sběr historie stavů
* následné události se přidávají postupně

---

### 5️⃣ Zaznamenání stavu pokynu

```python
order_states[tx.order_ticket].append({...})
```

Každá transakce se uloží jako krok životního cyklu:

* stav pokynu
* typ operace
* parametry obchodu

Metoda `on_trade_transaction()` neukládá historii — to je odpovědnost uživatele.

---

### 6️⃣ Rekonstrukce životního cyklu

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Historie pokynu se při každé nové události zobrazí kompletně:

* je viditelná sekvence přechodů
* vhodné pro analýzu chování pokynu
* užitečné pro diagnostiku a audit

Jde o diagnostickou techniku, nikoli o povinný vzor.

---

### 7️⃣ Ukončení streamu

V tomto příkladu stream běží neomezeně:

* ukončení je ruční (`Ctrl+C`)
* `KeyboardInterrupt` je zachycen
* připojení se správně uzavře

---

## Finální model odpovědnosti

**`on_trade_transaction()`**:

* dodává atomické obchodní transakce
* odráží každý krok obchodního procesu
* neagreguje ani neinterpretuje události
* neukládá historii

**Uživatelský kód**:

* seskupuje transakce
* rekonstruuje životní cykly
* provádí audit a analýzu
* buduje diagnostické nástroje

---

## Shrnutí

Tento příklad ilustruje vzor event sourcingu na úrovni transakcí:

**přihlásit se → přijímat atomické události → seskupit podle entity → rekonstruovat životní cyklus**

Klíčové body:

* `on_trade_transaction()` dodává atomické obchodní události, nikoli agregovaný stav
* každá událost představuje jeden krok v obchodním procesu
* uživatelský kód je odpovědný za:
  * seskupení událostí (podle `order_ticket`)
  * zachování jejich pořadí
  * rekonstrukci významu na vyšší úrovni (životní cyklus pokynu)

API vystupuje čistě jako zdroj faktů, zatímco veškerá interpretace, budování historie a analýza zůstávají plně na straně uživatele.
