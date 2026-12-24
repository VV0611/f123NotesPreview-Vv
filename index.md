---
layout: default
---

<header class="hero">
  <div class="in">
    <span class="pill">2027 · 第一批考生</span>
    <h1>Form 3 全国统一评估<br>笔记 · 重点 · 考前冲刺</h1>
    <p class="lead">{{ site.description }}</p>
    <div class="cta-row">
      <a class="btn btn-sun" href="{{ '/notes/' | relative_url }}">免费阅读笔记</a>
      <a class="btn btn-ghost" href="{{ site.telegram_vip }}">了解 VIP</a>
    </div>
    <p class="warn">⚠ {{ site.notice }}</p>
  </div>
</header>

<main class="wrap">

<section id="subjects">
  <span class="lab">科目笔记</span>
  <h2>五科 · 每章一页</h2>
  <p class="sub-lead">每一章都有重点笔记和练习题,进度条会记住你复习到哪里。</p>

  <div class="subs">
  {%- for subj in site.data.subjects %}
    {%- assign items = site.notes | where: "subject", subj.id %}
    {%- assign n = items | size %}
    {%- if n > 0 %}
    <a class="sub" style="--c: {{ subj.color }}" href="{{ '/notes/' | relative_url }}#{{ subj.id }}">
      <div class="top"><div class="en">{{ subj.name }}</div><div class="zh">{{ subj.name_zh }}</div></div>
      <div class="meta">
        {%- for t in subj.tags %}<span class="tag">{{ t }}</span>{%- endfor %}
        {%- if subj.live_tag %}<span class="tag live">{{ subj.live_tag }}</span>{%- endif %}
      </div>
      <div class="prog" data-prog="{{ subj.id }}" style="--fill: {{ subj.color }}"></div>
    </a>
    {%- else %}
    <a class="sub" style="--c: {{ subj.color }}" href="#vip">
      <div class="top"><div class="en">{{ subj.name }}</div><div class="zh">{{ subj.name_zh }}</div></div>
      <div class="meta">
        {%- for t in subj.tags %}<span class="tag">{{ t }}</span>{%- endfor %}
      </div>
    </a>
    {%- endif %}
  {%- endfor %}
  </div>
</section>

<section id="vip">
  <span class="lab">免费 vs VIP</span>
  <h2>{{ site.free_deadline }}前注册,笔记和圈圈题一直免费</h2>

  <div class="plans">
    <div class="plan">
      <h3>免费</h3>
      <p class="price">{{ site.free_deadline }}或之前注册的账号</p>
      <ul>
        <li><strong>这个站</strong>免费试看:每个 Tingkatan 的 <strong>Bab 1、Bab 2</strong></li>
        <li>注册后:五科<strong>全部章节笔记</strong>(网页版)</li>
        <li>每章 <strong>圈圈题</strong>,附答案和解释</li>
        <li>进度条记住你复习到哪里</li>
        <li>考试资讯更新</li>
        <li>免费 Telegram 群</li>
      </ul>
      <div class="acts">
        <a class="btn btn-blue" href="{{ site.telegram_free }}">加入免费群</a>
        <a class="btn btn-line" href="{{ site.register_url }}">想看全部章节 → 去注册</a>
      </div>
      <p class="howto">⚠ {{ site.free_deadline }}之后注册的账号,要 <strong>{{ site.price_standard }}</strong> 解锁普通版(笔记 + 圈圈题)。</p>
    </div>

    <div class="plan hi">
      <h3>VIP Telegram 群</h3>
      <p class="price"><strong class="big">{{ site.price_vip }}</strong> · {{ site.vip_until }}</p>
      <ul>
        <li>每章<strong>简答题练习</strong>,附参考答案和解释</li>
        <li><strong>全年浓缩笔记</strong>(筹备中)</li>
        <li><strong>半年模拟考卷</strong>(筹备中)</li>
        <li><strong>完整 PDF 打包</strong>(可印、可离线)</li>
        <li><strong>每周小考</strong></li>
        <li>考前冲刺包</li>
        <li>群内答疑</li>
      </ul>
      <p class="howto">{{ site.vip_upgrade }}</p>
      <a class="btn btn-sun" href="{{ site.telegram_free }}">怎么开通 VIP →</a>
    </div>
  </div>
</section>

</main>

<script type="application/json" id="catalog">{
{%- assign out = "" -%}
"subjects": [
{%- for subj in site.data.subjects -%}
  {%- assign items = site.notes | where: "subject", subj.id | sort: "chapter" -%}
  {"id":{{ subj.id | jsonify }},"name":{{ subj.name | jsonify }},"chapters":[
  {%- for note in items -%}
    {"slug":{{ note.mcq | jsonify }},"form":{{ note.form }},"total":{{ site.data.mcq[note.mcq] | size }}}{%- unless forloop.last -%},{%- endunless -%}
  {%- endfor -%}
  ]}{%- unless forloop.last -%},{%- endunless -%}
{%- endfor -%}
]}</script>
<script src="{{ '/assets/progress.js' | relative_url }}" defer></script>
