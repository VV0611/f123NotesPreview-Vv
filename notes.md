---
layout: default
title: 全部笔记
permalink: /notes/
---

# 全部笔记

{%- for subj in site.data.subjects %}
{%- assign items = site.notes | where: "subject", subj.id %}
{%- if items.size > 0 %}

<h2 id="{{ subj.id }}">{{ subj.emoji }} {{ subj.name }} <small>{{ subj.name_zh }}</small></h2>

{%- assign my_notes = items | where: "kind", "note" | sort: "chapter" %}
{%- if my_notes.size > 0 %}
<h3 class="kind-heading">📖 笔记</h3>
<ul class="note-list">
{%- for note in my_notes %}
  <li>
    <a href="{{ note.url | relative_url }}">{{ note.title }}</a>
    {%- if note.preview %}<span class="tag tag-free">预览</span>
    {%- else %}<span class="tag tag-vip">完整</span>{%- endif %}
  </li>
{%- endfor %}
</ul>
{%- endif %}

{%- assign my_ex = items | where: "kind", "exercise" | sort: "chapter" %}
{%- if my_ex.size > 0 %}
<h3 class="kind-heading">✍️ 练习</h3>
<ul class="note-list">
{%- for ex in my_ex %}
  <li>
    <a href="{{ ex.url | relative_url }}">{{ ex.title }}</a>
    {%- if ex.preview %}<span class="tag tag-free">预览</span>
    {%- else %}<span class="tag tag-vip">完整</span>{%- endif %}
  </li>
{%- endfor %}
</ul>
{%- endif %}

{%- endif %}
{%- endfor %}

{% include cta.html %}
