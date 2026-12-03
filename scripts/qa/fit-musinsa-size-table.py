"""Enter a published garment's dimensions through the production Fit UI."""
import argparse
import re
import xml.etree.ElementTree as ET
from copy import deepcopy
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

SOURCE = 'https://www.musinsa.com/products/5849432'
PRODUCT = 'NOMANUAL NM CROP T-SHIRT - WHITE'
# Published order: length, shoulder, chest (flat width), sleeve, all in cm.
# The brand and Musinsa product listing agree; header names are normalized explicitly.
TABLE = 'Size,Length,Shoulder,Chest Width,Sleeve Length\nS,60.5,45,50,22\nM,62.5,47,52,23\nL,64.5,49,54,24\nXL,66.5,51,56,25'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--screenshots', help='Existing directory for actual app review images')
parser.add_argument('--svg-preview', help='Optional offline animation replay from the actual before/after SVG')
args = parser.parse_args()
base = args.base_url.rstrip('/')

SVG = 'http://www.w3.org/2000/svg'
ET.register_namespace('', SVG)

def save_replay(before, after, output):
    """Turn the verified app paths into an offline, no-script review replay."""
    initial = ET.fromstring(before)
    final = ET.fromstring(after)
    original = {el.get('data-testid'): el.get('d') for el in initial.iter() if el.get('d') and el.get('data-testid')}
    replay = deepcopy(final)
    for el in replay.iter():
        previous = original.get(el.get('data-testid'))
        current = el.get('d')
        if previous and current and previous != current:
            el.set('d', previous)
            ET.SubElement(el, '{' + SVG + '}animate', {
                'attributeName': 'd', 'from': previous, 'to': current, 'begin': '0.35s', 'dur': '0.35s',
                'fill': 'freeze', 'calcMode': 'spline', 'keyTimes': '0;1',
                'keySplines': '.3333 1 .6667 1',
            })
    for tree, name in ((replay, 'motion'), (final, 'still')):
        tree.set('class', name)
        tree.set('x', '24')
        tree.set('y', '96')
        tree.set('width', '432')
        tree.set('height', '250')
        for el in tree.iter():
            for attr, value in list(el.attrib.items()):
                if attr.lower().startswith('on') or value == 'undefined':
                    del el.attrib[attr]
            if el.get('id'):
                el.set('id', name + '-' + el.get('id'))
            if 'url(#' in el.get('fill', ''):
                el.set('fill', el.get('fill').replace('url(#', 'url(#' + name + '-'))
    static = ET.tostring(final, encoding='unicode')
    animated = ET.tostring(replay, encoding='unicode')
    Path(output).write_text((
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 406" role="img" aria-labelledby="title desc">'
        '<title id="title">NOMANUAL Crop T-Shirt · M에서 XL로 비교</title>'
        '<desc id="desc">무신사 공개 실측을 입력한 Custom-Me 평면 SVG의 움직임을 재현합니다.</desc>'
        '<style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style>'
        '<rect width="480" height="406" rx="26" fill="#F2F2F5"/>'
        '<text x="24" y="34" fill="#64646E" font-family="system-ui,sans-serif" font-size="13">CUSTOM-ME · FIT MOTION</text>'
        '<text x="24" y="68" fill="#28282E" font-family="system-ui,sans-serif" font-size="22">NOMANUAL · M → XL</text>'
        '<text x="24" y="88" fill="#64646E" font-family="system-ui,sans-serif" font-size="12">무신사 실측 · 실제 앱 도식 재현</text>'
        + animated + static +
        '<text x="24" y="376" fill="#534861" font-family="system-ui,sans-serif" font-size="14">XL vs 검증 기준: 어깨 +4 · 가슴 +4 · 총장 +3.5 · 소매 +2 cm</text>'
        '</svg>'
    ), encoding='utf-8')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (390, 1366):
        ctx = browser.new_context(viewport={'width': width, 'height': 1000}, locale='ko-KR',
                                  reduced_motion='reduce' if width == 390 else 'no-preference')
        page = ctx.new_page()
        page.goto(base + '/studios/fit')

        def button(name):
            return page.get_by_role('button', name=re.compile(name)).filter(visible=True)

        def val(i, text):
            expect(page.get_by_test_id(f'fit-measure-value-{i}')).to_contain_text(text)

        button('^기준 의류$').click()
        button('^새 기준 의류 등록$').click()
        page.get_by_label('기준 의류 이름', exact=True).fill('검증용 기준 티셔츠')
        for label, value in zip(('어깨', '가슴 단면', '총장', '소매 길이'), ('47', '52', '63', '23')):
            page.get_by_label(label, exact=True).fill(value)
        button('^기준 의류 저장$').click()
        button('^상품$').click()
        page.get_by_label('상품 이름', exact=True).fill(PRODUCT)
        page.get_by_label('상품 링크', exact=True).fill(SOURCE)
        rows = page.get_by_label('사이즈표 행', exact=True)
        rows.fill(TABLE.replace('Chest Width', 'Chest'))
        button('^사이즈표 확인$').click()
        expect(page.get_by_text('측정 열 이름, 단면 여부, 행 개수와 숫자를 확인하세요.', exact=True)).to_be_visible()
        expect(button('^사이즈표 저장하고 분석$')).to_be_disabled()
        expect(page.get_by_text(re.compile('가슴 열이 둘레인지 단면인지'))).to_be_visible()
        rows.fill(TABLE)
        button('^사이즈표 확인$').click()
        expect(page.get_by_text('어깨 45cm · 가슴 단면 50cm · 총장 60.5cm · 소매 길이 22cm', exact=True)).to_be_visible()
        expect(button('^사이즈표 저장하고 분석$')).to_be_disabled()
        preview = page.get_by_test_id('fit-import-preview')
        expect(preview).to_contain_text('4개 사이즈')
        page.get_by_role('checkbox').click()
        button('^inch$').click()
        expect(preview).to_have_count(0)
        expect(button('^사이즈표 저장하고 분석$')).to_be_disabled()
        button('^cm$').click()
        button('^사이즈표 확인$').click()
        expect(button('^사이즈표 저장하고 분석$')).to_be_disabled()
        page.get_by_role('checkbox').click()
        button('^사이즈표 저장하고 분석$').click()
        expect(page.get_by_text('기준: 검증용 기준 티셔츠 · 상품: ' + PRODUCT, exact=True)).to_be_visible()
        expect(page.get_by_text('M · 허용 범위 내', exact=True)).to_be_visible()
        names = page.get_by_test_id('fit-size-choices').get_by_role('button').all_inner_texts()
        assert [text.splitlines()[0] for text in names] == ['S', 'M', 'L', 'XL'],names
        expect(button(r'^M\b')).to_have_attribute('aria-pressed', 'true')
        val(2, '-0.5 cm')
        plot = page.get_by_test_id('fit-visual-overlay')
        candidate = plot.get_by_test_id('fit-solid-outline')
        reference = plot.get_by_test_id('fit-reference-outline')
        guide = plot.get_by_test_id('fit-measure-guide-0')
        expect(plot.get_by_test_id('fit-construction-detail')).to_have_count(1)
        ref_d, before, before_guide = reference.get_attribute('d'), candidate.get_attribute('d'), guide.get_attribute('d')
        assert before and before_guide and ref_d
        bounds = plot.locator('svg').get_attribute('viewBox')
        observer = """el => {
          const values = [];
          const watcher = new MutationObserver(() => values.push(el.getAttribute('d')));
          watcher.observe(el, { attributes: true, attributeFilter: ['d'] });
          window.fitMotionSamples = values;
        }"""
        candidate.evaluate(observer)
        before_svg = plot.locator('svg').evaluate('el => new XMLSerializer().serializeToString(el)')
        button(r'^XL\b').click()
        summary = page.get_by_test_id('fit-size-summary')
        expect(summary).to_contain_text('XL · 3개 항목 허용 범위 초과')
        expect(summary).to_contain_text('어깨 +4 cm · 가슴 단면 +4 cm · 총장 +3.5 cm')
        assert '소매' not in summary.inner_text(), 'Exactly +2 cm is not outside the limit'
        val(0, '+4 cm')
        val(1, '+4 cm')
        val(2, '+3.5 cm')
        val(3, '+2 cm')
        expect(candidate).not_to_have_attribute('d', before)
        expect(guide).not_to_have_attribute('d', before_guide)
        page.wait_for_timeout(440)
        expect(reference).to_have_attribute('d', ref_d)
        expect(plot.locator('svg')).to_have_attribute('viewBox', bounds)
        samples = page.evaluate('new Set(window.fitMotionSamples).size')
        if width == 1366:
            assert samples > 3, f'No contour interpolation samples: {samples}'
            if args.svg_preview:
                after_svg = plot.locator('svg').evaluate('el => new XMLSerializer().serializeToString(el)')
                save_replay(before_svg, after_svg, args.svg_preview)
        else:
            assert samples <= 2, f'Reduced motion unexpectedly interpolated: {samples}'
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        focus = page.get_by_test_id('fit-measure-choice-0').get_by_role('button')
        focus.click()
        expect(focus).to_have_attribute('aria-pressed', 'true')
        expect(plot.get_by_test_id('fit-guide-0-focused')).to_have_count(1)
        expect(plot.get_by_test_id('fit-guide-1-muted')).to_have_count(1)
        expect(page.get_by_text('강조: 어깨 · 다시 누르면 전체 표시', exact=True)).to_be_visible()
        if args.screenshots and width == 390:
            button('^겹쳐 보기$').evaluate("el => el.scrollIntoView({block:'start'})")
            page.screenshot(path=args.screenshots + '/Custom-Me-Fit-Shoulder-Focus.png')
        button('^나란히 보기$').click()
        views = page.get_by_test_id('fit-visual-side').locator('svg')
        expect(views).to_have_count(2)
        expect(views.nth(0)).to_have_attribute('viewBox', bounds)
        expect(views.nth(1)).to_have_attribute('viewBox', bounds)
        expect(page.get_by_test_id('fit-visual-side').get_by_test_id('fit-guide-0-focused')).to_have_count(2)
        focus.focus()
        page.keyboard.press('Enter')
        expect(focus).to_have_attribute('aria-pressed', 'false')
        expect(page.get_by_test_id('fit-visual-side').get_by_test_id('fit-guide-0-normal')).to_have_count(1)
        button('^형태만 보기$').click()
        expect(page.get_by_test_id('fit-measure-guide-0')).to_have_count(0)
        expect(page.get_by_test_id('fit-measure-value-0')).to_have_count(0)
        button('^상품$').click()
        expect(page.get_by_label('상품 링크', exact=True)).to_have_value(SOURCE)
        if width == 390:
            button('^Fit 데이터 저장 및 삭제').click()
            button('^이 기기에 Fit 기록 저장 허용$').click()
            expect(page.get_by_text('이 기기에 저장됨', exact=True).filter(visible=True)).to_be_visible()
            page.goto(base + '/studios/fit')
            expect(page.get_by_text('기준: 검증용 기준 티셔츠 · 상품: ' + PRODUCT, exact=True)).to_be_visible()
        if width == 1366:
            # Reopening must choose the computed closest size, not a hard-coded M.
            button('^기준 의류$').click()
            button('^새 기준 의류 등록$').click()
            page.get_by_label('기준 의류 이름', exact=True).fill('검증용 L 치수 기준')
            for label, value in zip(('어깨', '가슴 단면', '총장', '소매 길이'), ('49', '54', '64.5', '24')):
                page.get_by_label(label, exact=True).fill(value)
            button('^기준 의류 저장$').click()
            button('^Fit 데이터 저장 및 삭제').click()
            button('^이 기기에 Fit 기록 저장 허용$').click()
            expect(page.get_by_text('이 기기에 저장됨', exact=True).filter(visible=True)).to_be_visible()
            page.goto(base + '/studios/fit')
            expect(button(r'^L\b')).to_have_attribute('aria-pressed', 'true')
            val(2, '0 cm')
        print(f'PASS {width}px: live merchant table, explicit consent, normalized values, limits, source, common scale, {samples} contour updates', flush=True)
        ctx.close()
