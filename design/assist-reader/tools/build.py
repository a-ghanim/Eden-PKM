#!/usr/bin/env python3
"""Generates the ten frames and index.html into ../still/.
The author's text is read from the two pack-r3 text files; markup is inserted by exact-substring
replacement with an assert, so a typo cannot change the author's characters."""
import html, pathlib, re

ROOT = pathlib.Path('/private/tmp/claude-501/s/060899587242/scratchpad/loop/2026-12-20-orchard-redesign')
OUT = ROOT / 'still'
PACK = pathlib.Path('/private/tmp/claude-501/s/060899587242/scratchpad/loop/2026-12-19-eden-reader/pack-r3')


def lines(f):
    return [l for l in open(PACK / f, encoding='utf-8').read().split('\n') if l.strip()]


EN = lines('01-D-en-top.txt')
AR = lines('06-D-ar-top.txt')
# EN: 0 meta, 1 title, 2 standfirst, 3 p1, 4 p2 (Petrarch), 5 p3, 6 p4, 7 p5, 8 p6 (Thamus), 9 p7
# AR: 0 meta, 1 title, 2 standfirst, 3 p1, 4 p2 (quote), 5 p3, 6 p4, 7 p5
assert EN[1].startswith('We’ve always been distracted')
assert EN[9].startswith('The gods’ predictions')
assert EN[8].startswith('For this invention will produce')
assert AR[1] == 'تكنولوجيا القراءة'
assert AR[3].startswith('ليست مجرد كلمة تنحت')
assert AR[6].startswith('في الماضي كانت ثقافة الإنسان تحدد')
assert AR[7].startswith('هذا التغيّر يعزى')


def E(s):
    return html.escape(s, quote=False)


def mark(s, target, repl, occ=0):
    idx = [m.start() for m in re.finditer(re.escape(target), s)]
    assert len(idx) > occ, ('target not found', target, len(idx))
    i = idx[occ]
    return s[:i] + repl + s[i + len(target):]


FONTS = ('https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600'
         '&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;500'
         '&family=Noto+Naskh+Arabic:wght@400;600&display=swap')

TITLE_EN = EN[1]


def doc(title, body, cls='', width=None):
    vp = f'width={width}' if width else 'width=device-width, initial-scale=1'
    return f'''<!doctype html>
<html lang="en" class="{cls}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="{vp}">
<title>{E(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="{FONTS}" rel="stylesheet">
<link rel="stylesheet" href="still.css">
</head>
<body>
{body}
<script src="still.js"></script>
</body>
</html>
'''


# ---------- icons (drawn, one stroke) ----------
ICON_BACK = '<svg class="bar-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square"/></svg>'
ICON_MORE = '<svg class="bar-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="3" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="13" cy="8" r="1.3" fill="currentColor"/></svg>'
CHEV_DOWN = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
CHEV_UP = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 6.5 5 3l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'


# ---------- parts ----------
def gw(id, word, label, state=''):
    exp = 'true' if 'is-open' in state else 'false'
    return (f'<button class="gloss-word {state}" id="{id}" type="button" aria-expanded="{exp}" '
            f'aria-label="{E(word)}, gloss: {E(label)}"><span class="gloss-label" aria-hidden="true">{E(label)}</span>{word}</button>')


def dot(id, noteid, name, state=''):
    ref = f'aria-describedby="{noteid}"' if noteid else 'aria-haspopup="dialog"'
    return (f'<button class="note-dot {state}" id="{id}" type="button" {ref} '
            f'aria-label="Note on {name}"></button>')


def named(name, dot_html):
    """Name followed by its dot; the last word and the dot never break apart."""
    if name.count(' ') == 1:
        return f'<span class="nb">{name}{dot_html}</span>'
    if ' ' in name:
        head, last = name.rsplit(' ', 1)
        return f'{head} <span class="nb">{last}{dot_html}</span>'
    return f'<span class="nb">{name}{dot_html}</span>'


def note(id, title_html, aria_name, text, anchor, state='', ltr=False, extra=''):
    cls = 'note' + (' ltr' if ltr else '') + (' ' + state if state else '')
    return (f'<aside class="{cls}" id="{id}" aria-label="Note on {aria_name}" data-align="{anchor}"{extra}>'
            f'<h2>{title_html}</h2><p>{text}</p>'
            f'<div class="note-actions"><button type="button">Hide</button><button type="button">Wrong?</button></div></aside>')


def ptag(anchor=None, open=False, line=None, inline=False, controls='', narrow=False):
    label = 'Fold' if open else 'Plain words'
    chev = CHEV_UP if open else CHEV_DOWN
    ctl = f' aria-controls="{controls}"' if (controls and open) else ''
    if inline:
        nc = ' only-narrow' if narrow else ''
        return (f'<button class="plain-tag inline{nc}" type="button" aria-expanded="{"true" if open else "false"}"{ctl}>'
                f'{label}{chev}</button>')
    ln = f' data-line="{line}"' if line is not None else ''
    return (f'<button class="plain-tag" type="button" aria-expanded="{"true" if open else "false"}"{ctl} '
            f'data-align="{anchor}"{ln} data-first="19">{label}{chev}</button>')


