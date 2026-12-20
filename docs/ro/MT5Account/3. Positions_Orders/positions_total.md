# Numărarea pozițiilor deschise

> Citește numărul de poziții deschise pe contul de tranzacționare.

**Date despre API:**

* **API de nivel jos:** `MT5Account.positions_total(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.TradeFunctions`
* **Definiție Protobuf:** `PositionsTotal` (definit în `mt5-term-api-trade-functions.proto`)
* **Enumerări:** Metoda nu folosește enumerări.

### RPC

* **Serviciu:** `mt5_term_api.TradeFunctions`
* **Metodă:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client generat de nivel jos:** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Pe scurt

* **Ce face.** Returnează numărul total de poziții deschise.
* **De ce e utilă.** Verifici rapid dacă ai poziții active sau dacă ai atins limita stabilită.
* **Când o folosești.** Pentru total. Pentru detalii, folosește `opened_orders()`.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* verifica dacă există poziții deschise;
* consulta totalul înainte de a plasa un ordin nou;
* impune o limită de poziții simultane;
* verifica rapid starea contului;
* limita volumul datelor transferate.

---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**-> [positions_total— cum funcționează](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Semnătura metodei

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Mesajul cererii:**

```protobuf
message Empty {
  // Cererea nu are parametri
}
```

**Mesajul răspunsului:**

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

## 🔽 Parametri

| Parametru     | Tip                     | Descriere                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opțional)   | Termen-limită pentru apelul gRPC (dată și oră în UTC)              |
| `cancellation_event` | `asyncio.Event` (opțional) | Eveniment pentru anularea operațiunii                    |

Metoda returnează doar numărul pozițiilor. Cererea nu are parametri suplimentari.

**Opțiuni pentru termenul-limită și anulare:**

```python
from datetime import datetime, timedelta, timezone

# 1. Cu termen-limită (recomandat)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Cu eveniment de anulare
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Fără termen-limită explicit (se aplică limita implicită, dacă există)
result = await account.positions_total()
```

---

## ⬆️ Rezultat - `PositionsTotalData`

| Câmp              | Tip     | Tip în Python | Descriere                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int` | Numărul pozițiilor deschise în momentul apelului |

**Valoare returnată:** Citește totalul prin atributul `total_positions` al obiectului `PositionsTotalData`.

**Accesarea totalului:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Poziții deschise: {count}")
```

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Limită de timp:** Dacă `deadline` este `None`, apelul poate aștepta până la limita impusă de server, dacă există.
* **Răspuns compact:** Pentru detaliile pozițiilor, folosește `opened_orders()`.
* **Conectare:** Apelează mai întâi `connect_by_host_port()` sau `connect_by_server_name()`.
* **Actualitate:** Totalul reflectă starea contului în momentul apelului.
* **Concurență:** Metoda poate fi apelată simultan din mai multe sarcini `asyncio`.
* **UUID:** Serverul generează identificatorul terminalului dacă nu îl transmiți. Pentru a-l stabili explicit, transmite `id_=uuid4()` constructorului.

---

## 🔗 Exemple de utilizare

### 1) Numără pozițiile deschise

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Creează instanța MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Conectează-te mai întâi
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Stabilește termenul-limită
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Citește numărul de poziții
        data = await account.positions_total(deadline=deadline)

        print(f"Număr total de poziții deschise: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verifică dacă sunt deschise poziții

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Verifică dacă există poziții deschise.

    Rezultat:
        True dacă există cel puțin o poziție deschisă
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] Poziții deschise: {data.total_positions}")
    else:
        print("[OK] Nu există poziții deschise")

    return has_positions

# Exemplu de utilizare:
if await has_open_positions(account):
    print("Contul are poziții active")
else:
    print("Contul nu are poziții active")
```

### 3) Verifică limita de poziții

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Verifică dacă numărul curent de poziții este sub limită.

    Parametri:
        account: Instanța MT5Account
        max_positions: Numărul maxim de poziții deschise

    Rezultat:
        True dacă mai poate fi deschisă o poziție
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[ATENȚIE] Limita de poziții a fost atinsă: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Mai poți deschide {remaining} poziții")
    return True

# Exemplu de utilizare:
if await check_position_limit(account, max_positions=5):
    # Plasează un ordin nou
    pass
else:
    print("Nu poți deschide o poziție nouă. Limita a fost atinsă.")
```

