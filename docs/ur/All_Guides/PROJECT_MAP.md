# 🗺️ PyMT5 پروجیکٹ کا نقشہ

> پورا پروجیکٹ ایک annotated درخت کی صورت میں، لنکس کے ساتھ۔ **لنکس سیکشن کے *جائزوں* کی طرف جاتے ہیں، کبھی انفرادی method صفحات کی طرف نہیں** — methods میں ڈرل کرنے کے لیے کوئی جائزہ کھولیں۔

---

## 🧱 تین تہیں

PyMT5 تین الگ تہوں میں بنا ہے۔ آپ کا کوڈ کسی بھی سطح پر داخل ہو سکتا ہے۔

| تہہ | ماخذ | کیا کرتی ہے | جائزہ |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service پر سہولت: risk-based sizing، price/volume normalization، point-offset helpers، batch close/cancel۔ | [MT5Sugar جائزہ](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typed facade: صاف signatures جو تیار Python ڈیٹا لوٹاتے ہیں (خام proto نہیں)۔ زیادہ تر کوڈ یہی استعمال کرتا ہے۔ | [MT5Service جائزہ](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | کم سطح کا gRPC: proto request/reply، connect/session، auto-reconnect، streaming۔ باقی سب اسی پر ہے۔ | [MT5Account جائزہ](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 ریپوزٹری درخت

- **`PyMT5/`** — ریپو جڑ (examples/demo پروجیکٹ؛ SDK خود importable `pymt5` پیکیج ہے)
  - **`src/pymt5/`** — وہ پیکیج جو آپ `import` کرتے ہیں
    - `mt5_service.py` — **تہہ 2** ماخذ → [MT5Service جائزہ](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **تہہ 3** ماخذ → [MT5Sugar جائزہ](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — کم سطح کی gRPC تہہ
    - `mt5_account.py` — **تہہ 1** ماخذ → [MT5Account جائزہ](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`، connection اور retry helpers
    - `*_pb2.py` / `*_pb2_grpc.py` — تیار gRPC / protobuf stubs (خام contract)
  - **`examples/`** — چلنے والے demos (نمبر والا مینو)، `main.py` سے شروع
    - `main.py` — interactive مینو / CLI runner → [شروعات](GETTING_STARTED.md)
    - **`0_common/`** — مشترک helpers (`demo_helpers.py`، `progress_bar.py`) + `settings.json` (آپ کے MT5 credentials) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account جائزہ](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service جائزہ](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar جائزہ](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies جائزہ](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — یہ دستاویزات سائٹ (نیچے والا نقشہ دیکھیں)
  - **`tests/`** — unit tests
  - `mkdocs.yml` — docs سائٹ config · `.github/workflows/` — CI

---

## 📚 دستاویزات درخت

- **`docs/`**
  - [ہوم](../index.md) — لینڈنگ صفحہ
  - **`All_Guides/`** — گائیڈز (شروعات، آپ کا پہلا پروجیکٹ، لغت، Sync بمقابلہ Async، gRPC Streaming، ENUMs، Return Codes، …)؛ بائیں nav یا [docs سائٹ](https://metarpc.github.io/PyMT5/) پر دیکھیں
  - **`MT5Account/`** — کم سطح کی gRPC docs → [جائزہ](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(اندر per-method صفحات)*
  - **`MT5Service/`** — typed facade docs → [جائزہ](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(اندر per-method صفحات)*
  - **`MT5Sugar/`** — convenience API docs → [جائزہ](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(اندر per-method صفحات)*
  - **`Strategies/`** — پانچ orchestrators → [جائزہ](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(اندر per-strategy صفحات)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assets اور theme

> `MT5Account/`، `MT5Service/`، `MT5Sugar/` اور `Strategies/` فولڈرز per-method / per-strategy صفحات رکھتے ہیں۔ ڈیزائن کے مطابق یہ نقشہ صرف ان کے **جائزوں** سے لنک کرتا ہے — ہر جائزہ اپنی تفصیل صفحات کا انڈیکس ہے۔

---

## 🎯 کون سی تہہ استعمال کریں؟

- **زیادہ تر ٹریڈنگ ایپس → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risk sizing اور auto-normalization آپ کو off-quote اور invalid-volume rejection سے بچاتے ہیں۔
- **اپنی execution → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** Typed calls جب آپ خود sizing/normalization سنبھالتے ہیں۔
- **پروٹوکول سطح کا کنٹرول → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** خام proto structures اور streams۔