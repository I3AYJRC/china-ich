# 字体（Fonts）

本目录的字体均为 **SIL Open Font License 1.1** 开源字体，许可证全文见同名 `OFL-*.txt`。

| 文件 | 字体 | 作者 / 来源 | 用途 |
| --- | --- | --- | --- |
| `mashanzheng-subset.woff2` | 马善政毛笔楷书 Ma Shan Zheng | Google Fonts | 大字：封面标题、章节标题、卡片单字 |
| `zcool-kuaile-subset.woff2` | 站酷快乐体 ZCOOL KuaiLe | 站酷 / Google Fonts | 小字：正文、按钮、标签 |
| `longcang-subset.woff2` | 龙藏体 Long Cang | Google Fonts | 备用小字方案（更文气、更易读） |

## 为什么是"子集"（subset）

中文字体全量动辄 5—10MB。这里用 `pyftsubset` 只保留站点里实际出现的字符（约 1000 个），
压缩成 woff2 后：毛笔体约 380KB、快乐体约 100KB。

重新生成（内容增加后如果出现"缺字"，重跑一次即可）：

```bash
pip install fonttools brotli
# 下载原始 TTF 到 _preview/fonts/，然后：
python subset.py
```

## 换成商业字体（如汉仪尚巍手书W / 国风廉颇简体）

这两个字体属于商业字库，**不能在未购买网页授权的情况下直接嵌入公开站点**。
如果已经购买了授权：

1. 把授权得到的字体转换成 woff2（`python -m fontTools.woff2` 或在线转换），或直接放 TTF；
2. 放进本目录，例如 `han-yi-shangwei.woff2`；
3. 修改 `assets/css/style.css` 第 17 节的 `@font-face`：把 `src` 指向新文件、把 `font-family` 名字改成一致；
4. 记得同步修改 `:root` 里的 `--serif` / `--sans`。

## 切换小字方案

只改一处：`assets/css/style.css` 中 `:root` 的 `--sans`，把 `"ICH Hand"` 换成 `"ICH Scribe"`（龙藏体），
或删掉该层直接回落到系统黑体。
