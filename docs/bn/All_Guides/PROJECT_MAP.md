# 🗺️ PyMT5 প্রজেক্ট ম্যাপ

> প্রকল্পটির সম্পূর্ণ কাঠামো টীকা ও লিংকসহ ট্রি আকারে দেখানো হয়েছে। **লিংকগুলো সরাসরি কোনো নির্দিষ্ট মেথডের পেজে নয়, বরং সংশ্লিষ্ট সেকশনের *overview* পেজে নিয়ে যায়** — overview খুলে সেখান থেকে বিস্তারিত মেথডগুলো দেখুন।

---

## 🧱 তিনটি স্তর

PyMT5 পরস্পর থেকে স্বাধীন তিনটি স্তরে তৈরি। আপনার কোড যেকোনো স্তর থেকেই কাজ শুরু করতে পারে।

| স্তর               | সোর্স                               | এর কাজ                                                                                                                                                                           | Overview                                                                                      |
| ------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| **3 · MT5Sugar**   | `src/pymt5/mt5_sugar.py`            | Service-এর ওপর ভিত্তি করে সুবিধাজনক ফিচার: ঝুঁকিভিত্তিক পজিশন সাইজ নির্ধারণ, মূল্য ও ভলিউম স্বাভাবিকীকরণ, পয়েন্ট-অফসেট সহায়ক এবং একসঙ্গে একাধিক পজিশন বন্ধ বা অর্ডার বাতিল করা। | [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)       |
| **2 · MT5Service** | `src/pymt5/mt5_service.py`          | টাইপ-নির্দিষ্ট Facade: পরিষ্কার মেথড সিগনেচার, যা raw protobuf-এর বদলে সরাসরি ব্যবহারযোগ্য Python ডেটা ফেরত দেয়। অধিকাংশ কোডে এই স্তরটিই ব্যবহার করা হয়।                                  | [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)        |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | নিম্ন-স্তরের gRPC: proto request/reply, সংযোগ ও সেশন, স্বয়ংক্রিয় পুনঃসংযোগ এবং স্ট্রিমিং। বাকি সবকিছু এই স্তরের ওপর ভিত্তি করে তৈরি।                                             | [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 রিপোজিটরির কাঠামো

- **`PyMT5/`** — রিপোজিটরির মূল ফোল্ডার (উদাহরণ ও ডেমো প্রকল্প; SDK নিজেই import-যোগ্য `pymt5` প্যাকেজ)
  - **`src/pymt5/`** — যে প্যাকেজটি আপনি `import` করেন
    - `mt5_service.py` — **Layer 2**-এর সোর্স → [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **Layer 3**-এর সোর্স → [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — নিম্ন-স্তরের gRPC স্তর
    - `mt5_account.py` — **Layer 1**-এর সোর্স → [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`, সংযোগ ও পুনঃচেষ্টা সহায়ক
    - `*_pb2.py` / `*_pb2_grpc.py` — তৈরি করা gRPC / protobuf স্টাব (raw contract)
  - **`examples/`** — সরাসরি চালানো যায় এমন ডেমো (নম্বরযুক্ত মেনু), `main.py` থেকে চালু করা হয়
    - `main.py` — ইন্টারঅ্যাকটিভ মেনু / CLI রানার → [Getting Started](GETTING_STARTED.md)
    - **`0_common/`** — শেয়ার করা সহায়ক (`demo_helpers.py`, `progress_bar.py`) এবং `settings.json` (আপনার MT5 লগইন তথ্য) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies overview](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — এই ডকুমেন্টেশন সাইট (নিচে এর ম্যাপ দেখুন)
  - **`tests/`** — ইউনিট টেস্ট
  - `mkdocs.yml` — ডকুমেন্টেশন সাইটের কনফিগারেশন · `.github/workflows/` — CI

---

## 📚 ডকুমেন্টেশনের কাঠামো

- **`docs/`**
  - [Home](../index.md) — মূল প্রবেশ পৃষ্ঠা
  - **`All_Guides/`** — বিভিন্ন গাইড (Getting Started, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes ইত্যাদি); বাম পাশের নেভিগেশন মেনু অথবা [ডকুমেন্টেশন সাইটে](https://metarpc.github.io/PyMT5/) এগুলো ব্রাউজ করুন।
  - **`MT5Account/`** — নিম্ন-স্তরের gRPC ডকুমেন্টেশন → [overview](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(ভেতরে প্রতিটি মেথডের আলাদা পেজ রয়েছে)*
  - **`MT5Service/`** — টাইপ-নির্দিষ্ট Facade-এর ডকুমেন্টেশন → [overview](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(ভেতরে প্রতিটি মেথডের আলাদা পেজ রয়েছে)*
  - **`MT5Sugar/`** — সুবিধাজনক API-এর ডকুমেন্টেশন → [overview](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(ভেতরে প্রতিটি মেথডের আলাদা পেজ রয়েছে)*
  - **`Strategies/`** — পাঁচটি অর্কেস্ট্রেটর → [overview](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(ভেতরে প্রতিটি স্ট্র্যাটেজির আলাদা পেজ রয়েছে)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — বিভিন্ন অ্যাসেট ও থিম

> `MT5Account/`, `MT5Service/`, `MT5Sugar/` এবং `Strategies/` ফোল্ডারগুলোতে প্রতিটি মেথড / স্ট্র্যাটেজির জন্য আলাদা পেজ রয়েছে। এই ম্যাপটি পরিকল্পিতভাবেই শুধু তাদের **overview** পেজের লিংক দেয় — প্রতিটি overview তার নিজস্ব বিস্তারিত পেজগুলোর সূচি হিসেবে কাজ করে।

---

## 🎯 কোন স্তরটি ব্যবহার করবেন?

- **অধিকাংশ ট্রেডিং অ্যাপ → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)**। ঝুঁকির ভিত্তিতে পজিশন সাইজ নির্ধারণ এবং স্বয়ংক্রিয় স্বাভাবিকীকরণ আপনাকে ভুল দর বা অবৈধ ভলিউমের কারণে অর্ডার প্রত্যাখ্যাত হওয়া থেকে সুরক্ষা দিতে সাহায্য করে।
- **নিজস্ব এক্সিকিউশন লজিক → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)**। আপনি নিজে পজিশন সাইজ এবং স্বাভাবিকীকরণ পরিচালনা করলে টাইপ-নির্দিষ্ট কল ব্যবহার করুন।
- **প্রোটোকল-স্তরের নিয়ন্ত্রণ → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)**। raw protobuf কাঠামো এবং স্ট্রিম নিয়ে সরাসরি কাজ করার জন্য।
