# PyMT5 Sözlüğü

> Projeye özgü terimler ve kavramlar. Bu sözlük, kod tabanında kullanılan PyMT5 mimarisini, bileşenlerini ve alım satım otomasyonu terimlerini açıklar.

---

## 🏗️ Mimari terimler

### Üç katmanlı mimari

PyMT5'in üç soyutlama seviyesinden oluşan temel tasarım modeli:

- **Katman 1 (MT5Account):** MT5 terminaliyle düşük seviyeli gRPC iletişimi
- **Katman 2 (MT5Service):** Dataclass ve Python türleri kullanan wrapper metotları
- **Katman 3 (MT5Sugar):** Hazır kullanım kalıpları sunan üst düzey yardımcı yöntemler

---

### MT5Account

**🔹 Katman 1 - Düşük Seviyeli API**

gRPC protokolü üzerinden MT5 terminaline doğrudan erişim sağlayan temel katman.

**Temel özellikler:**

- MT5 terminaline ham gRPC çağrıları
- Otomatik yeniden bağlanma özelliğiyle dayanıklı bağlantı
- protobuf Request/Response nesneleriyle çalışır
- Tam kontrol, en yüksek karmaşıklık
- MT5 operasyonlarının tamamını kapsayan **43 async metot**
- protobuf Data nesneleri döndürür
- Exponential backoff ile otomatik yeniden bağlanma
- UUID takibiyle oturum yönetimi

**Ne zaman kullanılır:** Ayrıntılı kontrol isteyen ileri düzey kullanıcılar, özel entegrasyonlar ve kendi wrapper'larını geliştirenler.

**Konum:** `package/MetaRpcMT5/mt5_account.py` (yaklaşık 1900 satır) — `MetaRpcMT5` tarafından dışa aktarılan sınıf

**Dokümantasyon:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Katman 2 - Wrapper API**

Proto karmaşıklığı olmadan sadeleştirilmiş metot imzaları sunan orta katman.

**Temel özellikler:**

