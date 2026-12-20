# PyMT5 をはじめる

> **クイックセットアップと概要** - PyMT5（MetaTrader 5 向けの Python）で、数分のうちに取引の自動化を始めましょう。

---

## 🎯 PyMT5 とは？

**PyMT5** は、高性能な **gRPC** を介して **MetaTrader 5** ターミナルとやり取りするための、産業レベルで型安全な Python クライアントライブラリです。複雑な C++ DLL のラッパーを不要にし、直接的で信頼性の高いプログラムによる取引を実現します。

自由に組み合わせられる **3 層**で構成されています。

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — 生の gRPC、protobuf の入出力、完全な制御。
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — 型付きオブジェクト、シンプルな引数。
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 1 行のヘルパー。

これらがどのように組み合わさるかは [プロジェクトマップ](PROJECT_MAP.md) を参照してください。

### 🌟 主な利点

-  **高スループット**: サブミリ秒の価格ティックと取引執行のためのネイティブ gRPC ストリーミング。
-  **3 層アーキテクチャ**: 低レベルの gRPC（`MT5Account`）、型付きのラッパーメソッド（`MT5Service`）、高レベルの利便性（`MT5Sugar`）。
-  **回復力のある接続**: 自動再接続、指数バックオフ、透過的なチャネル修復。
-  **完全なカバレッジ**: MT5 ターミナルの完全な API — 口座、マーケットデータ、取引、リアルタイムストリーミング — を 3 層にわたって提供。

---

## 📦 インストールとダウンロード

PyMT5 を使う方法は 2 つあります — **すぐに使えるプロジェクト**を取るか、**protobuf スタブだけ**を取って独自のクライアントを構築するかです。

### 1 · 私たちのプロジェクトを取る（推奨）

私たちが構築したものがすべて揃っています。3 つの層（`MT5Sugar` / `MT5Service` / `MT5Account`）、型付きラッパー、生成されたスタブ — すべてが互いに結線されています。3 層構成の SDK は**リポジトリに同梱**されているので、クローンして `package/` から低レベルクライアントをインストールしてください。

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 をインストール（MT5Account + protobuf スタブ）
python examples/read_account.py     # 読み取り専用の初回実行
```

これにより、インストールされた `MetaRpcMT5` パッケージの `MT5Account`（低レベル）に**加えて**、`MT5Service` と `MT5Sugar`（`src/pymt5/` 内の中/高レベル層）、そして実行可能な `examples/` が手に入ります。

> 🎓 **はじめての方へ。まずは完全なリポジトリ（上記の `git clone`）から始めてください。** これが最良の入り口です。**3 つの層**が横並びで揃い（`MT5Account` → `MT5Service` → `MT5Sugar`）、**各層の上に書かれた**すぐに使えるサンプルを実行して読むことができます。まずはこの方法で SDK を学び — 慣れてから初めて、生のプロトから独自に構築すること（下記のオプション 2）を検討してください。

> どちらの import の書き方も動作します: `from MetaRpcMT5 import MT5Account` と `from pymt5 import MT5Account, MT5Service, MT5Sugar`。

### 2 · プロトだけを取って自分で構築する（生の gRPC）

**上級者向け — SDK を理解した後に。** 私たちの層をスキップして、生成されたスタブから直接ゲートウェイと通信します。スタブは **`package/MetaRpcMT5/`** フォルダ（`mt5_term_api_*_pb2.py`、`*_pb2_grpc.py`、およびヘルパー）に同梱されています。

**`package/` フォルダだけをダウンロード**します（リポジトリ全体ではなく） — 例えば:

```bash
# A) 最も手早い — サブフォルダだけを取得（git 履歴なし）
npx degit MetaRPC/PyMT5/package package

# B) 純粋な git — package/ だけを sparse-checkout
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

次に、その隣に gRPC + protobuf ランタイムをインストールします。

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

生の **`.proto`** ソース（別の言語やバージョン向けにスタブを再生成するため）は **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos* にあります。

