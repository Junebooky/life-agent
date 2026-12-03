"""Size-chart regression for a real 8SECONDS long-sleeve shirt.

Musinsa listing: https://www.musinsa.com/products/5376051
Official measurements for the matching item code 455864LY1Q:
https://www.ssfshop.com/8-seconds/GM0025062737558/good
The provided circumference is for the garment. The fixture explicitly divides
only its chest circumference by two; the collar circumference is unchanged.
"""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

SOURCE = 'https://www.musinsa.com/products/5376051'
PRODUCT = '에잇세컨즈 옥스포드 오버핏 셔츠 455864LY1Q'
ORIGINAL = (
    ('S', 42.6, 75, 53.6, 118, 58.6),
    ('M', 43.8, 76.5, 54.8, 123, 59.8),
    ('L', 45, 78, 56, 128, 61),
    ('XL', 46.2, 80, 57.5, 133, 62.2),
    ('XXL', 47.4, 82, 59, 138, 63.4),
)

def merchant_table(flat=False):
    head = ('사이즈', '목둘레', '옷길이', '어깨너비', '가슴단면' if flat else '가슴둘레', '소매길이')
    rows = tuple((label, neck, length, shoulder, chest / 2 if flat else chest, sleeve)
                 for label, neck, length, shoulder, chest, sleeve in ORIGINAL)
    return '\n'.join(','.join(map(str, row)) for row in (head, *rows))

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (320, 1366):
        ctx = browser.new_context(viewport={'width': width, 'height': 1050}, locale='ko-KR',
                                  reduced_motion='reduce' if width == 320 else 'no-preference')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/fit')
        def button(name):
            return page.get_by_role('button', name=name, exact=True)
        button('셔츠').click()
        button('기준 의류').click()
        button('새 기준 의류 등록').click()
        page.get_by_label('기준 의류 이름', exact=True).fill('검증용 셔츠 기준')
        for field, value in zip(('어깨', '가슴 단면', '총장', '소매 길이', '목둘레'),
                                ('54.8', '61.5', '76.5', '59.8', '43.8')):
            page.get_by_label(field, exact=True).fill(value)
        button('기준 의류 저장').click()
        button('상품').click()
        page.get_by_label('상품 이름', exact=True).fill(PRODUCT)
        page.get_by_label('상품 링크', exact=True).fill(SOURCE)
        table = page.get_by_label('사이즈표 행', exact=True)
        table.fill(merchant_table())
        button('사이즈표 확인').click()
        expect(table).to_be_focused()
        expect(page.get_by_text('옷의 가슴둘레라면 2로 나눈 값', exact=False)).to_be_visible()
        expect(button('사이즈표 저장하고 분석')).to_be_disabled()
        table.fill(merchant_table(flat=True))
        button('사이즈표 확인').click()
        preview = page.get_by_test_id('fit-import-preview')
        expect(preview).to_contain_text('5개 사이즈')
        expect(preview).to_contain_text('어깨 57.5cm · 가슴 단면 66.5cm · 총장 80cm · 소매 길이 62.2cm · 목둘레 46.2cm')
        page.get_by_role('checkbox').click()
        button('사이즈표 저장하고 분석').click()
        plot = page.get_by_test_id('fit-visual-overlay')
        detail = plot.get_by_test_id('fit-construction-detail')
        outline = plot.get_by_test_id('fit-solid-outline')
        original = outline.get_attribute('d')
        detail_before = detail.get_attribute('d')
        assert ' a ' in detail_before, 'Missing illustrated shirt buttons'
        detail.evaluate("""el => {
          window.shirtDetailFrames = [];
          new MutationObserver(() => window.shirtDetailFrames.push(el.getAttribute('d')))
              .observe(el, {attributes:true,attributeFilter:['d']});
        }""")
        page.get_by_test_id('fit-size-choices').get_by_role('button', name=re.compile('^XL ')).click()
        expect(outline).not_to_have_attribute('d', original)
        expect(detail).not_to_have_attribute('d', detail_before)
        expect(page.get_by_test_id('fit-measure-value-4')).to_contain_text('+2.4 cm')
        expect(page.get_by_test_id('fit-measure-value-4')).to_contain_text('43.8 → 46.2 cm')
        expect(page.get_by_test_id('fit-measure-value-4')).to_contain_text('수치만 표시')
        expect(page.get_by_test_id('fit-measure-choice-4')).to_have_count(0)
        expect(page.get_by_test_id('fit-size-summary')).to_contain_text('목둘레 +2.4 cm')
        expect(plot.locator('[data-testid^="fit-measure-guide-"]')).to_have_count(4)
        expect(page.get_by_text('칼라·단추·커프스 모양은 설명용', exact=False)).to_be_visible()
        expect(button('상품 원본 페이지 열기')).to_be_visible()
        page.wait_for_timeout(420)
        frames = page.evaluate('new Set(window.shirtDetailFrames).size')
        assert frames <= 2 if width == 320 else frames > 3, frames
        if args.screenshot and width == 320:
            page.get_by_test_id('fit-measure-choices').evaluate("el => el.scrollIntoView({block:'start'})")
            page.screenshot(path=args.screenshot)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}px: real shirt table, chest normalization, collar numeric only, {frames} detail frames', flush=True)
        ctx.close()
