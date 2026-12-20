# PyMT5 ile Başlangıç

> **Hızlı Kurulum ve Genel Bakış** - PyMT5 (MetaTrader 5 için Python) ile işlemlerinizi dakikalar içinde otomatikleştirmeye başlayın.

---

## 🎯 PyMT5 nedir?

**PyMT5**, yüksek performanslı **gRPC** üzerinden **MetaTrader 5** terminalleriyle etkileşim kurmak için geliştirilmiş, üretim ortamında kullanıma uygun ve tip güvenli bir Python istemci kütüphanesidir. Karmaşık C++ DLL wrapper'larına ihtiyaç bırakmaz; doğrudan ve güvenilir biçimde programatik işlem yapmanızı sağlar.

İhtiyacınıza göre bir arada kullanabileceğiniz **üç katmandan** oluşur:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — ham gRPC, protobuf giriş/çıkışı ve tam kontrol.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — tipli nesneler ve yalın argümanlar.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — tek satırlık yardımcılar.

Bu katmanların nasıl bir arada çalıştığını [Proje Haritası](PROJECT_MAP.md) bölümünde görebilirsiniz.

### 🌟 Öne çıkan avantajlar

-  **Yüksek aktarım hızı**: Milisaniyenin altındaki fiyat tick'leri ve emirlerin yürütülmesi için yerel gRPC streaming.
-  **Üç katmanlı mimari**: Düşük seviyeli gRPC (`MT5Account`), tipli wrapper metotları (`MT5Service`) ve üst düzey kullanım kolaylığı (`MT5Sugar`).
-  **Dayanıklı bağlantı**: Otomatik yeniden bağlanma, exponential backoff ve kanalın arka planda otomatik olarak onarılması.
-  **Kapsamlı API desteği**: Hesap, piyasa verileri, işlemler ve gerçek zamanlı streaming dâhil MT5 terminal API'sinin tamamı üç katmanda sunulur.

---

## 📦 Kurulum ve indirme

PyMT5'i iki şekilde kullanabilirsiniz: **hazır projemizi** kullanabilir ya da **yalnızca protobuf stub'larını** alıp kendi client'ınızı oluşturabilirsiniz.

### 1 · Projemizi kullanın (önerilen)

Geliştirdiğimiz her şey bir arada: üç katman (`MT5Sugar` / `MT5Service` / `MT5Account`), tipli wrapper'lar ve oluşturulmuş stub'lar birbiriyle bağlantılıdır. Üç katmanlı SDK **deponun içinde** yer alır. Depoyu klonlayıp düşük seviyeli istemciyi `package/` klasöründen kurmanız yeterlidir:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5'i kurar (MT5Account + protobuf stub'ları)
python examples/read_account.py     # ilk çalıştırma; yalnızca okuma yapar
```

Bu kurulumla, yüklenen `MetaRpcMT5` paketinden düşük seviyeli `MT5Account`'ı; ayrıca `src/pymt5/` içindeki orta ve üst katmanlar olan `MT5Service` ile `MT5Sugar`'ı ve çalıştırılabilir `examples/` dosyalarını edinirsiniz.

> 🎓 **İlk kez mi kullanıyorsunuz? Tam depoyla başlayın (yukarıdaki `git clone`).** Başlamak için en uygun yol budur: **üç katmanı** (`MT5Account` → `MT5Service` → `MT5Sugar`) yan yana görür, her katman için hazırlanmış, çalıştırıp inceleyebileceğiniz **örnekleri** bulursunuz. Önce SDK'yı bu şekilde öğrenin; rahatça kullanmaya başladıktan sonra ham proto dosyalarından kendi çözümünüzü oluşturmayı değerlendirin (aşağıdaki 2. seçenek).

> Her iki import biçimi de kullanılabilir: `from MetaRpcMT5 import MT5Account` ve `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Yalnızca proto dosyalarını alıp kendiniz oluşturun (ham gRPC)

**İleri düzey kullanım içindir — SDK'yı öğrendikten sonra.** Katmanlarımızı kullanmadan, oluşturulmuş stub'lar üzerinden gateway ile doğrudan iletişim kurabilirsiniz. Stub'lar **`package/MetaRpcMT5/`** klasöründe bulunur (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` ve yardımcı dosyalar).

Örneğin **deponun tamamı yerine yalnızca `package/` klasörünü** indirin:

