# 🗺️ PyMT5 プロジェクトマップ

> プロジェクト全体を、リンク付きの注釈ツリーとして 1 枚に。**リンクはセクションの *概要* ページを指し、個々のメソッドページは指しません** — 各メソッドを掘り下げるには概要を開いてください。

---

## 🧱 3 つの層

PyMT5 は、疎結合された 3 つの層で構築されています。あなたのコードはどの層からでも入れます。

| 層 | ソース | 役割 | 概要 |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service の上の利便性: リスクベースのサイズ調整、価格/数量の正規化、ポイントオフセットのヘルパー、一括クローズ/キャンセル。 | [MT5Sugar 概要](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | 型付きファサード: すぐに使える Python データ（生の proto ではない）を返すきれいなシグネチャ。ほとんどのコードが使う層。 | [MT5Service 概要](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | 低レベルの gRPC: proto のリクエスト/レスポンス、接続/セッション、自動再接続、ストリーミング。他のすべてがこの上に構築されます。 | [MT5Account 概要](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
あなたのコード  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC ゲートウェイ → MT5 ターミナル
```

---

## 🌳 リポジトリツリー

- **`PyMT5/`** — リポジトリのルート（examples/demo プロジェクト。SDK 自体は import 可能な `pymt5` パッケージ）
  - **`src/pymt5/`** — あなたが `import` するパッケージ
    - `mt5_service.py` — **レイヤー 2** のソース → [MT5Service 概要](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **レイヤー 3** のソース → [MT5Sugar 概要](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — 低レベルの gRPC 層
    - `mt5_account.py` — **レイヤー 1** のソース → [MT5Account 概要](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`、接続とリトライのヘルパー
    - `*_pb2.py` / `*_pb2_grpc.py` — 生成された gRPC / protobuf スタブ（生のコントラクト）
  - **`examples/`** — 実行可能なデモ（番号付きメニュー）。`main.py` から起動
    - `main.py` — 対話型メニュー / CLI ランナー → [はじめに](GETTING_STARTED.md)
    - **`0_common/`** — 共有ヘルパー（`demo_helpers.py`、`progress_bar.py`）+ `settings.json`（あなたの MT5 認証情報）· protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account 概要](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service 概要](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar 概要](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies 概要](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — このドキュメントサイト（下記のマップを参照）
  - **`tests/`** — ユニットテスト
  - `mkdocs.yml` — docs サイトの設定 · `.github/workflows/` — CI

---

## 📚 ドキュメントツリー

- **`docs/`**
  - [ホーム](../index.md) — ランディングページ
  - **`All_Guides/`** — ガイド群（はじめに、最初のプロジェクト、用語集、Sync vs Async、gRPC Streaming、ENUM、リターンコード、…）。左ナビまたは [docs サイト](https://metarpc.github.io/PyMT5/) で閲覧できます
  - **`MT5Account/`** — 低レベル gRPC のドキュメント → [概要](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(内部にメソッド別ページあり)*
  - **`MT5Service/`** — 型付きファサードのドキュメント → [概要](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(内部にメソッド別ページあり)*
  - **`MT5Sugar/`** — 利便性 API のドキュメント → [概要](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(内部にメソッド別ページあり)*
  - **`Strategies/`** — 5 つのオーケストレーター → [概要](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(内部にストラテジー別ページあり)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — アセットとテーマ

> `MT5Account/`、`MT5Service/`、`MT5Sugar/`、`Strategies/` フォルダには、メソッド別 / ストラテジー別のページが入っています。設計上、このマップはそれらの **概要** だけにリンクします — 各概要が、それ自身の詳細ページへのインデックスです。

---

## 🎯 どの層を使うべきか？

- **ほとんどの取引アプリ → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)。** リスクサイズ調整と自動正規化が、off-quote や無効な数量による拒否からあなたを守ります。
- **カスタム執行 → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)。** 自分でサイズ調整/正規化を管理するときの型付き呼び出し。
- **プロトコルレベルの制御 → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)。** 生の proto 構造とストリーム。
