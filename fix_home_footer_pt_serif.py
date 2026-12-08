#!/usr/bin/env python3
"""Точечная унификация главных заголовков и подвала Nuxt-сайта.
Применяется из корня проекта; не затрагивает остальные страницы и файлы.
"""
from pathlib import Path
import re
import sys

ROOT = Path.cwd()
INDEX = ROOT / 'pages/index.vue'
FOOTER = ROOT / 'components/AppFooter.vue'


def replace_rule(text, filename, selector, css_prop, value):
    """Заменяет первое значение CSS-свойства внутри конкретного CSS-блока."""
    pattern = re.compile(r'(?P<begin>(?<![\w-])' + re.escape(selector) +
                         r'\s*\{[^{}]*?\b' + re.escape(css_prop) +
                         r'\s*:\s*)(?P<value>[^;]+)(?P<end>;)', re.S)
    matches = list(pattern.finditer(text))
    if not matches:
        raise ValueError(f'{filename}: не найдено CSS-свойство {css_prop} для {selector}')
    # Первое вхождение — базовый стиль, второе может быть в @media.
    m = matches[0]
    return text[:m.start('value')] + value + text[m.end('value'):]


def replace_literal_in_rule(text, filename, selector, old, new):
    pattern = re.compile(r'(?<![\w-])' + re.escape(selector) + r'\s*\{[^{}]*\}', re.S)
    matches = list(pattern.finditer(text))
    eligible = [m for m in matches if old in m.group()]
    if len(eligible) != 1:
        if not eligible and any(new in m.group() for m in matches):
            return text
        raise ValueError(f'{filename}: не найдено единственное правило {selector} с {old}')
    m = eligible[0]
    block = m.group()
    return text[:m.start()] + block.replace(old, new, 1) + text[m.end():]


def change_index(data):
    text = data.decode('utf-8')
    text = replace_rule(text, 'pages/index.vue', '.partners-title', 'font-size', 'clamp(2.3rem, 4vw, 3.8rem)')
    text = replace_rule(text, 'pages/index.vue', '.partners-title', 'line-height', '1.1')
    # Мобильный размер у заголовков в CSS задан в двух отдельных блоках.
    mobile = re.compile(r'(@media\s*\(max-width:\s*768px\)\s*\{.*?\.partners-title\s*\{[^{}]*?font-size\s*:\s*)(1\.9rem)(\s*;)', re.S)
    if len(mobile.findall(text)) != 1:
        raise ValueError('pages/index.vue: не найден мобильный размер .partners-title (1.9rem)')
    text = mobile.sub(r'\g<1>2rem\g<3>', text, count=1)
    return text.encode('utf-8')


def change_footer(data):
    text = data.decode('utf-8')
    text = replace_rule(text, 'components/AppFooter.vue', '.footer-heading', 'font-weight', '700')
    text = replace_rule(text, 'components/AppFooter.vue', '.footer-heading', 'font-family', "'PT Serif', Georgia, serif")
    # Цвета и размеры подвала остаются без изменений.
    text = replace_literal_in_rule(text, 'components/AppFooter.vue', '.footer-contact-label',
                                   'Arial, sans-serif', "'PT Serif', Georgia, serif")
    text = replace_literal_in_rule(text, 'components/AppFooter.vue', '.footer-bottom',
                                   'Arial, sans-serif', "'PT Serif', Georgia, serif")
    # В основном блоке ссылок присутствуют два селектора: .footer-links a, .footer-contact-line
    text = replace_literal_in_rule(text, 'components/AppFooter.vue', '.footer-contact-line',
                                   'Arial, sans-serif', "'PT Serif', Georgia, serif")
    return text.encode('utf-8')


def main():
    if not INDEX.is_file() or not FOOTER.is_file():
        sys.exit('Ошибка: запустите скрипт из корня /home/hima/gosniihimanalit')
    before_i, before_f = INDEX.read_bytes(), FOOTER.read_bytes()
    try:
        after_i = change_index(before_i)
        after_f = change_footer(before_f)
    except (ValueError, UnicodeDecodeError) as exc:
        sys.exit('Изменения не применены: ' + str(exc))
    INDEX.write_bytes(after_i)
    FOOTER.write_bytes(after_f)
    print('Готово: pages/index.vue, components/AppFooter.vue')
    print('Размеры заголовков главной унифицированы; подвал использует PT Serif.')
    print('Остальные страницы и production-сборка не изменены.')

if __name__ == '__main__':
    main()