### 4) Urmărește numărul de poziții

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Verifică numărul de poziții la fiecare N secunde.

    Parametri:
        account: Instanța MT5Account
        interval: Intervalul de actualizare, în secunde
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] S-a deschis o poziție. Total: {count}")
                else:
                    print(f"[-] S-a închis o poziție. Total: {count}")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Poziții: {count}")

            previous_count = count

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await monitor_positions(account, interval=5.0)  # Actualizează la fiecare 5 secunde
```

### 5) Validează numărul de poziții înainte de tranzacționare

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Verifică dacă mai pot fi deschise poziții pe cont.

    Parametri:
        account: Instanța MT5Account
        max_positions: Numărul maxim de poziții simultane

    Rezultat:
        True dacă limita permite tranzacționarea
    """
    # Citește numărul de poziții
    data = await account.positions_total()
    count = data.total_positions

    # Verifică limita de poziții
    if count >= max_positions:
        print(f"[EROARE] Limita de poziții a fost atinsă: {count}/{max_positions}")
        return False

    print(f"[OK] Poziții deschise: {count}/{max_positions}")
    return True

# Exemplu de utilizare:
if await validate_can_trade(account, max_positions=10):
    # Plasează ordinul
    pass
else:
    print("Tranzacția este blocată din cauza numărului de poziții")
```

### 6) Așteaptă închiderea pozițiilor

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Așteaptă până când toate pozițiile sunt închise.

    Parametri:
        account: Instanța MT5Account
        timeout_seconds: Timpul maxim de așteptare
        check_interval: Intervalul dintre verificări

    Excepții:
        TimeoutError: Termenul expiră cât timp există poziții deschise
    """
    import time
    start_time = time.time()

    print("Aștept închiderea tuturor pozițiilor...")

    while True:
        # Verifică termenul-limită
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Sunt încă deschise {data.total_positions} poziții după {timeout_seconds} s"
            )

        # Citește numărul de poziții
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Toate pozițiile sunt închise")
            return

        print(f"[INFO] Încă aștept. Poziții deschise: {count}")
        await asyncio.sleep(check_interval)

# Exemplu de utilizare:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[EROARE] {e}")
```

### 7) Afișează alerte la atingerea pragurilor

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Afișează alerte când numărul pozițiilor atinge pragurile stabilite.

    Parametri:
        account: Instanța MT5Account
        warning_threshold: Pragul de avertizare
        critical_threshold: Pragul critic
        interval: Intervalul dintre verificări, în secunde
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITIC] Limita a fost atinsă: {count} poziții")
            elif count >= warning_threshold:
                print(f"[ATENȚIE] Numărul se apropie de limită: {count} poziții")
            else:
                print(f"[OK] Poziții: {count}")

        except Exception as e:
            print(f"[EROARE] {e}")

        await asyncio.sleep(interval)

# Exemplu de utilizare:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Compară numărul pozițiilor cu ținta

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Compară numărul curent cu ținta.

    Parametri:
        account: Instanța MT5Account
        target_positions: Numărul țintă de poziții

    Rezultat:
        Dicționar cu rezultatul comparației
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "la țintă" if difference == 0 else "peste țintă" if difference > 0 else "sub țintă"
    }

    if difference == 0:
        print(f"[OK] Ținta a fost atinsă: {current} poziții")
    elif difference > 0:
        print(f"[INFO] Cu {abs(difference)} peste țintă ({current}/{target_positions})")
    else:
        print(f"[INFO] Cu {abs(difference)} sub țintă ({current}/{target_positions})")

    return result

# Exemplu de utilizare:
result = await compare_with_target(account, target_positions=5)
print(f"Stare: {result['status']}")
```

---

## Situații frecvente

### Verificare rapidă a pozițiilor

```python
async def is_flat(account: MT5Account) -> bool:
    """Verifică dacă toate pozițiile sunt închise."""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Controlul limitei de poziții

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Verifică dacă mai poate fi deschisă o poziție."""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Verificarea riscului înainte de tranzacționare

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Verifică limita de poziții înainte de tranzacționare."""
    data = await account.positions_total()

    # Permite cel mult 10 poziții simultane
    if data.total_positions >= 10:
        print("[EROARE] Sunt deschise prea multe poziții")
        return False

    print(f"[OK] Verificarea limitei a reușit ({data.total_positions} poziții)")
    return True
```

---

## 📚 Vezi și

* [opened_orders](./opened_orders.md) — citește detaliile ordinelor și pozițiilor.
* [opened_orders_tickets](./opened_orders_tickets.md) — citește doar identificatorii.
* [positions_history](./positions_history.md) — consultă istoricul pozițiilor închise.