> ⚠️ **スタブは単独では成立しません — 個々のファイルではなく、`package/MetaRpcMT5/` フォルダ全体を取ってください。** 各 `*_pb2.py` は、その兄弟ファイルと `helpers/` サブフォルダを相互に import しています。この経路では **3 層 SDK なしの生の gRPC** が手に入ります — [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) を参照してください。

---

## 🔑 API キーと認証

MetaRPC の本番エンドポイント（`mt5.mrpc.pro:443`）への接続には API キーが必要です。

1. **サインアップ**: [https://mrpc.pro/signup](https://mrpc.pro/signup) で無料のアカウントを作成します。
2. **API キーを生成**: [https://mrpc.pro/my](https://mrpc.pro/my) の MetaRPC Portal ダッシュボードで **API Keys** に移動し、個人用の API トークンを生成してコピーします。
3. **接続を設定**: API キー / トークンをサーバーアドレス（`mt5.mrpc.pro:443`）とともに接続設定に渡します — あるいはコードに直接書き込む代わりに `MRPC_API_KEY` 環境変数を設定します。

> 💡 **`TRIAL` / キーなし。** まだアカウントがありませんか？ リテラル値 `TRIAL` をキーとして渡すと、最初の様子見として接続できます。自分のキー — サインアップで無料 — は通常の利用のためのものです。

MT5 の **demo** 口座（login / パスワード / サーバー、例: `MetaQuotes-Demo`）も必要です — 作成方法は [MT5 初心者向けガイド](MT5_For_Beginners.md) を参照してください（$1 でワンクリック、または MT5 ターミナル経由で無料）。

### 🆔 session ID は自動

`GetId` を呼び出したり `id` ヘッダーを指定したりすることは決してありません。`Connect` / `ConnectEx` の際にサーバーがターミナルの session GUID（`terminalInstanceGuid`）を生成し、SDK がそれを — あなたの `APIKey` とともに — その後のすべてのリクエストとストリームに自動的に付与します。

---

## 🔌 接続して口座を読み取る

接続して読み取るには低レベルクライアントだけで十分です。

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"残高: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 最初の取引（demo）

口座を **Sugar** でラップすると、demo 口座で 1 行の取引ができます。

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # ごく小さな demo ポジション
print("オープン #", ticket)
await sugar.close_position(ticket)
```

取引ヘルパーはブローカーの拒否時に例外を送出します — `try/except` でラップしてください。[リターンコードとエラーモデル](RETURN_CODES_REFERENCE.md) を参照してください。

---

## 🪜 1 つ下の層へ降りる

Sugar は Service をラップし、Service は Account をラップします — 上位の層が公開していないものが必要になったら、いつでも下位の層に手を伸ばしてください。

```python
service = sugar.service          # MT5Service — 型付きオブジェクト
account = service.get_account()  # MT5Account — 生の protobuf

quote = await service.get_symbol_tick("EURUSD")   # 型付き tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # 生の protobuf *Data
```

---

## 🗺️ ドキュメントのロードマップ

PyMT5 を最大限に活用するために、次の推奨読書順に従ってください。

1.  **[最初のプロジェクト](Your_First_Project.md)** - 10 分で動くプロジェクトを構築して実行します。
2.  **[プロジェクトマップ](PROJECT_MAP.md)** - 3 つのアーキテクチャ層とやり取りの流れを理解します。
3.  **[用語集](GLOSSARY.md)** - MetaTrader 5 とアルゴリズム取引の必須用語。
4.  **[MT5 初心者向けガイド](MT5_For_Beginners.md)** - ターミナルのセットアップと demo 口座の手順を段階的に。
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - ティック、取引、DOM、ポジション更新を購読します。
6.  **[リターンコード](RETURN_CODES_REFERENCE.md)** - ブローカーとゲートウェイのリターンコードの完全なリファレンス。
7.  **[SDK エコシステム](SDK_Ecosystem.md)** - PyMT5 が **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）と組み合わさって、口座間で取引をミラーリングする仕組み。
