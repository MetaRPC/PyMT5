# Mabilis na Kumonekta sa MT5 Cluster (`quick_connect`)

> **Metodong Sugar:** Pinakamadaling paraan para kumonekta sa MT5 server gamit ang pangalan ng cluster.

**Impormasyon ng API:**

* **Metode:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Ibinabalik:** None (mag-throw ng exception kapag nabigo)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | Oo | - | Identifier ng MT5 cluster (hal. `"FxPro-MT5 Demo"`) |
| `timeout_seconds` | `int` | Hindi | `30` | Segundo na hihintayin bago maging handa ang terminal |
| `**kwargs` | - | Hindi | - | Nakareserba para sa mga opsyon ng koneksyon sa hinaharap |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `None` | Walang ibinabalik kapag tagumpay; mag-throw ng exception kapag nabigo |

**Maaaring mag-throw ng:**

- `RuntimeError` kung hindi ma-access ang credentials sa MT5Account
- `Exception` kung nabigo ang koneksyon sa cluster

---

## 🏛️ Mahahalaga

**Ano ang ginagawa nito:**

- Kumokonekta sa MT5 server gamit ang pangalan ng cluster
- Gumagamit ng credentials mula sa MT5Account
- Pinapatunayan ang koneksyon sa terminal
- Hihintayin hanggang 30 segundo (o ayon sa timeout) hanggang handa ang terminal
- Ina-update ang session GUID mula sa server

**Pangunahing kilos:**

- Pinakasimpleng paraan ng koneksyon (pangalan ng cluster lang ang kailangan)
- Gumagamit ng `connect_by_server_name` sa loob
- Naghihintay hanggang handa ang terminal o maubos ang timeout
- Mainam para sa reconnect o paglipat ng account

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.quick_connect()
    ↓ pinapatunayan ang credentials
    ↓ tumatawag sa
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ naghihintay na handa ang terminal (timeout 30s)
    ↓ ina-update ang session GUID
```

**Kadena ng tawag:**

1. Ina-access ng Sugar ang MT5Account sa ilalim
2. Pinapatunayan na may `user` at `password`
3. Tumatawag sa `Account.connect_by_server_name()` gamit ang cluster name
4. Nagpapadala ang Account ng gRPC na `ConnectEx` sa terminal
5. Pinapatunayan ng terminal ang credentials at kumokonekta
6. Naghihintay ng `terminal_is_alive` na may timeout na 30 segundo
7. Ina-update ang session GUID mula sa tugon ng server
8. Bumabalik kapag tagumpay o mag-throw ng exception

**Kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Kailan Gamitin

**Gamitin ang `quick_connect()` kapag:**

- Unang koneksyon sa MT5 server
- Nagre-reconnect pagkatapos maputol
- Nagpapalit sa pagitan ng demo/live cluster
- Kailangan mo ng simpleng koneksyon, walang maraming setup

**Huwag gamitin kapag:**

- Kailangan mo ng custom na parameter ng koneksyon
- Hindi mo alam ang pangalan ng cluster
- Gusto mo ng non-blocking na koneksyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Koneksyon

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Gumawa ng account na may credentials
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Kumonekta sa FxPro demo cluster
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Matagumpay na nakonekta")

    # Suriin ang koneksyon
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
```

### Halimbawa 2: Kumonekta na May Custom Timeout

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Bigyan ng hanggang 60 segundo bago maging handa ang terminal
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Nakonekta")
```

### Halimbawa 3: Auto-Reconnect Kapag Nabigo

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Pagsubok na kumonekta {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Matagumpay na nakonekta")
            break

        except Exception as e:
            print(f"Nabigo ang pagsubok {attempt}: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 na segundo
                print(f"Susubukan ulit sa loob ng {wait_time} segundo...")
                await asyncio.sleep(wait_time)
            else:
                print("Lahat ng pagsubok na kumonekta ay nabigo")
                raise

    # Patunayan ang koneksyon
    if await sugar.ping():
        print("Tumutugon ang server")
```

---

## Karaniwang Bitag

**Bitag 1: Mali ang pangalan ng cluster**
```python
# ERROR: Wala ang cluster o maling spelling
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Mali ang gitling
except Exception as e:
    print(e)  # Nabigo ang koneksyon
```

**Solusyon:** Gamitin ang eksaktong pangalan ng cluster mula sa broker
```python
# Kunin ang cluster name sa dokumentasyon ng broker mo
await sugar.quick_connect("FxPro-MT5 Demo")  # Tama
```

**Bitag 2: Walang naka-set na credentials**
```python
# ERROR: MT5Account na walang credentials
account = MT5Account(id_=uuid4())  # Walang user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Solusyon:** Laging gamitin ang `create()` na may credentials
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Bitag 3: Hindi hinahawakan ang pagkabigo ng koneksyon**

```python
# Walang error handling
await sugar.quick_connect("FxPro-MT5 Demo")
# Kapag nabigo, maaaring mag-crash ang program
```

**Solusyon:** Balutin sa try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Nakonekta")
except Exception as e:
    print(f"Nabigo ang koneksyon: {e}")
    # Ayusin nang maayos
```

---

## Mga Tip

**Tip 1: Ilagay ang cluster name sa config**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Tip 2: Patunayan ang koneksyon pagkatapos kumonekta**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Suriin ang channel at server
assert sugar.is_connected(), "Hindi nakakonekta ang channel"
assert await sugar.ping(), "Hindi tumutugon ang server"

print("Ganap na nakonekta at napatunayan")
```

**Tip 3: Magpalit sa pagitan ng demo at live**
```python
# Kumonekta sa demo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Nagte-trade sa DEMO")

# Mamaya: lumipat sa live (kung ibang account ang credentials)
# Tandaan: Kailangan ng bagong MT5Account na may live credentials
# Ang quick_connect() ay gumagamit ng kasalukuyang credentials
```

**Tip 4: Gumamit ng context para sa auto cleanup**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Mga operasyon sa trading
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    finally:
        # Linisin kung kailangan
        print("Tapos na ang session")
```

---

## 📚 Tingnan Rin

- [is_connected](is_connected.md) - Suriin ang status ng koneksyon
- [ping](ping.md) - Subukan kung tumutugon ang server