def tk(plain, vowelled):
    return (f'<span class="tashkeel"><span class="tk-under" aria-hidden="true">{vowelled}</span>'
            f'<span class="tk-top">{plain}</span></span>')


def bar(title, progress=0, assist='Assist', phone=False, menu='', listen=True, assist_cls='strong', title_html=None):
    t = title_html if title_html is not None else E(title)
    if phone:
        return f'''<header class="reader-bar" role="banner">
  <button class="back" type="button" aria-label="Library">{ICON_BACK}</button>
  <div class="bar-title">{t}</div>
  <div class="bar-actions">
    <span class="assist-wrap"><button class="bar-btn {assist_cls}" type="button">{assist}</button>{menu}</span>
    <button class="bar-btn" type="button" aria-label="More">{ICON_MORE}</button>
  </div>
</header>
<div class="progress" role="progressbar" aria-label="Reading progress" aria-valuenow="{progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:{progress}%"></i></div>'''
    ls = '<button class="bar-btn" type="button">Listen · 13 min</button>' if listen else ''
    return f'''<header class="reader-bar" role="banner">
  <button class="back" type="button">{ICON_BACK}<span>Library</span></button>
  <div class="bar-title">{t}</div>
  <div class="bar-actions">
    {ls}
    <button class="bar-btn" type="button">3 kept</button>
    <button class="bar-btn" type="button">Ask</button>
    <span class="assist-wrap"><button class="bar-btn {assist_cls}" type="button">{assist}</button>{menu}</span>
    <button class="bar-btn" type="button" aria-label="More">{ICON_MORE}</button>
  </div>
</header>
<div class="progress" role="progressbar" aria-label="Reading progress" aria-valuenow="{progress}" aria-valuemin="0" aria-valuemax="100"><i style="width:{progress}%"></i></div>'''


def sr_h1(title, lang='en'):
    return f'<h1 class="sr-only" lang="{lang}">{title}</h1>'


def legend():
    return ('<div class="block"><div class="legend" role="note"><span class="l-claude">Blue is Claude.</span>'
            '<span class="l-author">Black is the author.</span><button class="l-got" type="button">Got it</button></div></div>')


def seg(name, opts, on):
    b = ''.join(f'<button type="button" role="radio" aria-checked="{"true" if o == on else "false"}">{o}</button>' for o in opts)
    return f'<div class="seg" role="radiogroup" aria-label="{name}">{b}</div>'


def assist_menu(kind='default'):
    legend_row = ('<div class="am-legend"><span class="l-claude">Blue is Claude.</span>'
                  '<span class="l-author">Black is the author.</span></div>')
    if kind == 'unavailable':
        return ('<div class="assist-menu" role="menu" aria-label="Assist">'
                '<p class="am-note">Claude isn’t reachable right now. The text is all here.</p></div>').replace('’', '’')
    rows = [
        ('Assist', seg('Assist', ['On', 'Off'], 'On'), ' master'),
        ('Hard words', seg('Hard words', ['Shown above', 'Marked', 'Off'], 'Shown above'), ''),
        ('Names and references', seg('Names and references', ['On', 'Off'], 'On'), ''),
        ('Plain words', seg('Plain words', ['On', 'Off'], 'On'), ''),
        ('Recap when I come back', seg('Recap when I come back', ['On', 'Off'], 'On'), ''),
        ('Arabic vowel marks', seg('Arabic vowel marks', ['On', 'Off'], 'On'), ''),
    ]
    r = ''.join(f'<div class="am-row{m}"><span class="am-name">{n}</span>{c}</div>' for n, c, m in rows)
    return f'<div class="assist-menu" role="dialog" aria-label="Assist">{legend_row}{r}</div>'


def recap(phone=False):
    return '''<section class="recap" role="region" aria-label="Where you were">
  <div class="recap-head"><span>Where you were</span><button type="button">Dismiss</button></div>
  <p>Theuth: writing will aid memory. Thamus: it will weaken it. <a href="#p6">¶ 5–6</a></p>
  <p><b>Keep in mind:</b> can a tool extend a mind and weaken it at once?</p>
</section>'''


# ---------- English paragraphs ----------
def p1(notes=True, dots=('', '')):
    s = E(EN[3])
    s = mark(s, 'Seneca the Younger', named('Seneca the Younger', dot('d-seneca', 'n-seneca', 'Seneca', dots[0])))
    s = mark(s, 'Zhu Xi', named('Zhu Xi', dot('d-zhu', 'n-zhu', 'Zhu Xi', dots[1])))
    s = mark(s, 'degrading', gw('g-degrading', 'degrading', 'wearing down'))
    return f'<p id="p1">{s}</p>'


def p2():
    s = E(EN[4])
    s = mark(s, 'frenzied', gw('g-frenzied', 'frenzied', 'frantic'))
    return f'<p id="p2" class="quote">{s}</p>'


def p3():
    s = E(EN[5])
    s = mark(s, 'torrent', gw('g-torrent', 'torrent', 'flood'))
    return f'<p id="p3">{s}</p>'


