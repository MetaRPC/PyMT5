# Získání celkového počtu otevřených pozic

> **Požadavek:** celkový počet aktuálně otevřených pozic na obchodním účtu.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.positions_total(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.TradeFunctions`
* **Definice proto:** `PositionsTotal` (definováno v `mt5-term-api-trade-functions.proto`)
* **Enumy v této metodě:** 0 enumů (pouze jednoduchý počet)

### RPC

* **Služba:** `mt5_term_api.TradeFunctions`
* **Metoda:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Nízkoúrovňový klient (generovaný):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získání celkového počtu otevřených pozic bez načítání podrobných dat o pozicích.
* **Proč to potřebujete.** Rychlá kontrola otevřených pozic. Užitečné pro správu rizik a obchodní logiku.
* **Kdy to použít.** Použijte, když potřebujete pouze počet. Pro úplné detaily pozic použijte `opened_orders()`.

---

## 🎯 Účel

Použijte to pro získání jednoduchého počtu otevřených pozic:

* Zjištění, zda existují nějaké otevřené pozice
* Sledování počtu pozic před zadáváním nových obchodů
* Implementace limitů pozic (max. souběžných pozic)
* Rychlá kontrola stavu bez načítání úplných dat o pozicích
* Efektivní - minimální přenos dat

---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**-> [positions_total - Jak to funguje](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Signatura metody

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Zpráva požadavku:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Zpráva odpovědi:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                     | Popis                                                   |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (volitelný)  | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelný) | Událost pro zrušení operace                    |

**Žádné další parametry** - tato metoda vrací pouze celkový počet.

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. S deadline (doporučeno)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. S událostí zrušení
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Bez deadline (použije výchozí timeout, pokud je nakonfigurován)
result = await account.positions_total()
```

---

## ⬆️ Výstup - `PositionsTotalData`

| Pole              | Typ     | Python typ  | Popis                                            |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Celkový počet aktuálně otevřených pozic           |

**Návratová hodnota:** Metoda vrací objekt `PositionsTotalData` s polem `total_positions` přístupným jako atribut.

**Přístup k počtu:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Otevřené pozice: {count}")
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně (nebo do timeoutu serveru).
* **Odlehčené:** Tato metoda vrací pouze počet - pro úplné detaily pozic použijte `opened_orders()`.
* **Vyžadováno připojení:** Před použitím této metody musíte zavolat `connect_by_host_port()` nebo `connect_by_server_name()`.
* **Počet v reálném čase:** Počet odráží aktuální stav v okamžiku volání.
* **Bezpečnost pro vlákna:** Všechny async metody lze bezpečně volat souběžně z více asyncio úloh.
* **Zacházení s UUID:** UUID instance terminálu je automaticky generováno serverem, pokud není zadáno. Pro explicitní kontrolu (např. ve streamovacích scénářích) předejte konstruktoru `id_=uuid4()`.

---

## 🔗 Příklady použití

### 1) Získání celkového počtu otevřených pozic

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Vytvoření instance účtu
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Nejprve se připojte
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Nastavení deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Získání celkového počtu pozic
        data = await account.positions_total(deadline=deadline)

        print(f"Celkem otevřených pozic: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Kontrola, zda jsou otevřené nějaké pozice

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Kontrola, zda existují nějaké otevřené pozice.

    Returns:
        True, pokud existují otevřené pozice
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} pozic otevřeno")
    else:
        print("[OK] Žádné otevřené pozice")

    return has_positions

# Použití:
if await has_open_positions(account):
    print("Účet má aktivní pozice")
else:
    print("Účet je bez pozic")
```

### 3) Kontrola limitu pozic

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Kontrola, zda je aktuální počet pozic pod limitem.

    Args:
        account: Instance MT5Account
        max_positions: Maximální povolený počet otevřených pozic

    Returns:
        True, pokud lze otevřít další pozice
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Dosažen limit pozic: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Lze otevřít ještě {remaining} pozic")
    return True

# Použití:
if await check_position_limit(account, max_positions=5):
    # Zadání nového pokynu
    pass
else:
    print("Nelze otevřít novou pozici - dosažen limit")
```

### 4) Sledování počtu pozic

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Sledování počtu pozic každých N sekund.

    Args:
        account: Instance MT5Account
        interval: Interval aktualizace v sekundách
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Pozice otevřena: celkem {count}")
                else:
                    print(f"[-] Pozice uzavřena: celkem {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Pozice: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_positions(account, interval=5.0)  # Aktualizace každých 5 sekund
```

### 5) Validace před obchodem

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Ověření, zda účet může přijmout nové pozice.

    Args:
        account: Instance MT5Account
        max_positions: Maximální povolený počet souběžných pozic

    Returns:
        True, pokud je obchodování povoleno
    """
    # Získání počtu pozic
    data = await account.positions_total()
    count = data.total_positions

    # Kontrola limitu pozic
    if count >= max_positions:
        print(f"[ERROR] Překročen limit pozic: {count}/{max_positions}")
        return False

    print(f"[OK] Aktuální pozice: {count}/{max_positions}")
    return True

# Použití:
if await validate_can_trade(account, max_positions=10):
    # Zadání pokynu
    pass
else:
    print("Obchodování zablokováno - příliš mnoho pozic")
```

### 6) Čekání na uzavření pozic

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Čekání, dokud nejsou všechny pozice uzavřeny.

    Args:
        account: Instance MT5Account
        timeout_seconds: Maximální doba čekání
        check_interval: Jak často kontrolovat

    Raises:
        TimeoutError: Pokud se pozice neuzavřou během timeoutu
    """
    import time
    start_time = time.time()

    print("Čekání na uzavření všech pozic...")

    while True:
        # Kontrola timeoutu
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} pozic stále otevřeno po {timeout_seconds}s"
            )

        # Získání počtu pozic
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Všechny pozice uzavřeny")
            return

        print(f"[INFO] Čekání... {count} pozic stále otevřeno")
        await asyncio.sleep(check_interval)

# Použití:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Systém upozornění na počet pozic

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Upozornění, když počet pozic dosáhne prahů.

    Args:
        account: Instance MT5Account
        warning_threshold: Varovat při tomto počtu
        critical_threshold: Kritické při tomto počtu
        interval: Interval kontroly v sekundách
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} pozic - na limitu!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} pozic - blíží se limitu")
            else:
                print(f"[OK] {count} pozic")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Použití:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Porovnání počtu pozic s cílem

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Porovnání aktuálních pozic s cílem.

    Args:
        account: Instance MT5Account
        target_positions: Cílový počet pozic

    Returns:
        Slovník s daty porovnání
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Přesně na cíli: {current} pozic")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} nad cílem ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} pod cílem ({current}/{target_positions})")

    return result

# Použití:
result = await compare_with_target(account, target_positions=5)
print(f"Stav: {result['status']}")
```

---

## Běžné vzory

### Rychlá kontrola pozic

```python
async def is_flat(account: MT5Account) -> bool:
    """Kontrola, zda účet nemá žádné otevřené pozice"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Ochrana limitu pozic

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Kontrola, zda lze otevřít další pozici"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Kontrola rizika před obchodováním

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Komplexní kontrola rizika před obchodováním"""
    data = await account.positions_total()

    # Ne více než 10 souběžných pozic
    if data.total_positions >= 10:
        print("[ERROR] Příliš mnoho otevřených pozic")
        return False

    print(f"[OK] Kontrola rizika prošla ({data.total_positions} pozic)")
    return True
```

---

## 📚 Viz také

* [opened_orders](./opened_orders.md) - Získání úplných detailů všech otevřených pokynů a pozic
* [opened_orders_tickets](./opened_orders_tickets.md) - Získání pouze ID ticketů (lehčí než opened_orders)
* [positions_history](./positions_history.md) - Získání historických uzavřených pozic
