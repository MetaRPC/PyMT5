# 🗺️ PyMT5 Proje Haritası

> Projenin tamamı, açıklamalı bir ağaç yapısı ve bağlantılarla tek sayfada. **Bağlantılar tek tek metot sayfalarına değil, bölüm *genel bakışlarına* gider** — metot ayrıntılarına ulaşmak için ilgili genel bakışı açın.

---

## 🧱 Üç katman

PyMT5, birbirinden ayrılmış üç katman üzerine kuruludur. Kodunuz herhangi bir katmandan başlayabilir.

| Katman | Kaynak | Görevi | Genel bakış |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | MT5Service üzerine kurulu kullanım kolaylıkları: riske göre hacim belirleme, fiyat/hacim normalizasyonu, point farkı yardımcıları ve toplu kapatma/iptal. | [MT5Sugar genel bakış](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Tipli facade: ham proto içermeyen, kullanıma hazır Python verileri döndüren sade imzalar. Çoğu kodun kullandığı katman. | [MT5Service genel bakış](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Düşük seviyeli gRPC: proto request/reply, bağlantı ve oturum yönetimi, otomatik yeniden bağlanma, streaming. Diğer her şey bu katman üzerine kurulur. | [MT5Account genel bakış](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Kodunuz  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Depo ağacı

- **`PyMT5/`** — depo kökü (örnekler/demo projesi; SDK, içe aktarılabilir `pymt5` paketidir)
  - **`src/pymt5/`** — `import` ettiğiniz paket
    - `mt5_service.py` — **Katman 2** kaynağı → [MT5Service genel bakış](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **Katman 3** kaynağı → [MT5Sugar genel bakış](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — düşük seviyeli gRPC katmanı
    - `mt5_account.py` — **Katman 1** kaynağı → [MT5Account genel bakış](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, bağlantı ve yeniden deneme yardımcıları
    - `*_pb2.py` / `*_pb2_grpc.py` — oluşturulmuş gRPC / protobuf stub'ları (ham sözleşme)
  - **`examples/`** — `main.py` üzerinden başlatılan, numaralı menüdeki çalıştırılabilir demolar
    - `main.py` — etkileşimli menü / CLI çalıştırıcısı → [Başlangıç](GETTING_STARTED.md)
    - **`0_common/`** — ortak yardımcılar (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (MT5 kimlik bilgileriniz) · protobuf inspector (16) → [Protobuf Inspector kılavuzu](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account genel bakış](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service genel bakış](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar genel bakış](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Stratejilere genel bakış](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [Kullanıcı kodu sandbox kılavuzu](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — bu dokümantasyon sitesi (aşağıdaki haritaya bakın)
  - **`tests/`** — birim testleri
  - `mkdocs.yml` — dokümantasyon sitesi yapılandırması · `.github/workflows/` — CI

---

## 📚 Dokümantasyon ağacı

- **`docs/`**
  - [Ana sayfa](../index.md) — giriş sayfası
  - **`All_Guides/`** — kılavuzlar (Başlangıç, İlk Projeniz, Sözlük, Senkron ve Asenkron, gRPC Streaming, ENUM'lar, Dönüş Kodları vb.); sol menüden veya [dokümantasyon sitesinden](https://metarpc.github.io/PyMT5/) göz atın
  - **`MT5Account/`** — düşük seviyeli gRPC dokümanları → [genel bakış](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(metot sayfaları içeride)*
  - **`MT5Service/`** — tipli facade dokümanları → [genel bakış](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(metot sayfaları içeride)*
  - **`MT5Sugar/`** — kolaylık sağlayan API dokümanları → [genel bakış](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(metot sayfaları içeride)*
  - **`Strategies/`** — beş orchestrator → [genel bakış](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(strateji sayfaları içeride)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — varlıklar ve tema

> `MT5Account/`, `MT5Service/`, `MT5Sugar/` ve `Strategies/` klasörlerinde metot veya strateji bazında sayfalar bulunur. Bu harita tasarım gereği yalnızca bu klasörlerin **genel bakışlarına** bağlantı verir; her genel bakış, kendi ayrıntılı sayfalarının dizinidir.

---

## 🎯 Hangi katmanı kullanmalısınız?

- **Çoğu alım satım uygulaması → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Riske göre hacim belirleme ve otomatik normalizasyon, geçersiz fiyat veya hacim nedeniyle emirlerin reddedilmesini önlemeye yardımcı olur.
- **Özel emir yürütme → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Hacim ve normalizasyonu kendiniz yönetirken türlendirilmiş çağrılar kullanın.
- **Protokol düzeyinde kontrol → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Ham proto yapıları ve stream'ler.