def p6(src=False, lit=None, tail_tag=None):
    s = E(EN[8])
    if src:
        a = 'For this invention will produce forgetfulness in the minds of those who learn to use it, because they will not practise their memory.'
        assert s.startswith(a)
        l1 = ' is-lit' if lit == 1 else ''
        s = f'<span class="src{l1}" data-s="1">{a}</span>' + s[len(a):]
        l2 = ' is-lit' if lit == 2 else ''
        s = mark(s, 'You have invented an elixir not of memory, but of reminding',
                 f'<span class="src{l2}" data-s="2">You have invented an elixir not of memory, but of reminding</span>')
        l3 = ' is-lit' if lit == 3 else ''
        s = mark(s, 'they will read many things without instruction and will therefore seem to know many things',
                 f'<span class="src{l3}" data-s="3">they will read many things without instruction and will therefore seem to know many things</span>')
    if tail_tag:
        s += tail_tag
    return f'<p id="p6" class="quote">{s}</p>'


def p7(last=False, gl=('', '', ''), dotstate='', cc=True, noteid='n-cc'):
    s = E(EN[9])
    if last:
        s = mark(s, 'share', '<span class="last-read">share</span>')
    s = mark(s, 'cognition', gw('g-cognition', 'cognition', 'thinking', gl[0]))
    s = mark(s, 'sanguine', gw('g-sanguine', 'sanguine', 'hopeful', gl[1]))
    s = mark(s, 'forerunning', gw('g-forerunning', 'forerunning', 'coming before', gl[2]))
    if cc:
        s = mark(s, 'Andy Clark and David J Chalmers',
                 named('Andy Clark and David J Chalmers', dot('d-cc', noteid, 'Clark and Chalmers', dotstate)))
    return f'<p id="p7">{s}</p>'


NOTE_CC = ('Philosophers. In 1998 they argued a notebook can be part of a mind: the theory both gods assume.')
assert len(NOTE_CC) <= 108
# target text (section 3, version 2): "Philosophers. In 1998 they argued a notebook can be part of a mind, as both gods assume."
NOTE_CC = 'Philosophers. In 1998 they argued a notebook can be part of a mind, as both gods assume.'
assert len(NOTE_CC) == 88, len(NOTE_CC)
NOTE_SENECA = 'Roman Stoic, 1st century CE. First in the essay’s line of complaints about books.'
NOTE_ZHU = 'Chinese philosopher, 12th century. Blamed print for sloppy reading.'
GLOSS_SANGUINE = 'Confident that things will turn out well. Here: other scholars were less hopeful that a mind extended by writing is a good thing.'


def gloss_full(for_id='g-sanguine', body=GLOSS_SANGUINE):
    return (f'<div class="gloss-full" data-for="{for_id}" role="region" aria-label="sanguine, full gloss">'
            f'<p>{body}</p>'
            '<p><b>In Arabic:</b> <bdi lang="ar" dir="rtl" class="ar-w">متفائل</bdi></p>'
            '<div class="gf-actions"><button type="button">I know this word</button><span aria-hidden="true">·</span>'
            '<button type="button">Wrong?</button></div></div>')


PLAIN_S = [
    'writing will make people forget, because they will lean on marks outside themselves instead of their own memory.',
    'It helps you be reminded, not remember.',
    'And readers will seem to know many things without understanding them.',
]


def unfold(lit=None, id='u6'):
    ps = []
    for i, t in enumerate(PLAIN_S, 1):
        c = ' is-lit' if lit == i else ''
        ps.append(f'<span class="ps{c}" data-s="{i}" tabindex="0">{t}</span>')
    return (f'<div class="unfold" id="{id}" role="region" aria-label="In plain words">'
            f'<p><b>In plain words:</b> {" ".join(ps)}</p>'
            '<button class="fold" type="button">Fold</button></div>')


def cut(inner, n, id):
    return f'<div class="cut" id="{id}" style="--n:{n}">{inner}</div>'


# ======================================================================
# Frame 1 desktop resumed
# ======================================================================
def f1():
    lane = (ptag('#cut6', line=0, controls='u6') +
            note('n-cc', 'Clark and Chalmers', 'Clark and Chalmers', NOTE_CC, '#d-cc'))
    body = f'''<div class="screen">
{bar(TITLE_EN, progress=41)}
{legend()}
<main class="page block">
{sr_h1(E(TITLE_EN))}
<article class="matn" lang="en">
{cut(p6(tail_tag=ptag(inline=True, narrow=True)), 3, 'cut6')}
{recap()}
{p7(last=True)}
</article>
<div class="hashiya">{lane}</div>
</main>
</div>'''
    return doc('Orchard reader, desktop, English, resumed', body)


# ======================================================================
# Frame 2 desktop fresh, frame 5 with menu
# ======================================================================
def f2(with_menu=False):
    lane = (note('n-seneca', 'Seneca', 'Seneca', NOTE_SENECA, '#d-seneca') +
            note('n-zhu', 'Zhu Xi', 'Zhu Xi', NOTE_ZHU, '#d-zhu'))
    head = f'''<div class="block"><header class="article-head" lang="en">
<h1>{E(EN[1])}</h1>
<p class="meta">{E(EN[0])}</p>
<p class="standfirst">{E(EN[2])}</p>
</header></div>'''
    menu = assist_menu() if with_menu else ''
    body = f'''<div class="screen tall">
{bar('Aeon', progress=0, menu=menu)}
{'' if with_menu else legend()}
{head}
<main class="page block">
<article class="matn" lang="en">
{p1()}
{p2()}
{p3()}
</article>
<div class="hashiya">{lane}</div>
</main>
</div>'''
    return doc('Orchard reader, desktop, English, fresh' + (', Assist menu' if with_menu else ''), body)


