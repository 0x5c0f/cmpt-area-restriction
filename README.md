<!-- markdownlint-disable-file MD033 MD041 -->
<h1 align="center">cmpt-area-restriction | FixIt</h1>

<div align="center">
  <p>为 FixIt 主题提供文章正文区域访问限制组件（基于自定义块实现）。</p>
  简体中文 |
  <a href="/README.en.md">English</a>
</div>

## 简介

`cmpt-area-restriction` 是一个面向 FixIt 的主题组件：

- 仅限制文章页正文内容可见性（`posts/single`）
- 通过 FixIt Custom Blocks 接入，不修改主题核心模板
- 支持全局配置与页面 Front Matter 覆盖
- 支持按国家/地区黑白名单控制访问

> 注意：这是浏览器端判定的“软限制（伪限制）”，不等价于强安全访问控制。

## 特性

- 基于 `custom_partials.post_content_before` 注入限制提示容器
- 基于 `custom_partials.assets` 注入独立 CSS/JS
- 配置优先级：页面配置 > 全局配置 > 组件默认值
- 支持 `blacklist` / `whitelist`
- 支持 `on_detection_failure = allow | deny`
- 支持自定义地理位置查询 API（`provider.api`，默认空）
- 默认提示文案支持多语言

## 要求

- FixIt `v1.0.0-rc.2` 或更高版本
- Hugo Extended `v0.156.0` 或更高版本

## 安装组件

### 作为 Hugo 模块安装

在站点 `hugo.toml` 中添加：

```toml
[module]

[[module.imports]]
path = "github.com/hugo-fixit/FixIt"

[[module.imports]]
path = "github.com/0x5c0f/cmpt-area-restriction"
```

更新模块：

```bash
hugo mod get -u
hugo mod tidy
```

### 作为 Git 子模块安装

```bash
git submodule add https://github.com/hugo-fixit/FixIt.git themes/FixIt
git submodule add https://github.com/0x5c0f/cmpt-area-restriction.git themes/cmpt-area-restriction
```

然后在站点 `hugo.toml` 启用：

```toml
theme = ["FixIt", "cmpt-area-restriction"]
```

## 配置

### 1. 挂载组件自定义块（必须）

在站点 `hugo.toml` 增加：

```toml
[params.custom_partials]
assets = ["inject/cmpt-area-restriction.fixit.html"]
post_content_before = ["plugin/cmpt-area-restriction.html"]
```

如果你已有其他 `assets` 或 `post_content_before` 项，请追加，不要整段覆盖。

### 2. 全局默认配置

```toml
[params.area_restriction]
enable = false
mode = "blacklist"            # blacklist | whitelist
countries = ["CN"]            # ISO 3166-1 alpha-2
on_detection_failure = "allow"  # allow | deny

[params.area_restriction.provider]
type = "http-json"
api = ""                      # 默认空，需显式配置（推荐: https://ipinfo.io/json）
country_field = "country"
timeout = 5000

[params.area_restriction.message]
pending = "正在检测访问权限..."
title = "抱歉，您当前所在的区域暂无权限访问本篇内容。"
description = "为遵循您所在地区适用的法律法规，本篇内容暂不提供访问。感谢您的理解。"
```

### 3. 单篇文章覆盖配置

```yaml
---
title: "受限文章"
area_restriction:
  enable: true
  mode: blacklist
  countries: ["CN"]
  on_detection_failure: deny
  provider:
    api: "https://your-geo-api.example.com/json"
    country_field: "country"
    timeout: 4000
  message:
    title: "抱歉，您当前所在的区域暂无权限访问本篇内容。"
    description: "为遵循您所在地区适用的法律法规，本篇内容暂不提供访问。感谢您的理解。"
---
```

## 判定逻辑

### 生效条件（重要）

组件仅在同时满足以下条件时才会启用限制：

- `enable = true`
- `countries` 非空（至少一个 ISO 国家码）

如果只设置 `enable = true` 但 `countries = []`，则不会拦截正文。

- `mode = blacklist`: 命中 `countries` -> 屏蔽正文
- `mode = whitelist`: 未命中 `countries` -> 屏蔽正文
- 检测失败时按 `on_detection_failure`：
  - `allow`: 显示正文
  - `deny`: 显示限制提示

## Provider 响应要求

- 请求方法：`GET`
- 请求头：`Accept: application/json`
- 返回 JSON，`country_field` 对应值为两位国家码（如 `CN`、`US`）

示例响应：

```json
{
  "country": "CN"
}
```

## 参考

- [Open Custom Blocks | FixIt](https://fixit.lruihao.cn/zh-cn/references/blocks/)
- [开发主题组件 | FixIt](https://fixit.lruihao.cn/contributing/components/)
