---
name: crypto-trading
description: >-
  数字货币现货与 U 本位永续合约的领域知识：买卖/开平仓、多空、市价限价、保证金杠杆强平、
  止盈止损、资金费率、逐仓全仓、单向双向持仓及下单面板校验规则。实现或评审 TradeDialog、
  tradeApi、合约/现货下单、数量比例、可开可平、TP/SL 时必读；用户提及加密货币交易、合约、
  现货、杠杆、强平、资金费时启用。
metadata:
  version: "2026.06.02"
---

# 加密货币交易（现货 + 合约）

领域知识在 **[reference/](reference/README.md)** 子模块（自包含，不依赖仓库内其他 md 文档）。

## 何时使用

- 开发/修改 `tradeApi`、`TradeDialog`、合约/现货下单、TP/SL、数量单位与比例滑条
- 评审可开/可平、强平价、保证金与杠杆联动
- 写交易多语言、对接订单 API 前的领域对齐

## 参考模块索引

| 模块 | 内容 |
|------|------|
| [spot](reference/spot.md) | 现货买卖、交易对、订单类型、手续费 |
| [futures-intro](reference/futures-intro.md) | 合约本质、与现货对比、U 本位永续 |
| [futures-position](reference/futures-position.md) | 开平仓、保证金、杠杆、逐仓/全仓 |
| [futures-risk](reference/futures-risk.md) | 强平、TP/SL、标记价、资金费率 |
| [futures-orders](reference/futures-orders.md) | GTC/IOC/FOK/Post-only、单向/双向 |
| [futures-quantity](reference/futures-quantity.md) | 可开/可平、盈亏、强平价、档位 |
| [formulas](reference/formulas.md) | 公式、关系图、交易链路 |
| [examples](reference/examples.md) | 数值示例 |
| [order-panel](reference/order-panel.md) | **下单面板校验（实现必读）** |
| [pitfalls](reference/pitfalls.md) | 常见误区 |

## 实现速记（易错）

| 项 | 规则 |
|----|------|
| 术语 | 现货：买入/卖出；合约：开多/开空/平多/平空 |
| 比例滑条 | 开仓按**最大可开**；平仓按**可平**（≠ 余额 %、≠ 持仓 total） |
| 强平 | 依据**标记价**；止损 ≠ 强平 |
| TP/SL | 多：TP↑ SL↓；空：TP↓ SL↑ |
| 计算 | 统一 **`$b`**，公式见 [formulas](reference/formulas.md) |

编码约定：[valulu](../valulu/SKILL.md)（Vue、四语 i18n）。