- Düzenli Python türleri döndürür (float, int, str, datetime)
- protobuf .data wrapper'larını otomatik olarak açar
- Timestamp değerini datetime nesnelerine dönüştürür
- Tür dönüşümü (proto türünden Python temel türlerine/dataclass'lara)
- Sadeleştirilmiş metot adları
- Otomatik normalizasyon yapmaz (hassasiyeti siz kontrol edersiniz)
- Yaygın senaryolar için **37 metot**
- Temel amacı: MT5Sugar için mimari middleware katmanı olmak

**Değer dağılımı:**

- ✅ **Yüksek/çok yüksek değerli 11 metot** - Birden fazla RPC çağrısını birleştirir, karmaşık protobuf açma ve datetime dönüşümleri yapar

- ⚪ **Yok/düşük değerli 25 metot** - Doğrudan aktarım veya tek alanı basitçe çıkarma yapar

**Ne zaman kullanılır:** Sugar'dan daha fazla kontrol, MT5Account'tan daha az karmaşıklık isteyen özel stratejiler geliştirirken.

**Konum:** `src/pymt5/mt5_service.py` (1200+ satır)

**Dokümantasyon:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Katman 3 - Kolaylık API'si**

Yaygın alım satım işlemleri için üst düzey API.

**Temel özellikler:**

- Anında erişim için property'ler (`await sugar.balance`)
- Context manager desteği (`async with MT5Sugar(service) as sugar`)
- Magic number yerine enum'lar (`Period.TODAY`, `OrderType.BUY`)
- Akıllı varsayılanlar sunan birleşik metotlar
- Tek satırlık operasyonlar
- Her yerde type hint
- En basit API; uç durumları ele alır
- Kullanım senaryolarının %95'i için **en iyi başlangıç noktası**
- **62 metot + 7 property = toplam 69**

**Öne çıkan özellikler:**

- `buy_market(symbol, volume)` - tek satırda pozisyon açma
- `calculate_position_size(symbol, risk_percent, sl_pips)` - riske göre otomatik hacim hesaplama
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - SL/TP değerlerini pip ile belirterek pozisyon açma
- `get_balance()`, `get_equity()` - hesap bilgileri için async metotlar
- `close_all_positions()` - acil çıkış

**Ne zaman kullanılır:** Hızlı geliştirme, prototipleme, basit stratejiler ve kısa script'ler.

**Konum:** `src/pymt5/mt5_sugar.py` (2100+ satır)

**Dokümantasyon:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python'a özgü kavramlar

### Async/Await kalıbı
Python'ın yerleşik asenkron programlama modeli.

**PyMT5 içindeki tüm metotlar async çalışır:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Oluştur ve bağlan
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Tüm async operasyonlarda 'await' kullanın
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Async fonksiyonunu çalıştır
asyncio.run(main())
```

**Neden async?**

- gRPC çağrıları için non-blocking I/O
- Birden fazla operasyonda daha yüksek performans
- Streaming verilerini verimli şekilde işleyebilir
- Ağ operasyonları için standart Python kalıbı

**Dokümantasyon:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass'lar
Python'ın yapılandırılmış veri kapsayıcıları.

**MT5Service, düzenli veri yapıları için dataclass kullanır:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Hesap giriş numarası
    balance: float                                  # Hesap bakiyesi
    equity: float                                   # Özkaynak (bakiye + değişken P&L)
    user_name: str                                  # Client name
    leverage: int                                   # Hesap kaldıracı (ör. 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Broker company name
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Sunucu saati
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Kredi limiti
    margin: float                                   # Kullanılan teminat
    free_margin: float                              # Serbest teminat
    margin_level: float                             # Teminat seviyesi (%)
    profit: float                                   # Değişken P&L

# Kullanım
summary = await service.get_account_summary()
print(f"Bakiye: {summary.balance}")  # Düzenli attribute erişimi
print(f"Zaman: {summary.server_time}")  # Zaten datetime nesnesi
```

**Avantajları:**

- IDE otomatik tamamlama için type hint
- Düzenli attribute erişimi (dict key'leri yok)
- Otomatik __repr__ ve __eq__
- frozen=True ile değiştirilemez

---

### Async generator'lar
Python'da verileri asenkron biçimde stream etme yöntemi.

**Streaming metotları async generator döndürür:**
```python
# Streaming, async generator döndürür
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Zaman: {tick.time}")

    # İstediğiniz zaman döngüden çıkabilirsiniz
    if some_condition:
        break

# Döngüden çıkıldığında otomatik temizlenir
```

**Önemli kurallar:**

- Verileri almak için `async for` kullanın
- Döngüden çıktığınızda generator otomatik durur
- Elle temizleme gerekmez
- Kapsamlı streaming için `async with` kullanılabilir

**Timeout içeren örnek:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("İşlem zaman aşımına uğradı")
```

---

### ➕ Property'ler
Python'da basit alanlar gibi görünen, hesaplanan attribute'lar.

**MT5Sugar, anında erişim için property kullanır:**

```python
# Property'lerde parantez gerekmez!
balance = await sugar.balance       # sugar.get_balance() değil
equity = await sugar.equity         # sugar.get_equity() değil
margin = await sugar.margin         # sugar.get_margin() değil
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Bunların tümü async property'dir
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Avantajları:**

- Daha sade syntax
- Attribute erişimine benzer
- Arka planda yine async çalışır
- Kısa script'ler için daha uygundur

---

### Context manager'lar
Python'da kaynakları otomatik temizleme kalıbı.

**MT5Sugar, async with kullanımını destekler:**
```python
# Tüm katmanları oluştur
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Sugar'ı context manager ile kullan
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# İşiniz bitince kaynakları temizle
await account.disconnect()
```

**Context manager neden kullanılır?**

- Daha düzenli kod yapısı
- Standart Python kalıbı
- Kaynakları belirli bir kapsamda kullanma

**Önemli: Elle temizleme gereklidir**

İşiniz bittiğinde `await account.disconnect()` çağrısını yapın. Bu çağrı kalıcı gRPC bağlantısını (`account.channel`) kapatır ve kaynakları serbest bırakır:

- Kalıcı gRPC bağlantısını kapatır
- Ağ kaynaklarını serbest bırakır
- Bağlantı sızıntılarını önler
- Çıkış sırasında DEADLINE_EXCEEDED hatalarını önler

`disconnect()` çağrılmazsa bağlantı açık kalır ve program kapanırken kaynak sızıntılarına veya hatalara yol açabilir.

**Doğru temizleme içeren önerilen kalıp:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # İşlemlerinizi burada yapın
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Her zaman kaynakları temizleyin
```

---

## 📦 Teknik kavramlar

### Otomatik normalizasyon
Trading parametrelerinin broker gereksinimlerine göre otomatik ayarlanması.

**Normalize edilenler:**

- **Hacimler:** Broker'ın hacim adımına yuvarlanır (ör. 0.01 lot)
- **Fiyatlar:** Sembolün tick size/ondalık basamak değerine göre yuvarlanır (ör. EURUSD için 5 ondalık basamak)
- **Stop Loss / Take Profit:** sembol hassasiyetine göre ayarlanır

**Nerede yapılır:** Normalizasyonu MT5 terminali gerçekleştirir (MT5Service ve MT5Sugar bundan yararlanır)

**Örnek:**
```python
# Sizin ilettiğiniz: volume=0.0234
# Terminalin normalize ettiği: volume=0.02 (broker step değeri 0.01 ise)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Gerekirse elle normalizasyon:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Volume step değerini al
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Step değerine yuvarla
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Sonuç: 0.02

# Fiyatı normalize etmek için sembolün ondalık basamak değerini al
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Fiyatı ondalık basamak değerine yuvarla
price = 1.09876543
normalized_price = round(price, digits)
# Sonuç: 1.09877 (5 haneli broker için)
```

---

### Riske göre hacim hesaplama

Pozisyon hacmini sabit lot yerine dolar cinsinden risk miktarına göre hesaplama.

**Formül:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parametreler:**

- `risk_amount` - Riske etmeyi kabul ettiğiniz dolar tutarı (ör. 50 $)
- `stop_loss_pips` - SL'ye pip cinsinden mesafe (ör. 20 pip)
- Sonuç: SL tetiklenirse tam 50 $ riske edecek lot miktarı

**Metotlar (MT5Sugar):**

```python
# Belirtilen risk için hacmi hesapla
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 50 pip SL ile %2 risk

# Riske göre hesaplanan hacimle Buy işlemi yap
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Kullanım amacı:** Tüm işlemlerde tutarlı risk yönetimi.

---

### Point ve Pip farkı
**Point:** Semboldeki en küçük fiyat hareketi (1 tick).

**Pip:** Forex'te kullanılan geleneksel birim (çoğu paritede 0.0001).

**İlişki:**

- **5 haneli broker'lar:** 1 pip = 10 puan (EURUSD: 1.10000 → 1.10010 = 1 pip)
- **3 haneli broker'lar:** 1 pip = 1 puan (USDJPY: 110.00 → 110.01 = 1 pip)

**PyMT5'te:** Tutarlılık için tüm API'ler **puan** kullanır.

**Dönüşüm:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Point boyutunu al
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 5 haneli broker için puan = 0.00001

# Pip değerini puan'e dönüştür
pips = 20
points = pips * 10  # 5 basamaklı pariteler için
```

**Neden puan?** Forex, metal, endeks ve kripto dâhil tüm enstrümanlarda kullanılabilir.

---

### Pip kullanan metotlar
Forex yatırımcılarının puan yerine pip kullanmasını sağlayan pratik yöntemler.

**Metotlar (MT5Sugar):**

```python
# SL/TP değerleri pip olarak verilen piyasa emirleri
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Alternatif alias'ı kullanın:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Alternatif alias'ı kullanın:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pip cinsinden SL/TP içeren bekleyen emirler (mutlak fiyat gerekir)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Avantajları:**

- SL/TP değerlerini pip olarak belirtme (forex yatırımcılarının aşina olduğu biçim)
- Fiyatlara otomatik dönüştürme
- Elle yapılan hesaplamalara göre daha az hata

---

### Trailing Stop

Fiyat kâr yönünde hareket ettikçe onu izleyen dinamik Stop Loss.

**Nasıl çalışır:**

1. Pozisyon başlangıç SL değeriyle açılır
2. Kâr belirli eşiğe ulaştığında (ör. +40 pip)
3. SL başa baş seviyesine veya daha iyi bir seviyeye taşınır
4. SL, sabit bir mesafeyi koruyarak fiyatı izlemeye devam eder
5. Fiyat lehinize hareket ettikçe kârı kilitler

**Uygulama örneği:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Kârı kontrol etmek için pozisyonu al
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5 basamaklı kotasyon için

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL'yi yalnızca yukarı taşı (BUY pozisyonu için)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Kullanım amacı:** Trend piyasalarda kârı kilitlemek.

---

### Hedging
Mevcut kâr/zarar seviyesini sabitlemek için ters yönde pozisyon açma.

**Nasıl çalışır:**

1. Ana pozisyon açılır (ör. BUY EURUSD 0.1 lot)
2. Fiyat aleyhinize hareket eder (-50 pip)
3. Hedge tetiklenir: SELL EURUSD 0.1 lot
4. Net pozisyon = 0 (zarar -50 pip seviyesinde sabitlenir)

**Amaç:**

- Stop-loss seviyesinde kapatmak yerine zararı sabitlemek
- Volatilite/haber sırasında pozisyonu korumak
- Çıkış için daha iyi bir fırsatı beklemek

**Uygulama:**
```python
# Ana pozisyon
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... fiyat aleyhinize hareket eder ...

# Hedge işlemi
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net pozisyon = 0, zarar sabitlendi
```

**UYARI:** Her broker veya mevzuat hedging işlemine izin vermez. ABD broker'ları genellikle hedging'i desteklemez.

---

### Pending Order
Fiyat belirtilen seviyeye geldiğinde otomatik gerçekleşen emir.

**Türler:**

- **BUY LIMIT:** Mevcut fiyatın ALTINDAN alış (geri çekilme, ardından yükseliş beklenir)
- **SELL LIMIT:** Mevcut fiyatın ÜSTÜNDEN satış (yükseliş, ardından düşüş beklenir)
- **BUY STOP:** Mevcut fiyatın ÜSTÜNDEN alış (yukarı kırılım)
- **SELL STOP:** Mevcut fiyatın ALTINDAN satış (aşağı kırılım)

**Metotlar (MT5Sugar):**

```python
# SL/TP olmadan Buy Limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP ile Buy Limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP olmadan Sell Stop emri
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP ile Sell Stop (özel metot yok; sell_stop + modify kullanın)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC ve protokol terimleri

### gRPC

HTTP/2 kullanan yüksek performanslı bir uzaktan yordam çağrısı (RPC) çerçevesi.

**PyMT5'te:**

- MT5Account katmanı MT5 terminaline gRPC request'leri gönderir
- Terminal, gateway üzerinden yapılandırılan gRPC server'ını çalıştırır
- Tüm operasyonlarda Request/Response kalıbı
- Non-blocking çağrılar için async/await

**Bağlantı kurulumu:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokümantasyon:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers, Google'ın dilden bağımsız veri serileştirme formatıdır.

**PyMT5'te:**

- MT5Account metotlarının tümü protobuf Request/Response kullanır
- .proto dosyalarından oluşturulur
- Verimli binary serileştirme
- Tür güvenli message yapıları

**Örnek:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account katmanı - protobuf response'u kendi içinde zaten açar
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Dönen değer: float (ör. 10000.0)
# NOT: Metot döndürmeden önce res.data.requested_value değerini kendi içinde çıkarır

# MT5Service katmanı - aynı sonuç, yalnızca metot adı farklı
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Dönen değer: float (ör. 10000.0)
```

**Hem MT5Account hem de MT5Service protobuf nesneleri değil, düzenli Python türleri (float, int, str) döndürür.**

---

### ℹ️ Return Codes

Operasyonun başarı veya başarısızlık durumunu belirten protobuf dönüş kodları.

**Yaygın kodlar:**

- **10009** = İşlem başarılı (TRADE_RETCODE_DONE)
- **10008** = Bekleyen emir oluşturuldu (TRADE_RETCODE_PLACED)
- **10004** = Fiyat yeniden teklif edildi (Requote)
- **10006** = İstek reddedildi
- **10013** = Geçersiz istek
- **10014** = Geçersiz işlem hacmi
- **10015** = Geçersiz fiyat
- **10016** = Geçersiz Stop Loss/Take Profit seviyeleri
- **10018** = Piyasa kapalı
- **10019** = Yetersiz bakiye
- **10031** = Trade server bağlantısı yok

**Trading operasyonlarında returned_code değerini her zaman kontrol edin.**

**Örnek:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"İşlem başarılı! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Yeterli bakiye yok")
else:
    print(f"İşlem başarısız: code {result.returned_code}")
```

**Dokümantasyon:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming kalıbı
Async generator'lar kullanan gerçek zamanlı veri stream'leri.

**Streaming metotları:**
```python
# Tick verilerini stream et
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Kaynakları otomatik temizle

# İşlem olaylarını stream et
async for trade_data in account.on_trade():
    print(f"Tür: {trade_data.type}")
    if trade_data.event_data:
        print(f"Yeni emirler: {len(trade_data.event_data.new_orders)}")

# Pozisyon kârını stream et (500 ms aralıkla sorgula)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Önemli kurallar:**

- Stream'i almak için `async for` kullanın
- Stream'i durdurmak için döngüden çıkın (otomatik temizleme yapılır)
- Elle temizleme gerekmez
- Zaman sınırı için asyncio.timeout kullanılabilir (Python 3.11+)

**Timeout ile:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # En fazla 60 saniye
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 ve öncesi - bunun yerine asyncio.wait_for kullanın
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokümantasyon:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Alım satım terimleri

### Temel alım satım terimleri

MT5 ile çalışmaya başlamadan önce her yatırımcının bilmesi gereken temel alım satım kavramları.

| Terim | Açıklama | Örnek / Ayrıntılar |
|------|-------------|-------------------|
| **Bid** | Broker'ın sizden **alış** yaptığı fiyat (Bid'den **satarsınız**) | EURUSD Bid: 1.10000 |
| **Ask** | Broker'ın size **satış** yaptığı fiyat (Ask'ten **alırsınız**) | EURUSD Ask: 1.10002 |
| **Spread** | Ask ile Bid arasındaki fark (broker maliyeti) | Ask 1.10002 - Bid 1.10000 = 2 pip spread |
| **Long / Buy** | BUY pozisyonu açma (fiyat yükselince kâr eder) | 1.10000'den EURUSD BUY açın, 1.10050'de kapatın = 50 pip kâr |
| **Short / Sell** | SELL pozisyonu açma (fiyat düşünce kâr eder) | 1.10000'den EURUSD SELL açın, 1.09950'de kapatın = 50 pip kâr |
| **Position** | Kâr veya zararla sonuçlanabilecek açık BUY ya da SELL işlemi | 1.10000 seviyesinden BUY 0.1 lot EURUSD (şu anda +50 $ kârda) |
| **Emir (Order)** | Pozisyon açma talimatı | Piyasa emri (hemen), bekleyen emir (belirli bir fiyatta) |
| **Market Order** | Mevcut fiyattan hemen gerçekleşen emir | Güncel Ask fiyatından EURUSD BUY |
| **Pending Order** | Fiyat belirli seviyeye geldiğinde otomatik tetiklenen emir | 1.09950 seviyesinde BUY LIMIT (fiyat bu seviyeye düştüğünde) |
| **Lot / Volume** | Pozisyon hacmi (1 lot = baz para biriminin 100.000 birimi) | 0,01 lot = 1.000 birim (mikro lot) |
| **Stop Loss (SL)** | Zararı sınırlamak için işlemin otomatik kapatılacağı fiyat seviyesi | 1.09950 seviyesindeki SL zararı 50 pip ile sınırlar |
| **Take Profit (TP)** | Kâr almak için işlemin otomatik kapatılacağı fiyat seviyesi | 1.10050 seviyesindeki TP, 50 pip kârı kilitler |
| **Pip** | Standart fiyat hareketi birimi (çoğu forex paritesinde 0.0001) | EURUSD: 1.10000 → 1.10001 = 1 pip |
| **Point** | En küçük fiyat hareketi (1 tick) | 5 haneli broker'da: 1 pip = 10 puan |
| **Leverage (Kaldıraç)** | Broker'dan ödünç alınan sermaye (ör. 1:100) | 1:100 kaldıraçla 1.000 $ teminat kullanarak 100.000 $ değerinde işlem açabilirsiniz |
| **Margin (Teminat)** | Açık pozisyonlar için bloke edilen teminat | 1:100 kaldıraçla 1 lot EURUSD açmak = 1.000 $ teminat |
| **Free Margin** | Yeni pozisyon açmak için kullanılabilir fon | 10.000 $ bakiye - 1.000 $ teminat = 9.000 $ serbest teminat |
| **Balance** | Açık pozisyonlar hesaba katılmadan hesaplanan bakiye | İlk yatırılan tutar + kapatılmış işlemlerin kârı/zararı |
| **Özkaynak (Equity)** | Bakiyenin gerçekleşmemiş kâr/zarar eklenmiş veya çıkarılmış hâli | Bakiye 10.000 $ + gerçekleşmemiş kâr 500 $ = özkaynak 10.500 $ |
| **Floating P/L** | Açık pozisyonların gerçekleşmemiş kâr/zararı | Pozisyon henüz kapatılmadı; şu anda +50 $ kârda |
| **Teminat seviyesi (Margin Level)** | Özkaynağın kullanılan teminata oranı (%) | Özkaynak 10.500 $ / teminat 1.000 $ = %1050 |
| **Margin Call** | Teminat seviyesi eşik değerin altına düştüğünde verilen uyarı | Aracı kurum, seviye %100’e düştüğünde uyarı verir |
| **Stop Out** | teminat seviyesi kritik ölçüde düştüğünde pozisyonların zorunlu kapatılması | Aracı kurum, teminat seviyesi %50'ye düştüğünde pozisyonları kapatır |
| **Drawdown** | En yüksek bakiye veya özkaynak değerinden düşüş | Zirve 11.000 $'dan mevcut 10.000 $'a gerileme = 1.000 $ (%9,09) |
| **Slippage** | Beklenen fiyat ile gerçekleşen fiyat arasındaki fark | 1.10000'den istenip 1.10003'ten gerçekleşti = 3 pip fiyat kayması |

