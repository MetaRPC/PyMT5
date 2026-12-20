# Suriin ang Status ng Koneksyon (`is_connected`)

> **Metodong Sugar:** Sinusuri kung aktibo ang gRPC na koneksyon sa MT5 server.

**Impormasyon ng API:**

* **Metode:** `sugar.is_connected()`
* **Ibinabalik:** `True` kung nakakonekta, `False` kung hindi
* **Antas:** HIGH (MT5Sugar)
* **Uri:** Synchronous na metode (walang async/await)

---

## Signature ng Metode

```python
def is_connected(self) -> bool
```

---

## 🔽 Mga Parameter

Wala

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `bool` | `True` kung READY o IDLE ang gRPC channel, `False` kung hindi |

---

## 🏛️ Mahahalaga

**Ano ang ginagawa nito:**

- Sinusuri ang connectivity status ng gRPC channel
- `True` kapag READY o IDLE
- `False` kung wala ang channel o nasa error state
- Hindi sumusubok magkonekta (non-blocking check)

**Pangunahing kilos:**

- Synchronous method (hindi kailangan ng `await`)
- Ligtas tawagin anumang oras (hinuhuli ang mga exception)
- Hindi binabago ang status ng koneksyon
- `False` sa anumang exception

---

## ⚡ Sa Likod ng mga Kulisa

```
MT5Sugar.is_connected()
    ↓ ina-access
MT5Service.get_account()
    ↓ sinusuri ang channel status
grpc.Channel.get_state(try_to_connect=False)
    ↓ nagbabalik ng
ChannelConnectivity enum (READY/IDLE/...)
```

**Kadena ng tawag:**

1. Ina-access ng Sugar ang MT5Account mula sa service
2. Sinusuri kung may `channel` attribute ang account
3. Tumatawag sa `channel.get_state()` na may `try_to_connect=False`
4. Ikinukumpara ang state sa READY o IDLE
5. `True` kung nakakonekta, `False` kung hindi
6. Lahat ng exception ay hinuhuli at `False` ang ibinalik

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Kailan Gamitin

**Gamitin ang `is_connected()` kapag:**

- Sinusuri ang koneksyon bago mag-operate
- Nagpapatupad ng monitoring ng koneksyon
- Pinapatunayan ang status bago ang kritikal na gawain
- Bumubuo ng retry logic para sa koneksyon

**Huwag gamitin kapag:**

- Gusto mong i-ping ang server (gamitin ang `ping()`)
- Kailangan mong subukan ang tunay na pagtugon ng server
- Gusto mong bumuo ng koneksyon (gamitin ang `quick_connect()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Pagsusuri

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Gumawa ng MT5Sugar instance
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Suriin ang koneksyon (hindi kailangan ng await — synchronous)
if sugar.is_connected():
    print("Nakakonekta sa MT5 server")
else:
    print("Hindi nakakonekta")

# Output:
# Nakakonekta sa MT5 server
```

### Halimbawa 2: Kondisyonal na Operasyon

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Kumonekta muna
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Suriin bago ang operasyon
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Hindi makuha ang saldo — hindi nakakonekta")
```

### Halimbawa 3: Loop na Nagmo-monitor ng Koneksyon

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # I-monitor bawat 10 segundo
    while True:
        if sugar.is_connected():
            print("OK ang koneksyon")
        else:
            print("Naputol ang koneksyon — nagre-reconnect...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Karaniwang Bitag

**Bitag 1: Pakakamaluan sa `ping`**
```python
# Ang is_connected() ay channel lang, hindi kalusugan ng server
if sugar.is_connected():
    # Bukas ang channel, pero maaaring hindi tumutugon ang server
    pass
```

**Solusyon:** Gamitin ang `ping()` para sa tunay na health check
```python
# Status ng channel
channel_ok = sugar.is_connected()

# Pagtugon ng server
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Ganap na nakakonekta at tumutugon")
```

**Bitag 2: Gumamit ng `await` (synchronous ang method na ito)**
```python
# ERROR: HINDI async ang is_connected()
connected = await sugar.is_connected()  # SyntaxError
```

**Solusyon:** Tawagin nang walang `await`
```python
# Tama: synchronous call
connected = sugar.is_connected()
```

**Bitag 3: Akalaing permanenteng nabigo kapag False**
```python
if not sugar.is_connected():
    print("Permanenteng nawala ang koneksyon")
    # Hindi palaging totoo — maaaring nag-i-initialize pa lang
```

**Solusyon:** Pagsamahin sa retry logic
```python
if not sugar.is_connected():
    print("Hindi nakakonekta — susubukang kumonekta")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Mga Tip

**Tip 1: Mabilis na check sa simula**
```python
# Suriin bago ang kritikal na operasyon
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Magpatuloy sa operasyon
balance = await sugar.get_balance()
```

**Tip 2: Gamitin sa assertion para sa debugging**
```python
# Siguraduhing nakakonekta bago mag-test
assert sugar.is_connected(), "Dapat nakakonekta bago ang test"

# Patakbuhin ang test
await sugar.buy_market(volume=0.01)
```

**Tip 3: I-log ang pagbabago ng status**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Naibalik ang koneksyon")
        else:
            print("Naputol ang koneksyon")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Tingnan Rin

- [ping](ping.md) - Subukan ang pagtugon ng server
- [quick_connect](quick_connect.md) - Kumonekta sa MT5 cluster