# ======================================================================
# Frame 3 unfold and full gloss
# ======================================================================
def f3():
    lane = (ptag('#cut6', open=True, line=0, controls='u6') +
            note('n-cc', 'Clark and Chalmers', 'Clark and Chalmers', NOTE_CC, '#d-cc'))
    body = f'''<div class="screen">
{bar(TITLE_EN, progress=43)}
<main class="page block" style="padding-top:0">
{sr_h1(E(TITLE_EN))}
<article class="matn" lang="en">
{cut(p6(src=True, lit=3, tail_tag=ptag(inline=True, open=True, narrow=True, controls='u6')), 3, 'cut6')}
{unfold(lit=3)}
{p7(gl=('', 'is-open', ''))}
{gloss_full()}
</article>
<div class="hashiya">{lane}</div>
</main>
</div>'''
    return doc('Orchard reader, desktop, English, unfold and full gloss', body)


# ======================================================================
# Arabic
# ======================================================================
VOW = {
    'تنحت': 'تُنحَت',
    'تحدد': 'تُحدَّد',
    'تقاس': 'تُقاس',
    'فتقاس': 'فتُقاس',
}


def ar_gw(id, word, label, state=''):
    return gw(id, word, label, state)


def ar_standfirst(marks=True):
    s = E(AR[2])
    if marks:
        s = mark(s, ' تحدد ', ' ' + tk('تحدد', VOW['تحدد']) + ' ')
        s = mark(s, 'فتقاس', tk('فتقاس', VOW['فتقاس']))
    return s


def ar_p1(open_gloss=True, marks=True):
    s = E(AR[3])
    if marks:
        s = mark(s, ' تنحت ', ' ' + tk('تنحت', VOW['تنحت']) + ' ')
    s = mark(s, ' صرح ', ' ' + ar_gw('g-sarh', 'صرح', 'edifice', 'is-open' if open_gloss else '') + ' ')
    s = mark(s, '"اقرأ"', '<span class="nb">"اقرأ"' + dot('d-iqra', 'n-iqra', 'اقرأ (Read)') + '</span>')
    return f'<p id="a1">{s}</p>'


def ar_p2():
    return f'<p id="a2" class="quote">{E(AR[4])}</p>'


def ar_p3():
    return f'<p id="a3">{E(AR[5])}</p>'


def ar_p4(marks=True, label=True):
    s = E(AR[6])
    if marks:
        s = mark(s, ' تحدد ', ' ' + tk('تحدد', VOW['تحدد']) + ' ')
        s = mark(s, ' تقاس ', ' ' + tk('تقاس', VOW['تقاس']) + ' ')
    if label:
        s = mark(s, ' العريقة ', ' ' + ar_gw('g-areeqa', 'العريقة', 'time-honoured') + ' ')
    return f'<p id="a4">{s}</p>'


def ar_p5(tag=''):
    return f'<p id="a5">{E(AR[7])}{tag}</p>'


AR_GLOSS_BODY = ('<p><bdi lang="ar" dir="rtl" class="ar-w">صَرْح</bdi>: <bdi dir="ltr" class="ltr-run">a tall, grand building. Here: every great house of learning.</bdi></p>'
                 '<p><bdi dir="ltr" class="ltr-run"><b>In plain Arabic:</b></bdi> <bdi lang="ar" dir="rtl" class="ar-w">بناء شامخ</bdi></p>'
                 '<div class="gf-actions"><button type="button">I know this word</button><span aria-hidden="true">·</span>'
                 '<button type="button">Wrong?</button></div>')


def ar_gloss_full():
    return (f'<div class="gloss-full is-rtl" data-for="g-sarh" role="region" aria-label="صرح, full gloss" lang="en" dir="rtl">{AR_GLOSS_BODY}</div>')


NOTE_IQRA = 'The first word of the Quran revealed (96:1). The article’s case for reading rests on it.'
assert len(NOTE_IQRA) == 88, len(NOTE_IQRA)

AR_BAR_TITLE = '<bdi lang="ar" dir="rtl">الجزيرة نت</bdi>'
AR_META = ('الجزيرة نت · أشرقت رمضان · <bdi dir="ltr">2 min read</bdi> · <bdi dir="ltr">Saved 2 days ago</bdi>')


def f4():
    lane = note('n-iqra',
                '<bdi lang="ar" dir="rtl">اقرأ</bdi> (Read)', 'اقرأ (Read)', NOTE_IQRA, '#d-iqra', ltr=True)
    head = f'''<div class="block"><header class="article-head ar" dir="rtl" lang="ar" style="padding-block:28px 12px">
<h1>{E(AR[1])}</h1>
<p class="meta" style="font-family:var(--ar-sans)">{AR_META}</p>
<p class="standfirst">{ar_standfirst()}</p>
</header></div>'''
    body = f'''<div class="screen">
{bar('', progress=0, title_html=AR_BAR_TITLE, listen=True).replace('Listen · 13 min', 'Listen · 2 min')}
{head}
<main class="page block" dir="rtl">
<article class="matn is-ar" lang="ar" dir="rtl">
{ar_p1()}
{ar_gloss_full()}
{ar_p2()}
{ar_p3()}
</article>
<div class="hashiya" dir="ltr">{lane}</div>
</main>
</div>'''
    return doc('Orchard reader, desktop, Arabic, fresh', body)


