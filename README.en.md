<!-- markdownlint-disable-file MD033 MD041 -->
<h1 align="center">cmpt-area-restriction | FixIt</h1>

<div align="center">
  <p>Region-based article body restriction component for FixIt (built with custom blocks).</p>
  <a href="/README.md">简体中文</a> |
  English
</div>

## Introduction

`cmpt-area-restriction` is a FixIt theme component that:

- Restricts article body visibility on `posts/single`
- Integrates through FixIt Custom Blocks (no core template patching)
- Supports global defaults with per-page front matter overrides
- Supports country/region blacklist and whitelist strategies

> Note: this is a browser-side soft restriction, not strong security access control.

## Features

- Injects restriction panel via `customPartials.postContentBefore`
- Injects isolated CSS/JS via `customPartials.assets`
- Config precedence: page config > global config > component defaults
- Supports `blacklist` / `whitelist`
- Supports `onDetectionFailure = allow | deny`
- Supports custom geolocation API (`provider.api`, empty by default)
- Multi-language default messages

## Requirements

- FixIt `v0.4.0` or later
- Hugo Extended `v0.156.0` or later

## Install Component

### Install as Hugo Module

Add to your site `hugo.toml`:

```toml
[module]

[[module.imports]]
path = "github.com/hugo-fixit/FixIt"

[[module.imports]]
path = "github.com/0x5c0f/cmpt-area-restriction"
```

Update modules:

```bash
hugo mod get -u
hugo mod tidy
```

### Install as Git Submodule

```bash
git submodule add https://github.com/hugo-fixit/FixIt.git themes/FixIt
git submodule add https://github.com/0x5c0f/cmpt-area-restriction.git themes/cmpt-area-restriction
```

Then enable in site `hugo.toml`:

```toml
theme = ["FixIt", "cmpt-area-restriction"]
```

## Configuration

### 1) Mount custom blocks (required)

Add to site `hugo.toml`:

```toml
[params.customPartials]
assets = ["inject/cmpt-area-restriction.fixit.html"]
postContentBefore = ["plugin/cmpt-area-restriction.html"]
```

If you already have other values, append these items instead of replacing the arrays.

### 2) Global defaults

```toml
[params.page.areaRestriction]
enable = false
mode = "blacklist"            # blacklist | whitelist
countries = ["CN"]            # ISO 3166-1 alpha-2
onDetectionFailure = "allow"  # allow | deny

[params.page.areaRestriction.provider]
type = "http-json"
api = ""                      # empty by default, configure explicitly (recommended: https://ipinfo.io/json)
countryField = "country"
timeout = 5000

[params.page.areaRestriction.message]
pending = "Checking access permission..."
title = "Sorry, this article is currently unavailable in your region."
description = "To comply with applicable laws and regulations in your region, access to this article is restricted. Thank you for your understanding."
```

### 3) Per-page override example

```yaml
---
title: "Restricted Article"
areaRestriction:
  enable: true
  mode: blacklist
  countries: ["CN"]
  onDetectionFailure: deny
  provider:
    api: "https://your-geo-api.example.com/json"
    countryField: "country"
    timeout: 4000
---
```

## Decision Rules

### Activation Conditions (Important)

The restriction is activated only when both conditions are met:

- `enable = true`
- `countries` is not empty (at least one ISO country code)

If `enable = true` but `countries = []`, the article body will not be blocked.

- `mode = blacklist`: matched country -> block body
- `mode = whitelist`: unmatched country -> block body
- on detection failure:
  - `allow`: show body
  - `deny`: show restriction message

## Provider Response Requirements

- Method: `GET`
- Header: `Accept: application/json`
- Response: JSON
- `countryField` value must be an ISO alpha-2 code (for example `CN`, `US`)

Example:

```json
{
  "country": "CN"
}
```

## References

- [Open Custom Blocks | FixIt](https://fixit.lruihao.cn/references/blocks/)
- [Develop Theme Components | FixIt](https://fixit.lruihao.cn/contributing/components/)
