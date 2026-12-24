---
layout: default
title: 首页
---

<div class="hero">
  <h1>{{ site.title }}</h1>
  <p class="hero-tagline">{{ site.tagline }}</p>
  <p class="hero-desc">{{ site.description }}</p>
  <a class="cta-btn" href="{{ '/notes/' | relative_url }}">开始看笔记 →</a>
</div>

## 科目

<div class="subject-grid">
{%- for subj in site.data.subjects %}
  {%- assign count = site.notes | where: "subject", subj.id | size %}
  <a class="subject-card{% if count == 0 %} subject-card-empty{% endif %}"
     style="--c: {{ subj.color }}"
     href="{{ '/notes/' | relative_url }}#{{ subj.id }}">
    <span class="subject-emoji">{{ subj.emoji }}</span>
    <span class="subject-name">{{ subj.name }}</span>
    <span class="subject-name-zh">{{ subj.name_zh }}</span>
    <span class="subject-count">
      {%- if count > 0 %}{{ count }} 篇{% else %}准备中{% endif -%}
    </span>
  </a>
{%- endfor %}
</div>

## 怎么用

1. **免费预览** — 每一科我会完整放出一章,你先看笔记风格合不合用
2. **完整版** — 所有章节整理成 PDF,发在 VIP 群,按科目分 topic
3. **免费群** — 日常温习提醒、考前冲刺资源

⚠ 官方考试格式与日期尚未公布,本站内容会随教育部公告持续更新。

{% include cta.html %}
