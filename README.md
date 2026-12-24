# 冲刺 F3 2027 — 免费试看站

Jekyll + GitHub Pages。**整套设计和程式码移植自「冲刺 F3 2027 · Form 3 学习矩阵笔记站」**
(Netlify 正式版),差别只有两个:

| | Netlify 正式版 | 这个试看站 |
|---|---|---|
| 登入 / 注册 | Supabase | ❌ 没有,进度只存浏览器 |
| 锁住的内容 | 要登入 / 付费 | 直接显示「解锁普通版 / VIP」 |

网址:https://vv0611.github.io/f123NotesPreview-Vv/

## 免费试看的范围

每科每个 Tingkatan 的 **Bab / Bahagian 1 和 2**,共 18 章、355 道圈圈题:

| 科目 | 免费章节 |
|---|---|
| Sejarah | T1 Bab 1–2、T2 Bab 1–2、T3 Bab 1–2 |
| Bahasa Melayu | T1–T3 各 Bahagian 1–2 |
| English | T1–T3 各 Part 1–2 |

其余 29 章(含 final 考卷)会显示解锁画面。

## 移植时改了什么

| 档案 | 改动 |
|---|---|
| `assets/app.js` | 重写:只留进度储存和计算,拿掉 Netlify Identity 和 `/api/progress` 同步 |
| `assets/subject.js` | `LOCK` 拿掉 `login` 那一项;`lockBox` 不再有登入按钮 |
| `assets/practice.js` | 存档提示不再有「登入后换手机也看得到」 |
| `index.html` / `vip.html` | 登入按钮改成「解锁完整版」连到 vip.html |

`catalog.js`、`practice.css`、`subject.css`、`app.css`、`marked.min.js` **完全没改**。

## 怎么加免费章节

1. 从正式版把 `content/<科目>-t<年级>-<章>.json` 复制到这里的 `content/`
2. 完成 —— `catalog.js` 已经列了全部章节,放进来就自动解锁

要让某章重新锁起来,把那个 JSON 删掉就好。

## 上传时最重要的一件事

⚠ **拖「文件夹」进去,不要进到文件夹里面拖文件。**

解压后打开 `f3site2`,全选里面的东西(`assets/` `content/` `_data/` `_layouts/` + 散档),
一次拖进 GitHub 的 **Add file → Upload files**。

## 上传后要删掉的旧档案

这一版不再用上一版的结构,下面这些要删:

```
_includes/      整个文件夹
_notes/         整个文件夹
_data/mcq/      整个文件夹
_data/subjects.yml
assets/main.css  assets/main.scss
assets/quiz.js   assets/notes.js  assets/progress.js
notes.md  about.md
```

## 文件结构

```
_config.yml              网站设定(价钱、链接、免费截止日)
_data/subject_pages.yml  三个科目页的标题与配色
_layouts/subject.html    科目页版型
index.html  vip.html     首页和 VIP 页(移植自正式版)
sejarah.html bm.html bi.html   科目页(只有 front matter,套 layout)
assets/                  原版的 CSS/JS + 改过的 app/subject/practice
content/*.json           免费章节的笔记和圈圈题
```
