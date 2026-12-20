# MT5Service - Orta Seviye API Genel Bakış

---

## ⚠️ Önemli noktalar

**MT5Service mimari bir ara katmandır**; MT5Account (gRPC protobuf) ile MT5Sugar (iş mantığı) arasında yer alır.

### Üç katmanlı mimari:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  YÜKSEK                                      │
│ İş mantığı, hazır kalıplar, tek satırlık işlemler       │
└────────────────────┬─────────────────────────────────────┘
                     │  Service metotlarını kullanır
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  ORTA    ← şu an buradasınız               │
│ protobuf verilerini dataclass yapılarına dönüştürür      │
│ (ek işleme veya doğrudan iletim yapar)                   │
└────────────────────┬─────────────────────────────────────┘
                     │  Account metotlarını çağırır
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  DÜŞÜK                                     │
│ Doğrudan gRPC çağrısı yapar, protobuf Data döndürür      │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Metotların sağladığı fayda

**MT5Service metotlarının sağladığı fayda düzeyi birbirinden farklıdır:**

- ✅ **YÜKSEK/ÇOK YÜKSEK fayda** - Karmaşık protobuf alanlarını çıkarma ve dataclass dönüşümü

- ⚪ **ORTA/DÜŞÜK fayda** - Basit protobuf alanlarını çıkarma

- ⚪ **Ek fayda yok** - Çağrıyı doğrudan iletme (`return await account.method()` veya `yield data`)

**Temel nokta:** MT5Service öncelikle **MT5Sugar'ın mimari gereksinimleri** için vardır. Doğrudan kullanırken her metodun yaptığı işlemi ve sağladığı faydayı değerlendirin.

---

## Hızlı gezinme - Bölüm özetleri

### [1. Hesap bilgileri](./1.%20Account_Information.md)

**4 metot** - Hesap bakiyesi, özkaynak, teminat ve kaldıraç

- ✅ YÜKSEK fayda sağlayan 1 metot: `get_account_summary()` - 5 RPC çağrısını birleştirir ve datetime dönüşümü yapar

- ⚪ Ek fayda sağlamayan 3 metot: Mimari tutarlılık için çağrıyı doğrudan ileten basit wrapper’lar

### [2. Sembol bilgileri](./2.%20Symbol_Information.md)

**13 metot** - Sembol özellikleri, kotasyonlar ve alım satım koşulları

- ✅ 9 metot fayda sağlar - MT5Account alanlarının çıkarılması gereken protobuf Data döndürür (ÇOK YÜKSEK ile DÜŞÜK arasında)
- ⚪ Ek fayda sağlamayan 4 metot - Mimari tutarlılık için çağrıyı doğrudan iletir

### [3. Pozisyonlar ve emirler](./3.%20Positions_Orders.md)

**5 metot** - Açık pozisyonlar, bekleyen emirler ve geçmiş kayıtları

- ✅ ORTA düzey fayda sağlayan 1 metot: `get_opened_tickets()` - tekrarlanan protobuf alanlarını Python listelerine dönüştürür

- ⚪ DÜŞÜK fayda sağlayan 1 metot: Basit alan çıkarma

- ⚪ Ek fayda sağlamayan 3 metot: Çağrıyı doğrudan iletir

### [4. Piyasa derinliği](./4.%20Market_Depth.md)

**3 metot** - Level II kotasyonları ve emir defteri (DOM)

- ✅ YÜKSEK fayda sağlayan 1 metot: `get_market_depth()` - tekrarlanan protobuf alanlarını List[BookInfo] yapısına dönüştürür

- ⚪ ORTA düzey fayda sağlayan 2 metot: Basit bool alanı çıkarma

### [5. Alım satım işlemleri](./5.%20Trading_Operations.md)

**6 metot** - Emir yürütme ve teminat hesaplamaları

- ✅ ÇOK YÜKSEK fayda sağlayan 1 metot: `check_order()` - iç içe geçmiş protobuf yapısını çıkarır

- ✅ YÜKSEK fayda sağlayan 2 metot: `place_order()`, `modify_order()` - 10 alanı dataclass’a dönüştürür

