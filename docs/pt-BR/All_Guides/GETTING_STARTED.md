# Primeiros passos com o PyMT5

> **Configuração rápida e visão geral** - Comece a automatizar seu trading com o PyMT5 (Python para MetaTrader 5) em minutos.

---

## 🎯 O que é o PyMT5?

O **PyMT5** é uma biblioteca cliente Python de nível industrial e type-safe para interagir com terminais **MetaTrader 5** via **gRPC** de alto desempenho. Ele elimina os complexos wrappers de DLL em C++ e oferece trading programático direto e confiável.

Ele é organizado em **três camadas** que você pode combinar livremente:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC puro, protobuf na entrada/saída, controle total.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — objetos tipados, argumentos simples.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — métodos auxiliares de uma linha.

Veja o [Project Map](PROJECT_MAP.md) para entender como elas se encaixam.

### 🌟 Principais vantagens

-  **Alta vazão**: streaming gRPC nativo para ticks de preço e execução de trades em escala submilissegundo.
-  **Arquitetura de três camadas**: gRPC de baixo nível (`MT5Account`), métodos wrapper tipados (`MT5Service`) e conveniência de alto nível (`MT5Sugar`).
-  **Conexão resiliente**: reconexão automática, backoff exponencial e recuperação transparente do canal.
-  **Cobertura completa**: a API completa do terminal MT5 — conta, dados de mercado, trading e streaming em tempo real — distribuída em três camadas.

---

## 📦 Instalação e downloads

Há duas formas de usar o PyMT5 — pegar **nosso projeto pronto** ou pegar **apenas os stubs protobuf** e construir seu próprio cliente.

### 1 · Pegue nosso projeto (recomendado)

A coisa completa que construímos: as três camadas (`MT5Sugar` / `MT5Service` / `MT5Account`), os wrappers tipados e os stubs gerados — tudo interligado. O SDK de três camadas vem **junto com o repositório**, então clone-o e instale o cliente de baixo nível a partir de `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # instala o MetaRpcMT5 (MT5Account + stubs protobuf)
python examples/read_account.py     # primeira execução somente leitura
```

Isso lhe dá o `MT5Account` (baixo nível) a partir do pacote `MetaRpcMT5` instalado, **além** de `MT5Service` e `MT5Sugar` (as camadas intermediária/alta em `src/pymt5/`) e os `examples/` executáveis.

> 🎓 **Novo por aqui? Comece com o repositório completo (o `git clone` acima).** É o melhor caminho de entrada: você obtém todas as **três camadas** lado a lado (`MT5Account` → `MT5Service` → `MT5Sugar`) e **exemplos prontos escritos sobre cada uma delas** que você pode executar e ler. Aprenda o SDK assim primeiro — só depois de estar confortável você deveria considerar construir o seu próprio a partir dos protos crus (opção 2 abaixo).

> Ambas as grafias de import funcionam: `from MetaRpcMT5 import MT5Account` e `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Pegue apenas os protos e construa você mesmo (gRPC puro)

**Para uso avançado — depois que você conhecer o SDK.** Pule nossas camadas e converse com o gateway diretamente a partir dos stubs gerados. Os stubs vêm na pasta **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` e os helpers).

**Baixe apenas a pasta `package/`** (não o repositório inteiro) — por exemplo:

```bash
# A) mais rápido — pegue só a subpasta (sem histórico git)
npx degit MetaRPC/PyMT5/package package

# B) git puro — sparse-checkout apenas de package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Depois instale o runtime gRPC + protobuf ao lado:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

As fontes **`.proto`** cruas (para regenerar stubs para outra linguagem ou versão) estão no **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Os stubs não são autônomos — pegue a pasta `package/MetaRpcMT5/` inteira, não arquivos individuais.** Cada `*_pb2.py` faz import cruzado dos seus irmãos e da subpasta `helpers/`. Este caminho lhe dá **gRPC puro sem o SDK de 3 camadas** — veja o [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API Key e autenticação

Conectar-se aos endpoints de produção do MetaRPC (`mt5.mrpc.pro:443`) requer uma API key:

1. **Cadastre-se**: crie uma conta gratuitamente em [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Gere a API Key**: no painel do seu MetaRPC Portal em [https://mrpc.pro/my](https://mrpc.pro/my), vá em **API Keys** para gerar e copiar seu token de API pessoal.
3. **Configure a conexão**: passe sua API key / token junto com o endereço do servidor (`mt5.mrpc.pro:443`) nas suas configurações de conexão — ou defina a variável de ambiente `MRPC_API_KEY` em vez de deixá-la fixa no código.

> 💡 **`TRIAL` / sem chave.** Ainda não tem conta? Passe o valor literal `TRIAL` como chave para conectar e dar uma primeira olhada. Sua própria chave — gratuita no cadastro — é para uso normal.

Você também precisará de uma conta **demo** do MT5 (login / senha / servidor, por exemplo `MetaQuotes-Demo`) — veja [MT5 for Beginners](MT5_For_Beginners.md) para criar uma (um clique por $1, ou gratuitamente pelo terminal MT5).

### 🆔 O Session ID é automático

Você nunca chama `GetId` nem fornece um cabeçalho `id`. Em `Connect` / `ConnectEx` o servidor gera um GUID de sessão do terminal (`terminalInstanceGuid`) e o SDK o anexa — junto com sua `APIKey` — a cada solicitação e stream posterior automaticamente.

---

## 🔌 Conecte e leia a conta

O cliente de baixo nível é tudo o que você precisa para conectar e ler:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Patrimônio líquido: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Um primeiro trade (demo)

Envolva a conta no **Sugar** para trading de uma linha na sua conta demo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # posição demo minúscula
print("aberta #", ticket)
await sugar.close_position(ticket)
```

Os métodos auxiliares de trading lançam uma exceção quando o broker rejeita — envolva-os em `try/except`. Veja [Return Codes & the error model](RETURN_CODES_REFERENCE.md).

---

## 🪜 Descendo uma camada

O Sugar envolve o Service, e o Service envolve o Account — recorra a uma camada mais baixa sempre que precisar de algo que a mais alta não expõe:

```python
service = sugar.service          # MT5Service — objetos tipados
account = service.get_account()  # MT5Account — protobuf cru

quote = await service.get_symbol_tick("EURUSD")   # tick tipado → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # *Data protobuf cru
```

---

## 🗺️ Roteiro da documentação

Para aproveitar ao máximo o PyMT5, siga esta ordem de leitura sugerida:

1.  **[Your First Project](Your_First_Project.md)** - Construa e execute um projeto funcional em 10 minutos.
2.  **[Project Map](PROJECT_MAP.md)** - Entenda as 3 camadas arquiteturais e o fluxo de interação.
3.  **[Glossary](GLOSSARY.md)** - Terminologia essencial de MetaTrader 5 e trading algorítmico.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Guia passo a passo de configuração do terminal e conta demo.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Assine ticks, trades, DOM e atualizações de posições.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Referência completa dos códigos de retorno do broker e do gateway.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - Como o PyMT5 se combina com o **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) para espelhar trades entre contas.