# ======================================================================
# Phone frames
# ======================================================================
TITLE_PHONE = TITLE_EN


def phone_doc(title, body, dark=False):
    return doc(title, body, cls='phone' + (' dark' if dark else ''), width=390)


def f6(dark=False, sheet=True):
    tail = p6(tail_tag=ptag(inline=True, controls='u6'))
    sheet_html = ''
    if sheet:
        sheet_html = f'''<div class="sheet" id="n-cc" role="dialog" aria-label="Note on Clark and Chalmers">
  <span class="handle" aria-hidden="true"></span>
  <div class="sheet-head"><h2>Clark and Chalmers</h2><button class="close" type="button">Close</button></div>
  <p>{NOTE_CC}</p>
  <div class="sheet-actions"><button type="button">Hide</button><button type="button" aria-label="Wrong?">Wrong?</button></div>
</div>'''
    body = f'''<div class="screen">
{bar(TITLE_PHONE, progress=41, phone=True)}
<main class="page block" style="padding-top:16px">
{sr_h1(E(TITLE_EN))}
<article class="matn" lang="en">
{cut(tail, 2, 'cut6')}
{recap(phone=True)}
{p7(last=True, dotstate='is-hover' if sheet else '', noteid='n-cc' if sheet else None)}
</article>
</main>
{sheet_html}
</div>'''
    return phone_doc('Orchard reader, phone, English, resumed' + (', dark' if dark else ', note sheet'), body, dark=dark)


def f7():
    tail = p6(src=False, tail_tag=ptag(inline=True, open=True, controls='u6'))
    body = f'''<div class="screen">
{bar(TITLE_PHONE, progress=43, phone=True)}
<main class="page block" style="padding-top:16px">
{sr_h1(E(TITLE_EN))}
<article class="matn" lang="en">
{cut(tail, 9, 'cut6')}
{unfold()}
{p7(noteid=None)}
</article>
</main>
</div>'''
    return phone_doc('Orchard reader, phone, English, unfold', body)


AR_PLAIN = ('بكلمات بسيطة: سبب هذا التغيّر أن التكنولوجيا الجديدة تتسارع فأنستنا القراءة. '
            'والقراءة نفسها تكنولوجيا، ولولاها ما وصلنا إلى أجهزتنا الحديثة. '
            'ولمّا تركناها صارت الأجهزة تفكر عنّا، فضعفت عقولنا.')


def ar_unfold():
    head, rest = AR_PLAIN.split(': ', 1)
    sents = [x.strip() for x in re.split(r'(?<=\.)\s+', rest) if x.strip()]
    ps = ' '.join(f'<span class="ps" tabindex="0">{s}</span>' for s in sents)
    return (f'<div class="unfold ar" id="ua5" dir="rtl" lang="ar" role="region" aria-label="بكلمات بسيطة">'
            f'<p><b>{head}:</b> {ps}</p>'
            '<button class="fold" type="button" dir="ltr" lang="en">Fold</button></div>')


def f8():
    tag = ptag(inline=True, open=True, controls='ua5')
    body = f'''<div class="screen tall">
{bar('', progress=34, phone=True, title_html=AR_BAR_TITLE)}
<main class="page block" style="padding-top:12px">
{sr_h1(E(AR[1]), 'ar')}
<article class="matn is-ar" lang="ar" dir="rtl">
{ar_p4()}
{ar_p5(tag=' ' + tag)}
{ar_unfold()}
</article>
</main>
</div>'''
    return phone_doc('Orchard reader, phone, Arabic, unfold', body)


# ======================================================================
# Frame 10: states board
# ======================================================================
def crop(title, inner, cap='', wide=False):
    c = f'<p class="cap">{cap}</p>' if cap else ''
    w = ' wide' if wide else ''
    return f'<section class="crop{w}"><h2>{title}</h2><div class="crop-box">{inner}</div>{c}</section>'


