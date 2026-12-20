# 🗺️ PyMT5 project map

> पूरे project का links सहित annotated tree। **Links section के *overviews* पर जाते हैं, किसी method के अलग page पर नहीं** — methods की जानकारी पाने के लिए overview खोलें।

---

## 🧱 तीन layers

PyMT5 तीन स्वतंत्र layers से बना है। आपका code किसी भी level से शुरू हो सकता है।

| Layer | Source | इसका काम | Overview |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service के ऊपर convenience layer: risk के आधार पर sizing, price/volume normalization, point-offset helpers और कई orders को एक साथ बंद/cancel करना। | [MT5Sugar का परिचय](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | Typed facade: सरल signatures, जो तैयार Python data लौटाते हैं (raw proto नहीं)। ज़्यादातर code इसी का इस्तेमाल करता है। | [MT5Service का परिचय](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | Low-level gRPC: proto request/reply, connect/session, auto-reconnect और streaming। बाकी सभी layers इसी पर बनी हैं। | [MT5Account का परिचय](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Repository का tree

- **`PyMT5/`** — repo root (examples/demo project; SDK खुद import करने योग्य `pymt5` package है)
  - **`src/pymt5/`** — वह package जिसे आप `import` करते हैं
    - `mt5_service.py` — **Layer 2** का source → [MT5Service का परिचय](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **Layer 3** का source → [MT5Sugar का परिचय](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — low-level gRPC परत
    - `mt5_account.py` — **Layer 1** का source → [MT5Account का परिचय](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, connection और retry helpers
    - `*_pb2.py` / `*_pb2_grpc.py` — generated gRPC / protobuf stubs (मूल contract)
  - **`examples/`** — चलाने योग्य demos (number वाला menu), `main.py` से शुरू करें
    - `main.py` — interactive menu / CLI runner → [शुरुआत करें](GETTING_STARTED.md)
    - **`0_common/`** — साझा helpers (`demo_helpers.py`, `progress_bar.py`) + `settings.json` (आपकी MT5 credentials) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account का परिचय](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service का परिचय](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar का परिचय](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies का परिचय](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox की मार्गदर्शिका](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — यह documentation site (नीचे map देखें)
  - **`tests/`** — unit tests
  - `mkdocs.yml` — docs site की configuration · `.github/workflows/` — CI

---

## 📚 Documentation का tree

- **`docs/`**
  - [Home](../index.md) — मुख्य पेज
  - **`All_Guides/`** — गाइड (शुरुआत, आपका पहला प्रोजेक्ट, शब्दावली, Sync बनाम Async, gRPC Streaming, ENUMs, Return Codes आदि); इन्हें बाएँ navigation menu या [दस्तावेज़ साइट](https://metarpc.github.io/PyMT5/) पर देखें
  - **`MT5Account/`** — low-level gRPC दस्तावेज़ → [अवलोकन](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(अंदर हर method का अलग पेज है)*
  - **`MT5Service/`** — typed facade के दस्तावेज़ → [अवलोकन](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(अंदर हर method का अलग पेज है)*
  - **`MT5Sugar/`** — सुविधा देने वाली API के दस्तावेज़ → [अवलोकन](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(अंदर हर method का अलग पेज है)*
  - **`Strategies/`** — पाँच orchestrator → [अवलोकन](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(अंदर हर strategy का अलग पेज है)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — assets और theme

> `MT5Account/`, `MT5Service/`, `MT5Sugar/` और `Strategies/` folders में हर method या strategy का अलग page है। इस map में जानबूझकर केवल उनके **overviews** के links दिए गए हैं — हर overview अपने detail pages की सूची है।

---

## 🎯 कौन-सी layer इस्तेमाल करें?

- **ज़्यादातर trading apps के लिए → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** Risk के आधार पर sizing और auto-normalization आपको off-quote तथा invalid-volume rejection से बचाते हैं।
- **अपना execution control करने के लिए → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** जब आप अपनी sizing/normalization खुद manage करते हों, तब typed calls इस्तेमाल करें।
- **Protocol-level control के लिए → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Raw proto structures और streams।