**API kullanımı için önemli:**

```python
# Fiyatları al
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Hesap durumunu al
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Pozisyon aç
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Pozisyonları kapat
await sugar.close_position(buy_ticket)

# SL/TP değerlerini değiştir
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk miktarı
Stop Loss tetiklendiğinde riske etmeyi kabul ettiğiniz dolar tutarı.

**Örnek:** İşlem başına 50 $ risk, SL tetiklendiğinde tam 50 $ kaybedeceğiniz anlamına gelir.

**Kullanıldığı yer:**

```python
# 50 pip SL ile %2 risk için hacmi hesapla
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Riske göre hesaplanan hacimle pozisyon aç
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Balance'ın tam %2'sini riske edin
```

---

### Başa baş (Breakeven)
Riski ortadan kaldırmak için Stop Loss'u giriş fiyatına taşıma.

**Örnek:**

- Giriş: BUY emri 1.10000 fiyatından
- Fiyat 1.10050'ye yükselir (+50 pip kâr)
- SL'yi 1.09950'den 1.10000'e taşıyın (başa baş)
- Artık risksiz: en kötü durumda başa başta kapanır

**Uygulama:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading
Mevcut fiyatın üstüne ve altına eşit aralıklarla birden fazla bekleyen emir yerleştiren strateji.

**Nasıl çalışır:**

1. Mevcut fiyatın altına Buy Limit emirleri yerleştirin (ör. her 20 pipte bir)
2. Mevcut fiyatın üstüne Sell Limit emirleri yerleştirin (ör. her 20 pipte bir)
3. Fiyat dalgalandıkça emirler tetiklenir ve TP seviyesinde kapanır
4. Yatay piyasalarda daha iyi çalışır

**Örnek:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Uygulama:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Pip değerini point'e dönüştür

    # Ask fiyatının altında Buy Limit emri
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid fiyatının üzerinde Sell Limit emri
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**UYARI:** Yüksek volatilite çok sayıda emri tetikleyerek riski artırabilir.

---

### Scalping
Küçük kâr hedefleri (5-25 pip) ve dar stop seviyeleri (10-20 pip) kullanan hızlı alım satım stratejisi.

**Özellikler:**

- Çok kısa pozisyon tutma süreleri (saniyeler-dakikalar)
- Yüksek kazanma oranı, işlem başına küçük kâr
- Risk:Reward oranı genellikle 1:1 ile 1:2 arasındadır
- Düşük spread gerektirir

**Uygulama:**
```python
# 10 pip SL ve 15 pip TP ile scalping yap
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Haber zamanlarında işlem
Önemli haberlerden önce fiyatın iki tarafına emir yerleştirme.

