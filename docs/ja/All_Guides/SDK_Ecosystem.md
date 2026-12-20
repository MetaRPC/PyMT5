# MetaRPC SDK ファミリー

> PyMT5 がどこに位置するか — そして、口座をまたいでストラテジーをミラーリングするために **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）とどう組み合わさるか。

MetaRPC は 2 つの SDK ファミリーを提供しています。両者は **同じオーナー API キー**、`*.mrpc.pro` への **同じ gRPC-over-TLS トランスポート**、同じ [mrpc.pro](https://mrpc.pro/explorer/mt5-client) ポータル、同じ demo オンボーディングを共有しますが — 役割が異なります。

| ファミリー | 役割 | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | **1 つ**の取引口座を操作する — 接続、読み取り、取引、ストリーム | `mt5.mrpc.pro:443` (MT5) | **PyMT5**、GoMT5、CSharpMT5、CppMT5、NodeMT5、RubyMT5、RustMT5（+ MT4 のバリアント） |
| **Copier SDK** | 口座**間**で取引をミラーリングする（マスター → フォロワー） | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier)、RubyCopier、NodeCopier、GoCopier、CSharpCopier、… |

**PyMT5 は Terminal SDK です。** ある口座で起きることを他の口座に*複製*したいときは、**Copier** SDK に手を伸ばしてください — Python では **[PyCopier](https://github.com/MetaRPC/PyCopier)**（`pycopier`）です。

---

## PyMT5 と PyCopier の関係

|  | **PyMT5**（この SDK） | **PyCopier** |
| --- | --- | --- |
| スコープ | 1 つの口座 | マスター → フォロワーの**ペア** |
| 行うこと | `quick_connect`、気配値、`buy_market_with_sltp`、ストリーム | コピアーの `start` · `list` · `pause` · `remove` |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| 考える対象 | ティック、ポジション、注文 | リスクサイズ調整、pause/resume、コピーログ |
| スタイル | **async**（`await`） | **async**（`await`） |

**一文で言えば:** PyMT5 は口座上で取引が*生み出され観測される*場所であり、PyCopier はそれらがフォロワーに*配信される*方法です。

どちらも `asyncio` ネイティブなので、同じイベントループに収まります — マスターを PyMT5 で駆動し、同じ `async def main()` から PyCopier でコピアーを開くことができます。

---

## コピアーが口座を接続する仕組み

コピアーは**2 つ**の口座を登録します — `master` と `slave` で、それぞれ `pycopier.Account` で記述されます。

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| フィールド | 意味 |
| ----- | ------- |
| `type` | 口座のルート — `"MT5"`、`"MT4"`、`"CT"`（cTrader）、`"TL"`（TradeLocker）、および `*_MTAPI` / `*_MRPC` のバリアント。デプロイでそのルートが有効化されている必要があります。 |
| `user` | login（int） |
| `password` | 口座のパスワード |
| `server` | ブローカーのサーバー / クラスター |
| `id` | 接続済みターミナル/セッションの id — **`CT` / `TL` の場合のみ必須**。MT5 では空のままにすれば、コピアーが認証情報で接続します。渡す場合は、その正確なフォーマットを保ってください。 |

> PyCopier には（一部の姉妹 SDK とは異なり）**GUID ブリッジのヘルパーはありません**。MT4/MT5 では、コピアーが `user` / `password` / `server` からマスターとスレーブ自身を接続します — PyMT5 のセッションハンドルを渡すことは**ありません**。

---

## PyCopier をインストールする

PyCopier は**ソースからのインストール**（別途ランタイムのダウンロードは不要）で、Python **3.10+** が必要です。

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

その後:

```python
from pycopier import CopierService, StartRequest, Account
```

### オーナーキー（`user_key`）

コピアーは、`user_key` として渡す**オーナー API キー**（`apikey` gRPC メタデータヘッダーとして送信）で認証します。

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` は任意で、デフォルトは `user_key` です。
- コピアーは **`TRIAL` を受け付けません** — 本物のオーナーキー（印字可能な ASCII、空白なし）が必要です。TRIAL/空のキーでの `CopierService.start` は、`ok=False` のレスポンスではなく `ValueError` を送出します。

---

## エンドツーエンド: マスターでストラテジーを実行し、フォロワーに複製する

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # オーナーキー — コピアーは TRIAL を受け付けない

async def main():
    # 1 · MASTER 口座を PyMT5 で操作する（Terminal SDK、mt5.mrpc.pro）
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... いつものようにマスターで取引を生成/観測する、例:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · コピアーを開始する: MASTER -> FOLLOWER（PyCopier、copy.mrpc.pro 上）
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # または "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # 10 進数の文字列 — lots または倍率
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"コピアーの起動に失敗: {rep.error}")
    print(f"コピアー #{rep.copier_id} 稼働中")

    # 3 · 管理する
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume（別途の resume() はない — pause(id, False)）
    # await svc.remove(rep.copier_id)       # 解体する
    await svc.close()

asyncio.run(main())
```

### 流れるようなビルダー（`CopierSugar`）で同じこと

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # または .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## コピアーの中核的な操作

すべてのメソッドは **async** で、シンプルなレスポンスオブジェクトを返します。

| 呼び出し | 返り値 | 備考 |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | マスター → スレーブのコピーを開始する。タイムアウト約 180 秒 |
| `await svc.list()` | `ListReply(ok, copiers, error)` | 各 `CopierSummary` は `id`、master/slave の `type`/`user`/`server`、`risk_type`、`risk_value`、`paused`、`pause_reason` を持つ |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` で一時停止、`paused=False` で再開 |
| `await svc.remove(copier_id)` | `SimpleReply` | コピアーを削除する |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` ストリーム | ライブのコピーイベント |
| `await svc.close()` | — | クライアントチャネルを閉じる |

### リスクサイズ調整（`risk_type`）

| `risk_type` | `risk_value` の意味 |
| ----------- | ------------------ |
| `LotMultiplier`（デフォルト） | マスターの lot をこの係数で掛ける |
| `FixedLot` | フォロワーで常にこの枚数の lots を開く |
| `FixedBalanceMultiplier` | 残高比でスケールする（分母として `fixed_master_balance` を設定） |

（さらに 2 つのサイズ調整ポリシーがありますが、ここでは説明しません。）

---

## 落とし穴

- **`start` / `list` / `pause` / `remove` は gRPC エラーを `ok=False` のレスポンスに変換します**。*設定*エラー（不正/空/TRIAL キー）は代わりに例外を送出します — 両方を処理してください。
- **クライアントを破棄しても、サーバー側のコピアーは停止しません。** 実際に解体するには `remove()` を呼び出してください。`close()` はローカルチャネルを閉じるだけです。
- **課金が再開をブロックすることがあります** — `pause(id, False)` が `ok=False` と `pause_reason` を伴って返ってくることがあります。
- このラッパーは、サービスが持つすべての REST ルートではなく、**中核**のルート（`start` / `list` / `pause` / `remove` + trade-log ストリーム）を公開します。

---

### 関連項目

- **[GitHub の PyCopier](https://github.com/MetaRPC/PyCopier)** — ソース、サンプル（`examples/list.py`、`examples/sizing_preview.py`）、リファレンス。
- [はじめに](./GETTING_STARTED.md) · [最初のプロジェクト](./Your_First_Project.md) — PyMT5（Terminal SDK）側。
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — あなたのオーナーキーと生のプロト。