def f10():
    sent_a = E('Though Clark and Chalmers wrote about this entanglement with a note of wonder, other scholars have been less sanguine about the ways that cognition extends itself.')
    assert 'other scholars have been less sanguine about the ways that cognition extends itself.' in EN[9]
    assert 'Though Clark and Chalmers wrote about this entanglement with a note of wonder' in EN[9]

    def sa(prefix, sg='', cg='', sg_label='hopeful'):
        s = sent_a
        s = mark(s, 'sanguine', gw(f'{prefix}-san', 'sanguine', sg_label, sg))
        s = mark(s, 'cognition', gw(f'{prefix}-cog', 'cognition', 'thinking', cg))
        return s

    crops = []

    # Marked
    crops.append(crop('Hard words: Marked', f'''<div class="matn" lang="en">
<p>{sa('mk', 'is-marked', 'is-marked')}</p>
<div style="height:14px"></div>
<p>{sa('mk2', 'is-marked is-tapped', 'is-marked')}</p>
</div>''', 'Dotted underlines only. A tap shows the label (second sentence, “sanguine” tapped once); a second tap opens the full gloss.'))

    # Assist off
    plain = E('Though Clark and Chalmers wrote about this entanglement with a note of wonder, other scholars have been less sanguine about the ways that cognition extends itself.')
    crops.append(crop('Assist off', f'''<div class="mini-bar"><button class="bar-btn" type="button">3 kept</button><button class="bar-btn" type="button">Ask</button><button class="bar-btn is-off" type="button">Assist off</button></div>
<div class="lane-mock"><div class="matn" lang="en"><p>{plain}</p></div><div class="hashiya empty-lane"></div></div>''',
                     'The plain reader. No labels, dots, tags or marks. The margin lane is still reserved and empty, so nothing moves when Assist is turned back on.'))

    # Unavailable
    crops.append(crop('Assist unavailable', f'''<div class="mini-bar" style="margin-bottom:0"><button class="bar-btn" type="button">3 kept</button><button class="bar-btn" type="button">Ask</button><span class="assist-wrap"><button class="bar-btn is-off" type="button" style="color:var(--grey)">Assist unavailable</button>{assist_menu('unavailable')}</span></div>
<div style="height:96px"></div>''',
                     'Grey in the bar, no banner, no Claude items on the page. The menu still opens, to say why.'))

    # Gloss fails
    crops.append(crop('A gloss fails', f'''<div class="matn" lang="en">
<p>{sa('gf', 'is-failed', '', sg_label='Couldn’t explain this')}</p>
</div>
<div class="gloss-full failed" style="margin-top:10px" role="region" aria-label="sanguine, full gloss failed"><p>Couldn’t explain this word.</p><div class="gf-actions"><button type="button" style="color:var(--ink2)">Try again</button></div></div>''',
                     'The label turns grey and says so; a tap retries. Opening it again shows the failure under the line, with Try again.'))

    # Loading
    ld = mark(sent_a, 'sanguine', gw('ld-san', 'sanguine', '…'))
    ld = mark(ld, 'Though Clark and Chalmers', 'Though ' + named('Clark and Chalmers', dot('d-ld', None, 'Clark and Chalmers', 'is-loading')))
    crops.append(crop('Items still loading', f'''<div class="matn" lang="en"><p>{ld}</p></div>''',
                     'While a gloss is on its way the label reads “…”; a note’s dot sits at 40%. Nothing moves when they arrive.'))

    # Unfold loading / failed
    t6 = cut(p6().replace('id="p6"', 'id="p6-b"'), 2, 'cut-b')
    crops.append(crop('Unfold loading, and failed', f'''<div class="matn" lang="en">
{t6}
<div class="unfold" role="region" aria-label="In plain words, loading"><p><b>In plain words:</b></p><span class="skel"></span><span class="skel s2"></span><button class="fold" type="button">Fold</button></div>
<div class="unfold" style="margin-bottom:0" role="region" aria-label="In plain words, failed"><p>Couldn’t put this in plain words.</p><button class="fold" type="button" style="color:var(--ink2)">Try again</button> <button class="fold" type="button" style="margin-inline-start:14px">Fold</button></div>
</div>''', 'Loading shows two grey lines under the paragraph, never a spinner over the author’s text. The author’s paragraph stays above, untouched.'))

    # Full gloss with actions
    fg_p = sa('fg', 'is-open', '').replace('id="fg-san"', 'id="g-fg-san"')
    crops.append(crop('Full gloss, with “I know this word” and “Wrong?”', f'''<div class="matn" lang="en">
<p id="fgp">{fg_p}</p>
<div class="gloss-full" data-for="g-fg-san" role="region" aria-label="sanguine, full gloss"><p>{GLOSS_SANGUINE}</p><p><b>In Arabic:</b> <bdi lang="ar" dir="rtl" class="ar-w">متفائل</bdi></p><div class="gf-actions"><button type="button">I know this word</button><span aria-hidden="true">·</span><button type="button">Wrong?</button></div></div>
</div>''', 'The word tints at 14%. “I know this word” stops glosses for that word everywhere; “Wrong?” hides this gloss and flags it.'))

    # Note hover
    nt = E('In 1998, the philosophers Andy Clark and David J Chalmers called this interactive system, composed of the inner mind cooperating with the outer world of objects, ‘the extended mind’.')
    assert 'In 1998, the philosophers Andy Clark and David J Chalmers called this interactive system, composed of the inner mind cooperating with the outer world of objects, ‘the extended mind’.' in EN[9]
    nt = mark(nt, 'Andy Clark and David J Chalmers', named('Andy Clark and David J Chalmers', dot('d-nh', 'n-nh', 'Clark and Chalmers', 'is-hover')))
    crops.append(crop('A margin note, hovered', f'''<div class="lane-mock" style="grid-template-columns:1fr 210px">
<div class="matn" lang="en" style="--fs:19px"><p>{nt}</p></div>
<div class="hashiya">{note('n-nh', 'Clark and Chalmers', 'Clark and Chalmers', NOTE_CC, '#d-nh', state='is-hover')}</div></div>''',
                     'Hover or focus tints the note at 8% and shows Hide and Wrong?. The dot grows from 5 to 7 px.'))

    # Toasts
    crops.append(crop('Toasts', '''<div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start">
<div class="toast" role="status">Hidden.<button type="button">Undo</button></div>
<div class="toast" role="status">Hidden. Thanks for flagging it.<button type="button">Undo</button></div>
<div class="toast" role="status">Couldn’t save that.<button type="button">Try again</button></div></div>''',
                     'Hide, Wrong? and I know this word act at once and can be undone. Wrong? adds the thanks.'))

    # Collision
    s_c = E('We can now worry that the cognitive circuitry of the brain has been ‘rewired’ through interactions with Google Search, smartphones and social media.')
    assert 'We can now worry that the cognitive circuitry of the brain has been ‘rewired’ through interactions with Google Search, smartphones and social media.' in EN[6]
    both = mark(mark(s_c, 'cognitive', gw('cl-a', 'cognitive', 'to do with thinking')), 'circuitry', gw('cl-b', 'circuitry', 'electrical wiring'))
    fall = mark(mark(s_c, 'cognitive', gw('cl-c', 'cognitive', 'to do with thinking')), 'circuitry', gw('cl-d', 'circuitry', 'electrical wiring', 'is-marked'))
    crops.append(crop('Two labels in one line that would touch', f'''<div class="matn" lang="en"><p>{both}</p>
<div style="height:18px"></div><p>{fall}</p></div>''',
                     'Top: both labels shown would touch. Bottom: the rule applied. The earlier label stays; the later word falls back to Marked. (The two label strings here are examples for this board, not part of the reader’s copy.)'))

    # Arabic unmarked
    s_ar = E(AR[6])
    s_ar = mark(s_ar, ' تقاس ', ' ' + tk('تقاس', VOW['تقاس']) + ' ')
    # show only the last clause for width
    assert AR[6].startswith('في الماضي كانت ثقافة الإنسان تحدد بعلمه')
    tail_ar = s_ar[s_ar.index('أمّا الآن'):]
    crops.append(crop('Arabic: a word left unmarked', f'''<div class="matn is-ar" lang="ar" dir="rtl" style="--fs:22px"><p>في الماضي كانت ثقافة الإنسان تحدد بعلمه … {tail_ar}</p></div>''',
                     'Claude’s vowelled version of <bdi lang="ar">«تحدد»</bdi> did not match the original letters, so the word stays plain. <bdi lang="ar">«تقاس»</bdi> matched and carries its mark.'))

    # No recap
    assert 'If you suspect that 21st-century technology has broken your brain, it will be reassuring to know that attention spans have never been what they used to be.' in EN[3]
    crops.append(crop('Resumed in ¶ 1–2, or within 30 minutes', f'''<div class="matn" lang="en"><p>{mark(E('If you suspect that 21st-century technology has broken your brain, it will be reassuring to know that attention spans have never been what they used to be.'), 'brain', '<span class="last-read">brain</span>')}</p></div>''',
                     'No recap. The last-read mark only: a 2 px caret and a 14% tint on the last word read, gone after the first scroll.'))

    # Hover and focus
    hf = sa('hf', 'is-focus', 'is-hover')
    crops.append(crop('A glossed word: hover tint, keyboard focus', f'''<div class="matn" lang="en"><p>{hf}</p></div>''',
                     'Hover tints the word at 8% (“cognition”). Keyboard focus draws a 2 px ink-2 outline, offset 2 px (“sanguine”). Both are real buttons with the gloss in their name.'))

    # Tashkeel methods
    def row(cls, lbl, html_):
        return f'<div class="tk-row {cls}"><span>{html_}</span><span class="lbl">{lbl}</span></div>'

    A = ' '.join(tk(p, v) for p, v in [('تنحت', 'تُنحَت'), ('تحدد', 'تُحدَّد'), ('تقاس', 'تُقاس')])
    B = ' '.join(f'<span>{b}</span>' for b in [
        'ت<span class="m-span">ُ</span>نح<span class="m-span">َ</span>ت',
        'ت<span class="m-span">ُ</span>حد<span class="m-span">َّ</span>د',
        'ت<span class="m-span">ُ</span>قاس'])
    zoomA = tk('تحدد', 'تُحدَّد') + ' ' + tk('تنحت', 'تُنحَت')
    zoomB = 'ت<span class="m-span">ُ</span>حد<span class="m-span">َّ</span>د ت<span class="m-span">ُ</span>نح<span class="m-span">َ</span>ت'

    def col(head, words, zoomw):
        return (f'<div class="tk-col"><h3>{head}</h3>'
                f'<div class="tk-row s22"><span>{words}</span><span class="lbl">22 px</span></div>'
                f'<div class="tk-row s18"><span>{words}</span><span class="lbl">18 px</span></div>'
                f'<div class="tk-row z6"><span>{zoomw}</span><span class="lbl">3×, live</span></div></div>')

    crops.append(crop('Arabic marks in ink 2: the two methods, at 22 px and 18 px',
                      f'<div class="tk-cols">{col("Overlay (used)", A, zoomA)}{col("A span around each mark (rejected)", B, zoomB)}</div>',
                      'Used: the overlay, the vowelled word in ink 2 underneath (clipped to the band above the letters) and the unmarked word in ink 1 exactly on top. In Chrome the span-per-mark method paints each mark in its base letter’s colour: the mark is black. The 3× rows are live scaled renders, not pixel crops.', wide=True))

    # Rules
    rules = '''<ul class="rules">
<li><b>A note longer than its line block.</b> It moves down; it never overlaps the next. Its dot stays put.</li>
<li><b>A glossed word at the column’s end.</b> The label stays inside the column.</li>
<li><b>A Latin name inside an Arabic line.</b> Set in an isolate (<code>bdi</code>); Arabic inside an English note, the same.</li>
<li><b>A repeated name.</b> No second note; only the first mention carries a dot.</li>
<li><b>A word glossed once.</b> Its later occurrences stay plain.</li>
<li><b>Density.</b> At most one glossed word per 60 words of visible text and two notes per screen.</li>
</ul>'''
    crops.append(crop('Rules for the cases that do not draw', rules, '', wide=True))

    body = f'''<main class="board">
<h1>States</h1>
<p class="lede">Each crop is the same page, in one state. Claude’s items are in the second ink; everything grey is the app.</p>
<div class="board-grid">
{''.join(crops)}
</div>
</main>'''
    return doc('Orchard reader, states', body)