**Nasıl çalışır:**

1. Haberden önce: Üste Buy Stop, alta Sell Stop yerleştirin
2. Haber açıklanır: Fiyat bir yönde kırılım yapar
3. Emirlerden biri tetiklenir, diğerini iptal edin
4. Volatilite artışından yararlanın

**Örnek:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**Uygulama:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... haberi bekle ...

# NOT: MT5Sugar'da delete_order metodu yoktur
# Pending order'ları iptal etmek için MT5Service veya MT5Account katmanındaki metotları kullanın
```

**UYARI:** Haber sırasında oluşan slippage iki emri de tetikleyebilir.

---

### Hacim limitleri
Broker'ın pozisyon hacmine getirdiği kısıtlamalar.

**Şu şekilde alın:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Kullanım amacı:** Hacmi doğrulama.

**Doğrulama:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Step değerine yuvarla
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Yapılandırma terimleri

### settings.json

Örnekler yapılandırmayı **`examples/0_common/settings.json`** dosyasından okur. Bu, `examples/0_common/demo_helpers.py` içindeki `load_settings()` tarafından yüklenen standart bir JSON dosyasıdır. Projede `.env` veya ortam değişkeni katmanı yoktur.

**Alanlar:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Zorunlu** (`load_settings()` tarafından doğrulanır): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **İsteğe bağlı:** `api_key` — önce `MRPC_API_KEY` ortam değişkenini, o yoksa `"TRIAL"` değerini kullanır.
- `host`, `port` ve `test_volume` başvuru amacıyla tutulur; ancak `load_settings()` / `create_and_connect_mt5()` tarafından **okunmaz**.

`grpc_server`, MetaRPC gateway adresidir; `mt_cluster` ise `connect_by_server_name()` metoduna iletilen MT5 server adıdır.

**Kullanım:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json dosyasını okur
account = await create_and_connect_mt5(config)  # MT5Account oluşturur ve connect_by_server_name(server_name=config["mt_cluster"]) çağrısını yapar
```

