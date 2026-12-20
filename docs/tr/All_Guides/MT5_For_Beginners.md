# MT5'e yeni başlayanlar: Alım satımda ilk adımlarınız

Hoş geldiniz! Bu kılavuz, MetaTrader 5'i veya alım satımı daha önce hiç deneyimlememiş kişiler için hazırlandı. Başlamak için bilmeniz gerekenleri adım adım anlatacağız.

---

## MetaTrader 5 (MT5) nedir?

**MetaTrader 5**, dünya çapında milyonlarca yatırımcının kullandığı güçlü bir alım satım platformudur. Şunları yapmanızı sağlar:

- Forex, hisse senetleri, emtialar ve kripto paralarla işlem yapmak
- Grafik ve indikatörlerle piyasaları analiz etmek
- Otomatik alım satım stratejileri çalıştırmak
- Açık pozisyonlarınızı gerçek zamanlı izlemek

MT5'i finansal piyasalara eriştiğiniz bir "kokpit" gibi düşünebilirsiniz. PyMT5, bu kokpiti Python koduyla kontrol etmenizi sağlar.

---

## Demo ve gerçek hesap: Güvenli başlayın

### Neden demo hesapla başlamalısınız?

**Demo hesap**, sanal para kullanılan ve risksiz şekilde pratik yapmanızı sağlayan bir hesaptır. Şu nedenlerle demo hesapla başlamanızı **önemle öneriyoruz**:

- ✅ **Sıfır risk** - sanal fonlarla pratik yapın (genellikle 10.000–100.000 $)
- ✅ **Gerçek piyasa koşulları** - canlı fiyatlar ve piyasa davranışı
- ✅ **Platformu öğrenin** - gerçek parayı riske atmadan önce MT5'in nasıl çalıştığını anlayın
- ✅ **Kodunuzu test edin** - PyMT5 uygulamalarınızı geliştirmek ve test etmek için idealdir

### Gerçek hesap

**Gerçek hesapta** kendi paranız kullanılır. Gerçek işlemlere ancak şu koşullarda geçin:

- MT5'in nasıl çalıştığını anladığınızda
- Stratejilerinizi demo hesapta kapsamlı biçimde test ettiğinizde
- İçerdiği risklerin farkında olduğunuzda

---

## Hızlı Başlangıç: Demo Hesap Oluşturma

MT5 demo hesabını iki şekilde edinebilirsiniz: MetaRPC Explorer üzerinden **1 $ karşılığında anında** ya da MT5 terminalinden **ücretsiz** (adımlar aşağıda).

### ⚡ En hızlı yöntem — mrpc.pro üzerinden tek tıkla (1 $)

Canlı API deneme ortamı olan **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**, terminal kurmadan anında demo hesap açar:

1. **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** sayfasını açın (önce oturum açın). **API key**'iniz üst bölümde (*Active* · **Copy key**) zaten gösterilir.
2. Demo hesabın **sunucu değeri `MetaQuotes-Demo` olarak sabittir**. **Open demo account ($1)** düğmesine tıklayın. **1 $ tutarındaki ücret aracı kuruma değil, API key'inizin bağlı olduğu MetaRPC bakiyenize** yansıtılır.
3. Demo hesap **anında** oluşturulur ve kullanıma hazır **login / password / server** bilgileri verilir. Key otomatik eklendiğinden API çağrılarını doğrudan bu sayfada da çalıştırabilirsiniz.

Demo hesabın **login / password / server** bilgilerini kopyalayın ve Python üzerinden bağlanmak için [Başlangıç](GETTING_STARTED.md) kılavuzuna geçin.

### 🖥️ Ücretsiz — MT5 terminalinde demo hesap oluşturun

Ücretsiz yöntem: MetaQuotes demo hesabını doğrudan MT5 terminal uygulaması üzerinden oluşturun. Bu bölümün devamında adımlar tek tek açıklanmıştır.

### 1️⃣ Adım: MT5 terminalini indirip kurun