- ⚪ DÜŞÜK fayda sağlayan 3 metot: Tek alanı basitçe çıkarır

### [6. Veri akışı metotları](./6.%20Streaming_Methods.md)

**5 async generator** - Gerçek zamanlı tick, alım satım ve kâr verileri

- ✅ YÜKSEK fayda sağlayan 1 metot: `stream_ticks()` - datetime dönüşümü ve dataclass oluşturma

- ⚪ Ek fayda sağlamayan 4 metot: Çağrıyı doğrudan iletir (`yield data`)

---

## Tüm 36 metot - fayda düzeyine göre gruplandırma

### ✅ Doğrudan kullanmaya değer metotlar

**ÇOK YÜKSEK fayda** (1 metot):

- `check_order()` - İç içe geçmiş `mql_trade_check_result` yapısını çıkarıp OrderCheckResult oluşturur

**YÜKSEK fayda** (7 metot):

- `get_account_summary()` - 5 RPC çağrısını birleştirir ve datetime dönüşümü yapar
- `get_symbol_params_many()` - 17 alanı birleştirir ve protobuf listesini açar
- `get_symbol_tick()` - Unix timestamp değerini datetime’a dönüştürür ve 8 alanı açar
- `get_symbol_session_quote()` - İki protobuf Timestamp değerini datetime’a dönüştürür
- `get_symbol_session_trade()` - İki protobuf Timestamp değerini datetime’a dönüştürür
- `place_order()` - 10 protobuf alanını düzleştirip OrderResult dataclass’ı oluşturur
- `modify_order()` - 10 protobuf alanını düzleştirip OrderResult dataclass’ı oluşturur
- `get_market_depth()` - tekrarlanan protobuf alanlarını List[BookInfo] dataclass’ına dönüştürür
- `stream_ticks()` - protobuf Timestamp değerini datetime’a dönüştürür ve SymbolTick dataclass’ı oluşturur

**ORTA düzey fayda** (3 metot):

- `get_symbol_margin_rate()` - protobuf alanlarını çıkarır ve dataclass oluşturur
- `get_opened_tickets()` - tekrarlanan protobuf alanlarını Python listelerine dönüştürür
- `subscribe_market_depth()` - protobuf içindeki `data.opened_successfully` alanını çıkarır
- `unsubscribe_market_depth()` - protobuf içindeki `data.closed_successfully` alanını çıkarır

### ⚪ Sınırlı fayda sağlayan veya ek fayda sağlamayan metotlar

**DÜŞÜK fayda** (8 metot) - Tek alanı basitçe çıkarır:

- `get_symbols_total()` - `data.total` alanını çıkarır
- `get_symbol_double()` - `data.value` alanını çıkarır
- `get_symbol_integer()` - `data.value` alanını çıkarır
- `get_symbol_string()` - `data.value` alanını çıkarır
- `get_positions_total()` - `data.total_positions` alanını çıkarır
- `close_order()` - `data.returned_code` alanını çıkarır
- `calculate_margin()` - `data.margin` alanını çıkarır
- `calculate_profit()` - `data.profit` alanını çıkarır

**Ek fayda yok** (18 metot) - Çağrıyı doğrudan iletir:

- `get_account_double()` - Yalnızca `account.account_info_double()` metodunu çağırır
- `get_account_integer()` - Yalnızca `account.account_info_integer()` metodunu çağırır
- `get_account_string()` - Yalnızca `account.account_info_string()` metodunu çağırır
- `symbol_exist()` - Yalnızca `account.symbol_exist()` metodunu çağırır
- `get_symbol_name()` - Yalnızca `account.symbol_name()` metodunu çağırır
- `symbol_select()` - Yalnızca `account.symbol_select()` metodunu çağırır
- `is_symbol_synchronized()` - Yalnızca `account.symbol_is_synchronized()` metodunu çağırır
- `get_opened_orders()` - Yalnızca `account.opened_orders()` metodunu çağırır
- `get_order_history()` - Yalnızca `account.order_history()` metodunu çağırır
- `get_positions_history()` - Yalnızca `account.positions_history()` metodunu çağırır
- `stream_trade_updates()` - Yalnızca `yield data` yapar
- `stream_position_profits()` - Yalnızca `yield data` yapar
- `stream_opened_tickets()` - Yalnızca `yield data` yapar
- `stream_transactions()` - Yalnızca `yield data` yapar