```bash
# A) En hızlı yöntem — yalnızca alt klasörü alın (Git geçmişi olmadan)
npx degit MetaRPC/PyMT5/package package

# B) Yalnızca Git — sparse-checkout ile sadece package/ klasörünü alın
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Ardından gRPC ve protobuf runtime paketlerini aynı ortamda kurun:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Ham **`.proto`** kaynakları (başka bir dil veya sürüm için stub'ları yeniden oluşturmak üzere) **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** sayfasındaki *Download MT5 Protos* bölümündedir.

> ⚠️ **Stub'lar tek başına kullanılamaz; tek tek dosyaları değil, `package/MetaRpcMT5/` klasörünün tamamını alın.** Her `*_pb2.py` dosyası aynı klasördeki diğer modülleri ve `helpers/` alt klasörünü import eder. Bu yöntem size **üç katmanlı SDK olmadan ham gRPC** sunar. Ayrıntılar için [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) kılavuzuna bakın.

---

## 🔑 API Key ve kimlik doğrulama

MetaRPC üretim uç noktalarına (`mt5.mrpc.pro:443`) bağlanmak için API key gerekir:

1. **Kaydolun**: [https://mrpc.pro/signup](https://mrpc.pro/signup) adresinden ücretsiz hesap oluşturun.
2. **API Key oluşturun**: [https://mrpc.pro/my](https://mrpc.pro/my) adresindeki MetaRPC Portal panelinizde **API Keys** bölümüne giderek kişisel API token'ınızı oluşturup kopyalayın.
3. **Bağlantıyı yapılandırın**: API key/token'ınızı sunucu adresiyle (`mt5.mrpc.pro:443`) birlikte bağlantı ayarlarına ekleyin veya anahtarı doğrudan koda yazmak yerine `MRPC_API_KEY` ortam değişkenini ayarlayın.

> 💡 **`TRIAL` / keysiz kullanım.** Henüz hesabınız yok mu? İlk deneme için key olarak doğrudan `TRIAL` değerini iletin. Normal kullanımda kayıt olarak ücretsiz edinebileceğiniz kendi key'inizi kullanın.

Ayrıca bir MT5 **demo** hesabına (login / password / server, ör. `MetaQuotes-Demo`) ihtiyacınız olacak. Hesap oluşturmak için [MT5 for Beginners](MT5_For_Beginners.md) kılavuzuna bakın (tek tıkla 1 $ karşılığında hesap açabilir veya MT5 terminali üzerinden ücretsiz oluşturabilirsiniz).

### 🆔 Session ID otomatik oluşturulur

`GetId` çağırmanız veya `id` header'ı göndermeniz gerekmez. `Connect` / `ConnectEx` sırasında sunucu bir terminal oturumunun GUID'sini (`terminalInstanceGuid`) oluşturur. SDK de bunu `APIKey`'inizle birlikte sonraki tüm request ve stream'lere otomatik olarak ekler.

---

## 🔌 Bağlanıp hesap bilgilerini okuyun

Bağlanmak ve hesap bilgilerini okumak için düşük seviyeli istemci yeterlidir:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Bakiye: {summary.account_balance}, Özkaynak: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 İlk işleminiz (demo)

Demo hesabınızda tek satırla işlem yapmak için hesabı **Sugar** ile sarın:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # küçük bir demo pozisyonu
print("açılan ticket #", ticket)
await sugar.close_position(ticket)
```

Broker işlemi reddederse işlem yardımcıları error fırlatır; bunları `try/except` içinde yakalayın. [Dönüş kodları ve error modeli](RETURN_CODES_REFERENCE.md) bölümüne bakın.

---

## 🪜 Daha alt bir katmana geçiş

Sugar, Service katmanını; Service ise Account katmanını sarar. Üst katmanda sunulmayan bir özelliğe ihtiyaç duyduğunuzda daha alt katmanı kullanın:

```python
service = sugar.service          # MT5Service — tipli nesneler
account = service.get_account()  # MT5Account — ham Protobuf

quote = await service.get_symbol_tick("EURUSD")   # tipli tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # ham protobuf *Data
```

---

## 🗺️ Dokümantasyon yol haritası

PyMT5'ten en iyi şekilde yararlanmak için dokümanları şu sırayla inceleyin:

1.  **[İlk Projeniz](Your_First_Project.md)** - 10 dakikada çalışan bir proje oluşturup çalıştırın.
2.  **[Proje Haritası](PROJECT_MAP.md)** - Üç mimari katmanı ve etkileşim akışını öğrenin.
3.  **[Sözlük](GLOSSARY.md)** - MetaTrader 5 ve algoritmik trading için temel terimler.
4.  **[Yeni Başlayanlar için MT5](MT5_For_Beginners.md)** - Terminal kurulumu ve demo hesap oluşturma adımları.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Tick, işlem, DOM ve pozisyon güncellemelerine abone olun.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Broker ve gateway return code'larının kapsamlı açıklaması.
7.  **[SDK Ekosistemi](SDK_Ecosystem.md)** - PyMT5'in hesaplar arasında işlemleri kopyalamak için **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ile nasıl birlikte çalıştığı.
