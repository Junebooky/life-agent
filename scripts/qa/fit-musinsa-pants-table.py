"""Check a public Musinsa pants chart across narrow and regular mobile widths."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

SOURCE = 'https://www.musinsa.com/products/2100521'
PRODUCT = '무신사 스탠다드 우먼즈 니트 라운지 팬츠'
# Unsupplied hip flat width is deliberately kept as an unused extra column.
TABLE = '''사이즈,총장,허리단면,엉덩이단면,허벅지단면,밑위,밑단단면
XS,96,30,-,26.75,29.3,23.5
S,97,32.5,-,28,30,24
M,98,35,-,29.25,30.7,24.5
L,99,37.5,-,30.5,31.4,25'''
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (320, 430):
        ctx = browser.new_context(viewport={'width': width, 'height': 1000}, locale='ko-KR', reduced_motion='reduce')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/fit')
        def button(label):
            return page.get_by_role('button', name=re.compile(label)).filter(visible=True)
        button('^바지$').click()
        readiness = page.get_by_test_id('fit-comparison-readiness')
        expect(readiness).to_contain_text('비교 준비 0/2')
        expect(page.get_by_test_id('fit-visual-overlay')).to_have_count(0)
        readiness.get_by_role('button', name=re.compile('^기준 의류 등록')).click()
        page.get_by_label('기준 의류 이름', exact=True).fill('검증용 바지 기준')
        for label, value in zip(('허리 단면', '허벅지 단면', '밑위', '밑단 단면', '총장'),
                                ('35', '29.25', '30.7', '24.5', '98')):
            page.get_by_label(label, exact=True).fill(value)
        button('^기준 의류 저장$').click()
        expect(readiness).to_contain_text('비교 준비 1/2')
        expect(readiness).to_contain_text('기준 의류 등록됨')
        expect(readiness.get_by_role('button')).to_have_count(1)
        readiness.get_by_role('button', name=re.compile('^상품 사이즈표 등록')).click()
        page.get_by_label('상품 이름', exact=True).fill(PRODUCT)
        page.get_by_label('상품 링크', exact=True).fill(SOURCE)
        page.get_by_label('사이즈표 행', exact=True).fill(TABLE)
        button('^사이즈표 확인$').click()
        expect(page.get_by_test_id('fit-import-preview')).to_contain_text('4개 사이즈')
        expect(page.get_by_test_id('fit-import-preview').get_by_text(
            '허리 단면 37.5cm · 허벅지 단면 30.5cm · 밑위 31.4cm · 밑단 단면 25cm · 총장 99cm')).to_be_visible()
        page.get_by_role('checkbox').click()
        button('^사이즈표 저장하고 분석$').click()
        expect(readiness).to_have_count(0)
        expect(button(r'^M\b')).to_have_attribute('aria-pressed', 'true')
        summary = page.get_by_test_id('fit-size-summary')
        expect(summary).to_contain_text('M · 모든 항목 허용 범위 내')
        expect(page.get_by_text('카드의 숫자는 기준 옷과의 가중 평균 절대 차이예요.')).to_be_visible()
        button(r'^L\b').click()
        expect(page.get_by_test_id('fit-size-choices').get_by_role('button', name=re.compile('^L '))).to_contain_text('범위 밖')
        expect(summary).to_contain_text('L · 1개 항목 허용 범위 초과')
        expect(summary).to_contain_text('허리 단면 +2.5 cm')
        assert '허벅지' not in summary.inner_text()
        expect(summary).to_have_attribute('aria-live', 'polite')
        for index, delta in enumerate(('+2.5 cm', '+1.25 cm', '+0.7 cm', '+0.5 cm', '+1 cm')):
            expect(page.get_by_test_id(f'fit-measure-value-{index}')).to_contain_text(delta)
        plot = page.get_by_test_id('fit-visual-overlay')
        expect(plot.get_by_test_id('fit-construction-detail')).to_have_count(1)
        expect(page.get_by_text(re.compile('봉제선·주머니 모양은 설명용'))).to_be_visible()
        expect(plot.locator('[data-testid^="fit-measure-guide-"]')).to_have_count(5)
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        if args.screenshot and width == 320:
            page.get_by_test_id('fit-size-choices').evaluate("el => { el.scrollIntoView({block:'start'}); const parent = el.parentElement; for (let p = parent; p; p = p.parentElement) if (p.scrollTop > 0) { p.scrollTop -= 58; break; } }")
            page.screenshot(path=args.screenshot)
        focus = page.get_by_test_id('fit-measure-choice-2').get_by_role('button')
        focus.click()
        expect(focus).to_have_attribute('aria-pressed', 'true')
        expect(plot.get_by_test_id('fit-guide-2-focused')).to_have_count(1)
        expect(plot.get_by_test_id('fit-guide-3-muted')).to_have_count(1)
        button('^나란히 보기$').click()
        svgs = page.get_by_test_id('fit-visual-side').locator('svg')
        expect(svgs).to_have_count(2)
        assert svgs.first.get_attribute('viewBox') == svgs.last.get_attribute('viewBox')
        assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
        print(f'PASS {width}px: actual pants table, extra column safely ignored, five guide values, same-scale SVG and viewport', flush=True)
        ctx.close()