**UYARI:** `settings.json` gerçek kimlik bilgileri içerir; dosyayı git dışında tutun (`.gitignore` içine ekleyin).

---

## Bileşenler arası terimler

### Toplu operasyonlar
Bir eylemi birden fazla pozisyon/order üzerinde aynı anda gerçekleştirme.

**Metotlar (MT5Sugar):**
```python
# Tüm pozisyonları kapat
count = await sugar.close_all_positions()          # Tüm pozisyonlar
count = await sugar.close_all_positions("EURUSD")  # Yalnızca belirtilen sembole ait pozisyonlar
```

**Not:** Pending order'ları silmek için MT5Service veya MT5Account katmanındaki metotları kullanın.

**Kullanım amacı:** Acil çıkış, seans sonu temizliği ve stratejiyi sıfırlama.

---

### 📝 Geçmiş sorguları
Analiz için geçmiş emir ve pozisyonları alma.

**Metotlar (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Emir geçmişini al
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Pozisyon geçmişini al
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Kullanım amacı:** Performans analizi, işlem log'ları ve strateji doğrulama.

---

### Eğitim amaçlı proje

PyMT5 örnekleri ve helper'ları eğitim materyali ve API gösterimidir; üretim amaçlı alım satım sistemi DEĞİLDİR.

**Bunun anlamı:**

- Kod ve kalıpları inceleyin (EVET)
- İhtiyaçlarınıza göre değiştirin (EVET)
- Demo hesaplarda test edin (EVET)
- Stratejilerinizi geliştirirken şablon olarak kullanın (EVET)
- Değiştirmeden gerçek parayla kullanmayın (HAYIR)
- Production düzeyinde risk yönetimi beklemeyin (HAYIR)
- Tüm uç durumlar için eksiksiz error handling beklemeyin (HAYIR)

**Unutmayın:** Bunlar eğitim amaçlı örneklerdir; gerçek koşullarda kapsamlı biçimde sınanmış üretim sistemleri değildir.

---

## Python'a özgü kalıplar

### Exception handling
Python'ın API hatalarını ele alma mekanizması.

**Özel exception'lar:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Bağlantı kurulamadı: {e}")
except ApiExceptionMT5 as e:
    print(f"API hatası: {e}")
```

**Alım satım işlemi hataları:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Pozisyon açıldı: ticket {ticket}")
except RuntimeError as e:
    # returned_code != 10009 olduğunda MT5Sugar RuntimeError yükseltir
    print(f"İşlem başarısız: {e}")
except Exception as e:
    print(f"Beklenmeyen hata: {e}")
```

---

### Type hint'ler
IDE desteğini iyileştiren isteğe bağlı Python statik tür belirtimleri.

**PyMT5 kodunun tamamı type hint kullanır:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Hesap bakiyesini al."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Market fiyatından BUY pozisyonu aç.

    Returns:
        int: Ticket number
    """
    pass
```

**Avantajları:**

- IDE otomatik tamamlama
- Statik tür kontrolü (mypy)
- Daha iyi dokümantasyon
- Hataları çalışma zamanından önce yakalama

---

### 🧱 Enum'lar
Adlandırılmış sabitler için Python enumeration türleri.

**PyMT5, magic number yerine enum kullanır:**
```python
# MT5Sugar enum'ları
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enum'ları
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Magic number kullanmak yerine
order_type = OrderType.BUY  # 0 değil
period = Period.TODAY       # 0 değil

# Sembol özellikleri
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 değil
)

# Hesap özellikleri
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 değil
)
```

**Dokümantasyon:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Ayrıca bakınız

- **[MT5Account ana genel bakış](../MT5Account/MT5Account.Master.Overview.md)** - Düşük seviyeli API'nin eksiksiz başvuru dokümanı
- **[MT5Service API genel bakışı](../MT5Service/MT5Service.Overview.md)** - Orta seviye wrapper API'si
- **[MT5Sugar API referansı](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Üst düzey Sugar API'si
- **[gRPC stream yönetimi](GRPC_STREAM_MANAGEMENT.md)** - Streaming abonelikleri kılavuzu
- **[Dönüş kodları referansı](RETURN_CODES_REFERENCE.md)** - Dönüş kodlarının eksiksiz başvurusu
- **[Kullanıcı kodu sandbox kılavuzu](USERCODE_SANDBOX_GUIDE.md)** - Özel kod yazma
- **[İlk projeniz](Your_First_Project.md)** - Kurulum ve hızlı başlangıç kılavuzu
- **[Enum kullanım referansı](ENUMS_USAGE_REFERENCE.md)** - Kullanılabilir tüm enum'lar
- **[Protobuf Inspector kılavuzu](PROTOBUF_INSPECTOR_GUIDE.md)** - Protobuf türlerini keşfetme

---

"Güvenli işlem yapın, temiz kod yazın; async fonksiyonlarınızın await'leri daima uyum içinde olsun."