1. Resmî MetaTrader web sitesini ziyaret edin: [https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. İşletim sisteminize uygun sürümü indirin (Windows/Mac/Linux)

3. Uygulamayı kurun

---

### 2️⃣ Adım: MT5'i başlatıp Navigator panelini bulun

MetaTrader 5 uygulamasını açtığınızda genellikle şu seçenekleri sunan bir açılır pencere görünür:

- MQL topluluğuna kaydolma

- Yeni hesap açma veya mevcut hesaba giriş yapma

Bu pencere otomatik açılmazsa **Navigator** panelini bulun.

![Navigator panelinin yeri](../Guide_Images/1.%20NAV.png)


**Navigator panelini bulma:**

**Navigator** paneli genellikle ekranın **sol tarafında**, **Market Watch** panelinin altında bulunur.

**Navigator panelinin içinde** birkaç bölüm göreceksiniz:

- Hesaplar
- Abonelikler
- İndikatörler
- Expert Advisor’lar
- Diğerleri

---

### 3️⃣ Adım: Yeni demo hesap açın

1. **Navigator** panelinde **Accounts** bölümünü bulun
2. "Accounts" üzerine **sağ tıklayın**
3. Bağlam menüsünden **"Hesap açın"** seçeneğini belirleyin

Aracı kurum sunucularını arama paneli açılır.

---

### 4️⃣ Adım: MetaQuotes Demo sunucusunu seçin

Aracı kurum arama penceresinde kullanılabilir MT5 sunucularının listesini görürsünüz.

**İlk demo hesabınız için en basit seçeneği kullanacağız:**

- Listede **"MetaQuotes-Demo"** veya **"MetaQuotes Ltd"** adını bulun
- Bu, MetaTrader geliştiricilerinin sunduğu standart demo sunucusudur
- Hemen göremezseniz bulmak için üstteki arama alanını kullanın

**MetaQuotes sunucusunu seçin** ve **Next** düğmesine tıklayın.

![MetaQuotes sunucusu seçimi](../Guide_Images/2.%20META.png)

---

### 5️⃣ Adım: Hesap türünü seçin

Sonraki ekranda şu seçenekler bulunur:

- **Yeni demo hesap aç** (en üstteki seçenek)
- Mevcut bir hesaba giriş yap (demo veya gerçek hesap)

**"Yeni demo hesabı açın" seçeneğini belirleyin** ve **Next** düğmesine tıklayın.

![Yeni demo hesabı açma](../Guide_Images/3.%20OPEN.png)


---

### 6️⃣ Adım: Kişisel bilgilerinizi doldurun

Şimdi bilgilerinizi isteyen formu göreceksiniz:

- **Name**: Adınız
- **Last Name**: Soyadınız
- **Email**: E-posta adresiniz
- **Phone**: İsteğe bağlı (demo hesapta boş bırakabilirsiniz)
- **Account Type**: İstediğiniz hesap ayarlarını seçin
- **Deposit**: Sanal bakiye tutarı (ör. 10.000 $)
- **Leverage**: Başlangıç için 1:100 uygun bir seçenektir
- **Currency**: USD, EUR vb.

Koşulları kabul etmek için **onay kutusunu işaretleyin** ve ardından **Next** düğmesine tıklayın.

![Kişisel bilgiler formu](../Guide_Images/4.%20creator.png)

---

### 7️⃣ Adım: Hesap kimlik bilgilerinizi kaydedin

MT5 şimdi demo hesabınızı oluşturur ve kimlik bilgilerinizi gösterir:

**Gösterilen önemli bilgiler:**

- **Login**: Hesap numaranız (ör. 591129415)
- **Password**: İşlem yapmanızı sağlayan master parolanız
- **Investor Password**: Salt okunur parola (izleme için)
- **Server**: Server adı (ör. "MetaQuotes-Demo")

**⚠️ ÇOK ÖNEMLİ**: **Bu bilgileri hemen kaydedin!** Şunlar için gerekecek:

- MT5'e yeniden giriş yapma
- PyMT5'i `examples/0_common/settings.json` dosyasında yapılandırma

Hesap oluşturmayı tamamlamak için **Finish** düğmesine tıklayın.

![Hesap giriş bilgileri](../Guide_Images/5.%20OKK.png)

---

### 8️⃣ Adım: PyMT5'i kimlik bilgilerinizle yapılandırın

MT5 demo hesabınız hazır. Şimdi PyMT5'i bu hesaba bağlanacak şekilde yapılandırın.

1. PyMT5 projenizi açın
2. **`examples/0_common/settings.json`** dosyasına gidin
3. Az önce kaydettiğiniz bilgileri girin:


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**Önemli notlar:**

- **user**: Kendi login numaranızla değiştirin
- **password**: Kendi parolanızla değiştirin
- **mt_cluster**: MT5'te görünen sunucu adını aynen kullanın (ör. "MetaQuotes-Demo")
- **host, port, grpc_server**: MetaRPC ekibi tarafından sağlanır (değiştirmeyin)
- **api_key**: MetaRPC key'iniz; denemek için `"TRIAL"` kullanabilirsiniz (alternatif olarak `MRPC_API_KEY` ayarlayın)

---

### 9️⃣ Adım: MT5 bağlantısını doğrulayın

MT5 terminaline dönün:

1. MT5 yeni demo hesabınıza otomatik olarak giriş yapmış olmalı
2. Terminal penceresinin **sağ alt köşesine** bakın; şunları görmelisiniz:
   - **Yeşil bağlantı göstergesi** (sunucuya bağlı olduğunuzu gösterir)
   - **Hesap bakiyeniz** (ör. 10.000 $)

**Artık test etmeye hazırsınız!**

---

### 🔟 Adım: PyMT5'i test etmeye başlayın

MT5 demo hesabınız oluşturulup `settings.json` yapılandırıldığına göre örnekleri çalıştırmaya başlayabilirsiniz:

```bash
# examples klasörüne geç
cd examples

# İlk örneğinizi çalıştırın
python main.py 1

# Ya da etkileşimli menüyü başlatın
python main.py
```

Alım satım işlemleri yapıldıkça demo hesabınızın bakiyesi buna göre artar veya azalır. **Dilediğiniz gibi deneyin**; demo hesapta sanal para kullanılır.

PyMT5 ile gerçekleştirilen tüm işlemler MT5 terminalinizde gerçek zamanlı görünür.

---

## 💡 Temel alım satım kavramları

Herhangi bir şeyi otomatikleştirmeden önce, dokümanların geri kalanını anlamanıza yardımcı olacak birkaç temel kavramı öğrenin.

### Temel finans terimleri

| Terim | Kısaca |
| ---- | ----------- |
| **Bakiye (Balance)** | Açık işlemler hesaba katılmadan hesaplanan tutar. |
| **Özkaynak (Equity)** | Bakiye **artı** şu anda açık işlemlerinizin kârı veya zararı. |
| **Teminat (Margin)** | İşlem açıkken bu işlem için ayrılan tutar. |
| **Serbest teminat (Free margin)** | Yeni işlem açmak için kullanılabilir tutar. |

İşlem açtığınızda equity her tick'te değişir. İşlemi kapattığınızda sonuç balance'a yansır. PyMT5'te bu değerleri `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` ve `sugar.get_free_margin()` metotlarıyla alabilirsiniz.

### Alış ve satış

* **Buy** (long pozisyon açma) — fiyat **yükselirse** kâr edersiniz.
* **Sell** (short pozisyon açma) — fiyat **düşerse** kâr edersiniz.

İşlemler **lot** (volume) ile yapılır. `0.01` micro lot'tur; yaygın en küçük hacimdir ve öğrenmek için uygundur.

İşleme iki şekilde girebilirsiniz:

* **Market order** — mevcut fiyattan **hemen** gerçekleşir (`sugar.buy_market` / `sugar.sell_market`).
* **Pending order** — belirli bir fiyatı bekler. **LIMIT**, daha iyi bir fiyatı; **STOP** ise kırılımı bekler (`sugar.buy_limit` / `sugar.sell_stop` vb.).

### İşleminizi koruyun

* **Stop-Loss (SL)** — fiyat belirlediğiniz ölçüde aleyhinize giderse işlemi otomatik kapatır ve zararı sınırlar.
* **Take-Profit (TP)** — hedefinize ulaşıldığında işlemi otomatik kapatır.

Bunları fiyat olarak belirleyebilir veya SDK'nın **pip** mesafelerine göre hesaplamasını sağlayabilirsiniz:

```python
# 20 pip stop, 40 pip hedef; hacim otomatik belirlenir (bakiyenin %1'i riske edilir)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### Emirler, pozisyonlar ve gerçekleşmeler

Yeni başlayanlar bu kavramları sıkça karıştırır; şu ayrımı aklınızda tutun:

* **Order (emir)**, verilen *talimattır*.
* **Position (pozisyon)**, bu talimat sonucunda açık kalan *işlemdir*.
* **Deal (gerçekleşme)**, pozisyonu oluşturan her bir *işlem gerçekleşmesidir* (fill).

MT5'te bunlar **ayrı** kavramlardır (MT4'ten farklı olarak). Gerçekleşen bir piyasa BUY emri, **ticket** numarasıyla tanımlanan bir **position** oluşturur. `buy_market()` bu numarayı döndürür; `close_position(ticket)` ise bu numarayı kullanır.

---

## 🧩 MT5 parola türlerini anlama

MT5, güvenlik ve esneklik için **iki tür parola** kullanır:

### Ana parola (Master Password)

- Alım satım hesabınıza **tam erişim**
- İşlem açıp kapatma, para yatırma/çekme ve ayarları değiştirme
- Hesap kaydı sırasında oluşturduğunuz parola **budur**
- Bu parolayı şu işlemler için kullanın:
  - Alım satım (PyMT5 uygulamaları dâhil)
  - Hesap ayarlarını değiştirme
  - Para çekme (gerçek hesaplarda)

### Investor Password (salt okunur parola)

- Hesabınıza **yalnızca görüntüleme erişimi**
- İşlemleri, bakiyeyi ve geçmişi görebilir; **ancak işlem yapamaz**
- Şu amaçlarla kullanışlıdır:
  - Alım satım performansınızı başkalarıyla paylaşma (yatırımcılar, arkadaşlar)
  - Hesabı işlem riski olmadan izleme
  - Denetim ve analiz araçları

**Investor password nasıl alınır:**

1. MT5'te **Tools → Options** bölümüne gidin
2. **Server** sekmesini seçin
3. "Investor Password" yanındaki **Change** düğmesine tıklayın
4. Yeni investor password belirleyin

---

## Broker seçimi (isteğe bağlı)

Pratik yapmak için MetaQuotes demo sunucusunu kullanabilirsiniz; ancak şu amaçlarla belirli bir aracı kurum seçmek isteyebilirsiniz:

- Daha sonra gerçek hesapta işlem yapmak
- Daha iyi demo koşulları (spread değerleri, enstrümanlar)
- Bölgenize özel destek

### Popüler MT5 broker'ları:

**Not**: Bu finansal tavsiye değildir. Broker seçmeden önce kendi araştırmanızı mutlaka yapın.

- **IC Markets** - Forex ve düşük spread değerleriyle popüler
- **Pepperstone** - Güçlü düzenlemelere tabi ve yeni başlayanlar için uygun
- **OANDA** - Güçlü itibara sahip, ABD müşterilerini kabul ediyor
- **XM** - Kolay hesap açılışı ve çok sayıda hesap türü
- **RoboForex** - Otomatik alım satım için uygun
- **FxPro** - İyi demo işlem koşulları sunuyor (PyMT5 örneklerinde kullanılıyor)

### Nelere dikkat etmeli:

- ✅ **Regülasyon** - FCA, ASIC, CySEC vb. kurumlar tarafından denetlenip denetlenmediğini kontrol edin.

- ✅ **MT5 desteği** - Yalnızca MT4 değil, MT5 de sunduklarından emin olun.

- ✅ **Demo hesap** - Süresi dolmayan ücretsiz demo (demo hesaplar genellikle 30 gün sonra pasif olur).

- ✅ **Uygun spread değerleri** - Spread ne kadar düşükse işlem maliyeti de o kadar düşer.

- ✅ **Müşteri desteği** - Dilinizde yanıt veren destek.

---

## Sırada ne var?

Demo hesabınız hazır ve temel kavramları öğrendiniz; şimdi şunlara geçebilirsiniz:

### 1. PyMT5 kurulumu

PyMT5'i MT5 hesabınıza bağlamak için ana başlangıç kılavuzumuzu izleyin:

👉 **[PyMT5 ile Başlangıç](GETTING_STARTED.md)**

### 2. API mimarisini anlama

PyMT5, düşük seviyeden üst seviyeye uzanan **üç katmandan** oluşur. İhtiyacınıza göre hangi katmandan başlayacağınızı seçebilirsiniz:

#### Katman 1: MT5Account (Düşük seviyeli gRPC temeli)
👉 **[MT5Account Overview](../MT5Account/MT5Account.Master.Overview.md)**

- MT5 terminaline **doğrudan gRPC çağrıları**
- **Tüm yapının temeli** - diğer katmanlar bunu kendi içinde kullanır
- En yüksek kontrol ve esneklik
- En uygun olduğu durum: Ayrıntılı kontrol isteyen ileri düzey kullanıcılar

#### Katman 2: MT5Service (Kullanışlı wrapper'lar)
👉 **[MT5Service Overview](../MT5Service/MT5Service.Overview.md)**

- MT5Account gRPC çağrılarını saran **wrapper metotları**
- Basitleştirilmiş error handling ve response ayrıştırma
- Ham gRPC'ye göre daha kolay kullanım
- En uygun olduğu durum: Yaygın alım satım senaryolarının çoğu

#### Katman 3: MT5Sugar (Üst düzey yardımcılar)
👉 **[MT5Sugar API Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- Kullanımı kolaylaştıran metotlar ve **syntactic sugar**
- Zincirlenebilir işlemler ve akıllı varsayılanlar
- En sezgisel, yeni başlayanlar için en uygun katman
- En uygun olduğu durum: Hızlı prototipleme ve basit stratejiler

---

## Önemli hatırlatmalar

### 🛡️ Güvenlik

- **Ana parolanızı asla kimseyle paylaşmayın**
- İzleme ve analiz araçlarında investor password kullanın
- Kimlik bilgilerinizi güvende tutun (parola yöneticisi kullanın)

### 📊 Risk yönetimi

- Demo hesaplar **risksizdir**, ancak iyi alışkanlıklar edinin:
  - Her zaman Stop Loss kullanın
  - Her işlemde %1-2'den fazlasını riske atmayın
  - Position hacmi hesaplamalarını anlayın

### 🧪 Test

- Tüm PyMT5 kodunuzu önce **demo hesapta** test edin
- Stratejileri günler değil haftalar/aylar boyunca doğrulayın
- Demo hesapta yaptığınız işlemler, gerçek hesapta elde edeceğiniz sonuçları garanti etmez

### 📚 Eğitim

- Alım satımı öğrenmek zaman ve emek ister
- Kazanmaya değil öğrenmeye odaklanın
- Kursları, kitapları ve toplulukları değerlendirin

---

## Kullanışlı Python komutları

### Kurulum

```bash
# PyMT5 paketini tüm bağımlılıklarıyla kur
pip install MetaRpcMT5
```

### Örnekleri çalıştırma

```bash
# Önce examples klasörüne geç
cd examples

# Seçenek 1: Belirli bir örneği numarasıyla çalıştır
python main.py 1

# Seçenek 2: Etkileşimli menü
python main.py

# Seçenek 3: Örnek dosyasını doğrudan çalıştır
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### Ortamı kontrol etme

```bash
# Python sürümünü doğrula (3.8+ gerekir)
python --version
```

---

**Kod yazmaya hazır mısınız?** PyMT5'i MT5 hesabınıza bağlamak için [Başlangıç](GETTING_STARTED.md) kılavuzuna geçin!

**Alım satım yolculuğunuzda başarılar! 🚀**