---

## MT5Service ve MT5Account hangi durumlarda kullanılmalı?

### MT5Service’i şu durumlarda kullanın:

- ✅ Metot önemli ölçüde fayda sağlıyorsa (yukarıdaki listede YÜKSEK/ÇOK YÜKSEK)
- ✅ protobuf’tan daha düzenli bir API’ye ihtiyacınız varsa (datetime dönüşümü, dataclass’lar)
- ✅ MT5Sugar ile çalışıyorsanız (mimari gereklilik)

### MT5Account’ı doğrudan şu durumlarda kullanın:

- Metot ek fayda sağlamıyorsa veya DÜŞÜK fayda sağlıyorsa (çağrıyı doğrudan iletme ya da basit alan çıkarma)
- protobuf yapıları üzerinde tam kontrole ihtiyacınız varsa
- Performans kritik önem taşıyorsa (ek katmandan kaçınmak için)
- Metot MT5Service’te yoksa

**MT5Service üzerinden MT5Account’a erişim:**

```python
account = service.get_account()
# Artık düşük seviyeli metotları doğrudan çağırabilirsiniz
```

---

## Kullanım şekli

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Düşük seviyeli gRPC istemcisi
from pymt5.mt5_service import MT5Service  # Orta seviyeli wrapper
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. MT5Account nesnesini oluşturun (düşük seviyeli gRPC istemcisi)
    account = MT5Account(
        user=12345678,  # MT5 giriş numarası
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # varsayılan: "mt5.mrpc.pro:443"
        id_=uuid4()  # terminal örneği için isteğe bağlı UUID
    )

    # 2. MT5 sunucusuna bağlanın
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 aracı kurum sunucusu/küme adı
        base_chart_symbol="EURUSD",  # grafik başlatılırken kullanılacak sembol
        timeout_seconds=120
    )

    # 3. MT5Service ile sarın (orta seviye)
    service = MT5Service(account)

    # 4. YÜKSEK düzeyde fayda sağlayan metotları kullanın
    summary = await service.get_account_summary()
    print(f"Bakiye: ${summary.balance:.2f}, Özkaynak: ${summary.equity:.2f}")

    # 5. Ek fayda sağlamayan metotlarda Account’ı doğrudan çağırmayı değerlendirin
    # Şunun yerine: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Doğrudan çağrı: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. İşiniz bitince bağlantıyı kapatın
    await account.disconnect()

