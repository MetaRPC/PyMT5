# 🗺️ PyMT5 திட்ட வரைபடம்

> இந்த வரைபடம் திட்டத்தின் கோப்பமைப்பையும் ஒவ்வொரு பகுதியின் பயன்பாட்டையும் காட்டுகிறது. **இணைப்புகள் அந்தந்தப் பகுதியின் அறிமுகப் பக்கத்துக்கு அழைத்துச் செல்லும்.** அங்கிருந்து தனிப்பட்ட செயல்முறைகளின் விவரங்களைக் காணலாம்.

---

## 🧱 மூன்று அடுக்குகள்

PyMT5 மூன்று அடுக்குகளாக அமைந்துள்ளது. உங்கள் நிரலுக்குத் தேவையான அடுக்கை நேரடியாகப் பயன்படுத்தலாம்.

| அடுக்கு | மூலக் கோப்பு | பயன்பாடு | அறிமுகம் |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service வழங்கும் வசதிகளுடன், ஆபத்துக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடலாம். விலையையும் அளவையும் அனுமதிக்கப்பட்ட படிநிலைகளுக்குச் சீராக்கலாம், point அலகில் விலை இடைவெளியைக் குறிப்பிடலாம், பல நிலைகளை ஒரே அழைப்பில் மூடலாம் அல்லது பல ஆர்டர்களை ரத்து செய்யலாம். | [MT5Sugar அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | உள்ளீடு மற்றும் வெளியீட்டு வகைகள் வரையறுக்கப்பட்ட அடுக்கு. அழைப்புகள் நேரடியாகப் பயன்படுத்தக்கூடிய Python தரவுப் பொருள்களை வழங்குகின்றன. பெரும்பாலான நிரல்களுக்கு இந்த அடுக்கு போதும். | [MT5Service அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | கீழ்நிலை gRPC அடுக்கு. Protobuf கோரிக்கைகளையும் பதில்களையும் கையாளுதல், அமர்வைத் தொடங்குதல், தானாக மீண்டும் இணைதல், நேரடித் தரவைப் பெறுதல் ஆகிய வசதிகளை வழங்குகிறது. மற்ற இரண்டு அடுக்குகளுக்கும் இதுவே அடிப்படை. | [MT5Account அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
உங்கள் நிரல்  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 Git களஞ்சியத்தின் கோப்பமைப்பு

- **`PyMT5/`** — திட்டத்தின் முதன்மைக் கோப்புறை. எடுத்துக்காட்டுகள் இதில் உள்ளன. SDK-ஐ `pymt5` என்ற தொகுப்பாக import செய்யலாம்.
  - **`src/pymt5/`** — import செய்யும் package
    - `mt5_service.py` — **அடுக்கு 2** மூலக் கோப்பு → [MT5Service அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **அடுக்கு 3** மூலக் கோப்பு → [MT5Sugar அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — கீழ்நிலை gRPC அடுக்கு
    - `mt5_account.py` — **அடுக்கு 1** மூலக் கோப்பு → [MT5Account அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, இணைப்பு மற்றும் மீண்டும் முயல்வதற்கான உதவிச் செயல்முறைகள்
    - `*_pb2.py` / `*_pb2_grpc.py` — உருவாக்கப்பட்ட gRPC / protobuf stub-கள் (raw protocol விவரக்குறிப்பு)
  - **`examples/`** — இயக்கிப் பார்க்கக்கூடிய demo-கள் (எண் வரிசையிலான menu); `main.py`-இலிருந்து இயக்கப்படும்
    - `main.py` — interactive menu / CLI இயக்கி → [தொடங்குதல்](GETTING_STARTED.md)
    - **`0_common/`** — பொதுவான helper-கள் (`demo_helpers.py`, `progress_bar.py`), MT5 login விவரங்களைக் கொண்ட `settings.json` மற்றும் protobuf inspector (16) → [Protobuf Inspector வழிகாட்டி](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies அறிமுகம்](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox வழிகாட்டி](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — இந்த ஆவணத் தளம் (கீழே உள்ள வரைபடத்தைப் பார்க்கவும்)
  - **`tests/`** — unit test-கள்
  - `mkdocs.yml` — ஆவணத் தள அமைப்புகள் · `.github/workflows/` — CI செயல்முறைகள்

---

## 📚 ஆவணக் கோப்பமைப்பு

- **`docs/`**
  - [முகப்புப் பக்கம்](../index.md) — தொடக்கப் பக்கம்
  - **`All_Guides/`** — வழிகாட்டிகள் (தொடங்குதல், முதல் திட்டம், சொற்களஞ்சியம், Sync vs Async, gRPC Streaming, ENUMs, திரும்பும் குறியீடுகள் உள்ளிட்டவை); இடதுபுற navigation-இலோ [ஆவணத் தளத்திலோ](https://metarpc.github.io/PyMT5/) பார்க்கலாம்
  - **`MT5Account/`** — கீழ்நிலை gRPC ஆவணங்கள் → [அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(ஒவ்வொரு செயல்முறைக்கும் தனிப் பக்கம் உள்ளது)*
  - **`MT5Service/`** — வகைகள் வரையறுக்கப்பட்ட facade ஆவணங்கள் → [அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(ஒவ்வொரு செயல்முறைக்கும் தனிப் பக்கம் உள்ளது)*
  - **`MT5Sugar/`** — எளிய பயன்பாட்டுக்கான API ஆவணங்கள் → [அறிமுகம்](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(ஒவ்வொரு செயல்முறைக்கும் தனிப் பக்கம் உள்ளது)*
  - **`Strategies/`** — ஐந்து orchestrator-கள் → [அறிமுகம்](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(ஒவ்வொரு strategy-க்கும் தனிப் பக்கம் உள்ளது)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — படங்கள், style மற்றும் theme கோப்புகள்

> `MT5Account/`, `MT5Service/`, `MT5Sugar/`, `Strategies/` ஆகிய கோப்புறைகளில் method அல்லது strategy வாரியான பக்கங்கள் உள்ளன. இங்கே அந்தப் பகுதிகளின் **overview** பக்கங்கள் மட்டுமே இணைக்கப்பட்டுள்ளன. ஒவ்வொரு overview பக்கத்திலிருந்தும் விரிவான பக்கங்களுக்குச் செல்லலாம்.

---

## 🎯 எந்த அடுக்கைப் பயன்படுத்துவது?

- **பெரும்பாலான வர்த்தகப் பயன்பாடுகள் → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** ஏற்கும் இழப்புக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடலாம். விலையையும் அளவையும் தானாகச் சீராக்குவதால், பொருந்தாத மதிப்புகளால் ஆர்டர் நிராகரிக்கப்படும் வாய்ப்பைக் குறைக்கலாம்.
- **ஆர்டர் நிறைவேற்றத்தை நீங்களே நிர்வகிக்க → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** வர்த்தக அளவைக் கணக்கிடுவதையும் விலை, அளவைச் சீராக்குவதையும் உங்கள் நிரலே கையாண்டால், வகைகள் வரையறுக்கப்பட்ட இந்த அழைப்புகளைப் பயன்படுத்துங்கள்.
- **நெறிமுறை அளவிலான கட்டுப்பாடு → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** Protobuf தரவுக் கட்டமைப்புகளையும் தரவோடைகளையும் நேரடியாகக் கையாளலாம்.