# ======================================================================
# index
# ======================================================================
FRAMES = [
    ('01-desktop-en-resumed.html', 'Desktop, English, resumed: the author’s paragraph with the last-read mark, the recap at the break, three glosses, one margin note.'),
    ('02-desktop-en-fresh.html', 'Desktop, English, first visit: the title, the legend, two margin notes, two glosses.'),
    ('03-desktop-en-unfold.html', 'Desktop, English: ¶ 6 unfolded into plain words under itself, and the full gloss open on “sanguine”.'),
    ('04-desktop-ar-fresh.html', 'Desktop, Arabic, right to left: the lane on the left, vowel marks in ink 2, “صرح” open.'),
    ('05-desktop-assist-menu.html', 'Desktop, English: the Assist menu open, with the legend at its top.'),
    ('06-phone-en-resumed.html', 'Phone, English, resumed: the recap at the break, the note as a bottom sheet.'),
    ('07-phone-en-unfold.html', 'Phone, English: ¶ 6 unfolded; the tag at the paragraph’s end now reads Fold.'),
    ('08-phone-ar-unfold.html', 'Phone, Arabic: marks and a label in ¶ 4, ¶ 5 unfolded into plain Arabic.'),
    ('09-phone-en-resumed-dark.html', 'Phone, English, resumed, dark.'),
    ('10-states.html', 'States: Marked, Assist off, unavailable, failures, loading, toasts, collisions, Arabic marks.'),
]