asyncio.run(main())
```

---

## Tüm metotların dizini

### 1. Hesap bilgileri (4 metot)

**Genel bakış:** [Account_Information.md](./1.%20Account_Information.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `get_account_summary()` | ✅ YÜKSEK | 5 RPC çağrısını birleştirir ve datetime dönüşümü yapar |
| `get_account_double()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.account_info_string()` |

---

### 2. Sembol bilgileri (13 metot)

**Genel bakış:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ ÇOK YÜKSEK | 17 alanı birleştirir ve protobuf listesini açar |
| `get_symbol_tick()` | ✅ YÜKSEK | Unix timestamp değerini datetime’a dönüştürür ve 8 alanı açar |
| `get_symbol_session_quote()` | ✅ YÜKSEK | İki protobuf Timestamp değerini datetime’a dönüştürür |
| `get_symbol_session_trade()` | ✅ YÜKSEK | İki protobuf Timestamp değerini datetime’a dönüştürür |
| `get_symbol_margin_rate()` | ⚪ ORTA | protobuf alanlarını çıkarır ve dataclass oluşturur |
| `get_symbols_total()` | ⚪ DÜŞÜK | protobuf içindeki `data.total` alanını çıkarır |
| `get_symbol_double()` | ⚪ DÜŞÜK | protobuf içindeki `data.value` alanını çıkarır |
| `get_symbol_integer()` | ⚪ DÜŞÜK | protobuf içindeki `data.value` alanını çıkarır |
| `get_symbol_string()` | ⚪ DÜŞÜK | protobuf içindeki `data.value` alanını çıkarır |
| `symbol_exist()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.symbol_is_synchronized()` |

---

### 3. Pozisyonlar ve emirler (5 metot)

**Genel bakış:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ ORTA | tekrarlanan protobuf alanlarını Python listelerine dönüştürür |
| `get_positions_total()` | ⚪ DÜŞÜK | protobuf içindeki `data.total_positions` alanını çıkarır |
| `get_opened_orders()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.order_history()` |
| `get_positions_history()` | ⚪ YOK | Çağrıyı doğrudan iletir: `return await account.positions_history()` |

---

### 4. Piyasa derinliği (3 metot)

**Genel bakış:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `get_market_depth()` | ✅ YÜKSEK | tekrarlanan protobuf alanlarını List[BookInfo] dataclass’ına dönüştürür |
| `subscribe_market_depth()` | ⚪ ORTA | protobuf içindeki `data.opened_successfully` alanını çıkarır |
| `unsubscribe_market_depth()` | ⚪ ORTA | protobuf içindeki `data.closed_successfully` alanını çıkarır |

---

### 5. Alım satım işlemleri (6 metot)

**Genel bakış:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `check_order()` | ✅ ÇOK YÜKSEK | İç içe geçmiş `mql_trade_check_result` yapısını çıkarıp 8 alanlı OrderCheckResult oluşturur |
| `place_order()` | ✅ YÜKSEK | 10 protobuf alanını düzleştirip OrderResult dataclass’ı oluşturur |
| `modify_order()` | ✅ YÜKSEK | 10 protobuf alanını düzleştirip OrderResult dataclass’ı oluşturur |
| `close_order()` | ⚪ DÜŞÜK | protobuf içindeki `data.returned_code` alanını çıkarıp int döndürür |
| `calculate_margin()` | ⚪ DÜŞÜK | protobuf içindeki `data.margin` alanını çıkarıp float döndürür |
| `calculate_profit()` | ⚪ DÜŞÜK | protobuf içindeki `data.profit` alanını çıkarıp float döndürür |

---

### 6. Veri akışı metotları (5 async generator)

**Genel bakış:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metot | Fayda | Ne yapar |
|--------|-------|--------------|
| `stream_ticks()` | ✅ YÜKSEK | protobuf Timestamp değerini datetime’a dönüştürür ve 8 alanlı SymbolTick dataclass’ı oluşturur |
| `stream_trade_updates()` | ⚪ YOK | Çağrıyı doğrudan iletir: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ YOK | Çağrıyı doğrudan iletir: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ YOK | Çağrıyı doğrudan iletir: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ YOK | Çağrıyı doğrudan iletir: `async for data in account.on_trade_transaction(): yield data` |

---

## En iyi uygulamalar

### 1. YÜKSEK fayda sağlayan metotları kullanın

```python
# DOĞRU - gerçekten fayda sağlayan metotları kullanın
summary = await service.get_account_summary()  # 5 RPC çağrısını birleştirir
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 alanı birleştirir
result = await service.check_order(request)  # Derin iç içe geçmiş protobuf verisini çıkarır

# DEĞERLENDİRİN - ek fayda sağlamayan metotlarda Account'ı doğrudan çağırın
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Şunun yerine: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Alım satım işlemlerini doğrulayın

```python
# place_order() öncesinde check_order() metodunu güvenlik için mutlaka kullanın!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Başarılı! Emir: {result.order}")
```

### 3. Hataları ele alın

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Hata: {e}")
```

### 4. Akışları durdurmak için iptal olaylarını kullanın

```python
import asyncio

cancel_event = asyncio.Event()

# YÜKSEK fayda sağlayan stream_ticks() metodunu kullanın
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time zaten datetime türündedir!
    if should_stop:
        cancel_event.set()
```

---


**Seçiminizi yalnızca API seviyesine göre değil, yapılan gerçek veri işlemeye göre yapın!**
