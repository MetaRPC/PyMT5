# Získání vlastností účtu typu double

> **Požadavek:** konkrétní vlastnost účtu typu double z terminálu **MT5** pomocí identifikátoru vlastnosti.

**Informace o API:**

* **Nízkoúrovňové API:** `MT5Account.account_info_double(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountInformation`
* **Proto definice:** `AccountInfoDouble` (definováno v `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Nízkoúrovňový klient (generovaný):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Jen to podstatné

* **Co to je.** Získá konkrétní vlastnost účtu typu double podle ID (zůstatek, vlastní kapitál, marže atd.).
* **Proč to potřebujete.** Získání jednotlivých metrik účtu bez stahování všech dat. Užitečné pro cílené kontroly.
* **Kdy použít.** Pro více vlastností použijte `account_summary()`. Tuto metodu použijte pro dotazy na jednu vlastnost.

---

## 🎯 Účel

Použijte ji k dotazování na konkrétní číselné vlastnosti účtu:

* Kontrola zůstatku účtu před obchodováním
* Monitorování využití marže a úrovně marže
* Ověření dostupnosti volné marže
* Sledování plovoucího zisku/ztráty
* Monitorování úrovní margin call a stop out

---

## 📚 Návod

Pro detailní vysvětlení řádek po řádku s příklady viz:
**-> [account_info_double - Jak to funguje](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Signatura metody

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Zpráva požadavku:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Zpráva odpovědi:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Vstup

| Parametr      | Typ                               | Popis                                                   |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identifikátor vlastnosti určující, kterou vlastnost získat |
| `deadline`    | `datetime` (volitelné)            | Deadline pro volání gRPC (datetime v UTC)              |
| `cancellation_event` | `asyncio.Event` (volitelné) | Event pro zrušení operace                               |

**Možnosti deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. S deadline (doporučeno)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. S cancellation eventem
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Později: cancel_event.set()

# 3. Bez deadline (použije výchozí timeout, pokud je nakonfigurován)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Výstup

| Pole              | Typ       | Typ v Pythonu | Popis                                            |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Hodnota požadované vlastnosti účtu               |

**Návratová hodnota:** Metoda přímo vrací `float` (extrahovaný z `AccountInfoDoubleData.requested_value`).

---

## 🧱 Související enumy (z proto)

> **💡 Poznámka:** Tabulky uvádějí zjednodušené názvy konstant pro lepší čitelnost.
> V Python kódu můžete použít buď plný, nebo zkrácený tvar:
>
> **Plný formát:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Zkrácený formát:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Oba tvary jsou v Python protobuf platné. Pro jednoduchost doporučujeme **zkrácený formát**.

### `AccountInfoDoublePropertyType`

Definováno v `mt5-term-api-account-information.proto`.

| Konstanta | Hodnota | Popis |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Zůstatek účtu v měně vkladu |
| `ACCOUNT_CREDIT` | 1 | Kredit účtu v měně vkladu |
| `ACCOUNT_PROFIT` | 2 | Aktuální zisk účtu v měně vkladu |
| `ACCOUNT_EQUITY` | 3 | Vlastní kapitál účtu v měně vkladu |
| `ACCOUNT_MARGIN` | 4 | Použitá marže účtu v měně vkladu |
| `ACCOUNT_MARGIN_FREE` | 5 | Volná marže účtu v měně vkladu |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Úroveň marže účtu v procentech |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Úroveň margin call (v % nebo měně vkladu) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Úroveň margin stop out (v % nebo měně vkladu) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Počáteční marže (rezervovaná pro čekající pokyny) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Udržovací marže (minimální rezervovaný vlastní kapitál) |
| `ACCOUNT_ASSETS` | 11 | Aktuální aktiva účtu |
| `ACCOUNT_LIABILITIES` | 12 | Aktuální závazky na účtu |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Aktuální blokovaná částka provize |

**Použití v Pythonu:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Přímý přístup ke konstantám
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# nebo použijte plný název enumu
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny metody `MT5Account` mají vestavěnou ochranu proti přechodným chybám gRPC s automatickým opětovným připojením přes `execute_with_reconnect`.
* **Výchozí timeout:** Pokud je `deadline` `None`, metoda bude čekat neomezeně dlouho (nebo do timeoutu serveru).
* **Typy vlastností:** Úrovně margin call a stop out mohou být v procentech nebo měně vkladu podle nastavení účtu.
* **Thread safety:** Všechny asynchronní metody lze bezpečně volat souběžně z více asyncio tasků.

---

## 🔗 Příklady použití

### 1) Získání zůstatku účtu

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Vytvoření instance účtu
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Nejprve se připojte
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Nastavení deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Získání zůstatku
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Zůstatek účtu: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Získání aktuálního vlastního kapitálu

```python
async def get_equity(account: MT5Account) -> float:
    """Získej aktuální vlastní kapitál účtu"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Použití:
equity = await get_equity(account)
print(f"Aktuální vlastní kapitál: ${equity:.2f}")
```

### 3) Kontrola úrovně marže před obchodováním

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Zkontroluj, zda je úroveň marže nad minimálním prahem.

    Args:
        account: instance MT5Account
        min_level: Minimální požadovaná úroveň marže (%)

    Returns:
        True, pokud je úroveň marže dostatečná

    Raises:
        ValueError: Pokud je úroveň marže pod minimem
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Úroveň marže: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Úroveň marže {margin_level:.2f}% je pod minimem {min_level:.2f}%"
        )

    return True

# Použití:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Bezpečné obchodovat")
except ValueError as e:
    print(f"[ERROR] Nelze obchodovat: {e}")
```

### 4) Získání volné marže

```python
async def get_free_margin(account: MT5Account) -> float:
    """Získej dostupnou volnou marži"""
    # Bez deadline - použije výchozí timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Použití:
free_margin = await get_free_margin(account)
print(f"Volná marže: ${free_margin:.2f}")
```

### 5) Monitorování plovoucího zisku/ztráty

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitoruj plovoucí P-L každých N sekund"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Plovoucí P-L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Chyba: {e}")

        await asyncio.sleep(interval)

# Použití:
# await monitor_profit(account, interval=5.0)  # Aktualizace každých 5 sekund
```

### 6) Kontrola více vlastností sekvenčně

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Získej komplexní informace o marži"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Získání použité marže
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Získání volné marže
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Získání úrovně marže
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Použití:
info = await get_margin_info(account)
print(f"Informace o marži:")
print(f"  Použitá: ${info.used_margin:.2f}")
print(f"  Volná: ${info.free_margin:.2f}")
print(f"  Úroveň: {info.margin_level:.2f}%")

# Poznámka: Pro lepší výkon použijte místo toho account_summary()
# pro získání všech vlastností v jediném volání
```

### 7) S cancellation eventem

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Získej zůstatek s podporou zrušení"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operace zrušena")
        raise

# Použití:
cancel_event = asyncio.Event()

# Spuštění operace
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Zrušení po 1 sekundě
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Zrušeno uživatelem")
```

---

## 🔧 Běžné vzory

### Bezpečná kontrola před obchodováním

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Zkontroluj, zda má účet dostatek volné marže k obchodování.

    Args:
        account: instance MT5Account
        required_margin: Požadovaná marže pro obchod

    Returns:
        True, pokud je k dispozici dostatečná marže
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Nedostatečná marže: potřeba ${required_margin:.2f}, k dispozici ${free_margin:.2f}")
        return False

    print(f"[OK] Dostatečná marže: ${free_margin:.2f} k dispozici")
    return True
```

### Systém varování o úrovni marže

```python
async def check_margin_warning(account: MT5Account):
    """Zkontroluj úroveň marže a varuj, pokud je příliš nízká"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Úroveň marže {level:.2f}% - Stop out hrozí!")
    elif level < 200:
        print(f"[WARNING] Úroveň marže {level:.2f}% - Zóna margin call")
    elif level < 500:
        print(f"[CAUTION] Úroveň marže {level:.2f}% - Pozorně sledujte")
    else:
        print(f"[OK] Úroveň marže {level:.2f}%")
```

### Kontrola stavu účtu

```python
async def check_account_health(account: MT5Account):
    """Komplexní kontrola stavu účtu"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Získání všech kritických metrik
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Report o stavu účtu:")
    print(f"  Zůstatek: ${balance:.2f}")
    print(f"  Vlastní kapitál: ${equity:.2f}")
    print(f"  Plovoucí P-L: ${profit:+.2f}")
    print(f"  Úroveň marže: {margin_level:.2f}%")

    # Skóre stavu
    if margin_level > 500 and equity >= balance:
        print("  Stav: [HEALTHY]")
    elif margin_level > 200:
        print("  Stav: [MODERATE]")
    else:
        print("  Stav: [RISKY]")
```

---

## 📚 Viz také

* [account_summary](./account_summary.md) - Získání všech vlastností účtu v jediném volání (DOPORUČENO)
* [account_info_integer](./account_info_integer.md) - Získání konkrétních celočíselných vlastností účtu
* [account_info_string](./account_info_string.md) - Získání konkrétních řetězcových vlastností účtu