def index():
    li = ''.join(f'<li><a href="{f}"><span class="n">{f.split("-")[0]}</span><span class="c">{E(c).replace("صرح", "<bdi lang=ar>صرح</bdi>")}</span></a></li>' for f, c in FRAMES)
    body = f'''<main class="idx">
<h1>The assistive reader</h1>
<p class="sub">A still, not wired. Two inks: the author in black serif, Claude in blue sans, the app in grey.</p>
<ol>{li}</ol>
</main>
<style>
.idx{{max-width:760px;margin:64px auto;padding-inline:24px}}
.idx h1{{margin:0 0 6px;font:500 40px/1.1 var(--serif);letter-spacing:-0.01em}}
.idx .sub{{margin:0 0 32px;color:var(--grey);font:400 14px/1.5 var(--sans)}}
.idx ol{{list-style:none;margin:0;padding:0}}
.idx li{{border-top:1px solid var(--rule)}}
.idx li:last-child{{border-bottom:1px solid var(--rule)}}
.idx a{{display:flex;gap:20px;padding:14px 0;text-decoration:none;align-items:baseline}}
.idx a:hover .c{{text-decoration:underline;text-underline-offset:4px}}
.idx .n{{flex:none;width:28px;color:var(--grey);font:400 13px/1.4 var(--sans);font-variant-numeric:tabular-nums}}
.idx .c{{font:400 17px/1.4 var(--serif)}}
</style>'''
    return doc('Orchard assistive reader, still', body)


def main():
    OUT.mkdir(exist_ok=True)
    pages = {
        '01-desktop-en-resumed.html': f1(),
        '02-desktop-en-fresh.html': f2(),
        '03-desktop-en-unfold.html': f3(),
        '04-desktop-ar-fresh.html': f4(),
        '05-desktop-assist-menu.html': f2(with_menu=True),
        '06-phone-en-resumed.html': f6(),
        '07-phone-en-unfold.html': f7(),
        '08-phone-ar-unfold.html': f8(),
        '09-phone-en-resumed-dark.html': f6(dark=True, sheet=False),
        '10-states.html': f10(),
        'index.html': index(),
    }
    for name, content in pages.items():
        (OUT / name).write_text(content, encoding='utf-8')
        print('wrote', name, len(content))


if __name__ == '__main__':
    main()
