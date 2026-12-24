---
layout: default
title: 全部笔记
permalink: /notes/
---

# 全部笔记

{%- for subj in site.data.subjects %}
{%- assign items = site.notes | where: "subject", subj.id | sort: "chapter" %}
{%- if items.size > 0 %}

<h2 id="{{ subj.id }}">{{ subj.emoji }} {{ subj.name }} <small>{{ subj.name_zh }}</small></h2>

<ul class="note-list">
{%- for note in items %}
  <li>
    <a href="{{ note.url | relative_url }}">{{ note.title }}</a>
    {%- if note.preview %}
      <span class="tag tag-free">预览</span>
    {%- else %}
      <span class="tag tag-vip">完整</span>
    {%- endif %}
  </li>
{%- endfor %}
</ul>

{%- endif %}
{%- endfor %}

{% include cta.html %}
