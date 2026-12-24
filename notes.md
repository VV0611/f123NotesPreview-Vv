---
layout: default
title: 科目笔记
permalink: /notes/
---

<div class="band band-plain">
  <div class="in"><div><h1>科目笔记</h1><p>免费预览 · 每个 Tingkatan 的 Bab 1、Bab 2</p></div></div>
</div>

<main class="wrap">

{%- for subj in site.data.subjects %}
{%- assign items = site.notes | where: "subject", subj.id | sort: "chapter" %}

<section class="subject-block" style="--c: {{ subj.color }}; --cd: {{ subj.dark }}" id="{{ subj.id }}">
  <h2><span class="dot"></span>{{ subj.name }} <small>{{ subj.name_zh }}</small></h2>

  {%- if items.size > 0 %}
    {%- for f in (1..3) %}
    {%- assign forms = items | where: "form", f %}
    {%- if forms.size > 0 %}
  <h3 class="tingkatan">Tingkatan {{ f }}</h3>
  <ul class="chapters">
    {%- for note in forms %}
    {%- assign m = site.data.mcq[note.mcq] | size %}
    <li>
      <a href="{{ note.url | relative_url }}">
        <span class="ct">{{ note.title }}</span>
        <span class="cm">{{ m }} 道圈圈题</span>
      </a>
    </li>
    {%- endfor %}
  </ul>
    {%- endif %}
    {%- endfor %}
  {%- else %}
  <p class="soon">准备中 —— 笔记整理好会放上来。</p>
  {%- endif %}
</section>
{%- endfor %}

{% include cta.html %}

</main>
