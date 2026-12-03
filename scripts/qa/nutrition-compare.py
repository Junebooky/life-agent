"""Exercise label entry, validation, conversion and stale-result invalidation."""
import argparse
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium', help='Optional Chromium executable')
parser.add_argument('--screenshot', help='Optional output path for a synthetic mobile review capture')
args = parser.parse_args()

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (390, 1366):
        ctx = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/food')
        expect(page.get_by_text('가상 상품을 실제 계산식으로 비교한 예시입니다.')).to_be_visible()
        page.get_by_role('button', name='직접 입력', exact=True).click()
        compare = page.get_by_role('button', name='입력값으로 비교', exact=True)
        compare.click()
        expect(page.get_by_text('상품 1: 상품명을 입력해 주세요.')).to_be_visible()
        page.get_by_role('button', name='한 팩 전체', exact=True).first.click()
        for index, values in enumerate((('검증용 요거트 A', '200', '24', '4', '4000'),
                                        ('검증용 요거트 B', '150', '9', '1', '3000')), start=1):
            for label, value in zip(('상품명', '전체 중량', '단백질', '당류', '한 팩 가격'), values):
                page.get_by_label(f'상품 {index} {label}', exact=True).fill(value)
        if width == 1366:
            page.emulate_media(reduced_motion='no-preference')
        compare.click()
        graphic = page.get_by_test_id('comparison-result-graphic')
        first_track = graphic.locator('svg').first.locator('rect').last
        if width == 1366:
            page.wait_for_function(
                "el => Number(el.getAttribute('width')) > 5 && Number(el.getAttribute('width')) < 235",
                arg=first_track.element_handle(),
            )
        expect(first_track).to_have_attribute('width', '240')
        expect(graphic.locator('svg').last.locator('rect').last).to_have_attribute('width', '180')
        for text in ('100g당 단백질 12.0g', '100g당 당류 2.0g', '1,000원당 단백질 6.0g',
                     '100g당 단백질 9.0g', '100g당 당류 1.0g', '1,000원당 단백질 4.5g'):
            expect(page.get_by_text(text, exact=True)).to_be_visible()
        if width == 390 and args.screenshot:
            page.get_by_role('heading', name='같은 기준으로 비교').evaluate("el => el.scrollIntoView({block: 'start'})")
            page.screenshot(path=args.screenshot)
        page.get_by_role('button', name='100g 기준', exact=True).first.click()
        expect(page.get_by_label('상품 1 단백질', exact=True)).to_have_value('')
        expect(page.get_by_text('100g당 단백질 12.0g', exact=True)).to_have_count(0)
        page.get_by_label('상품 1 단백질', exact=True).fill('100')
        page.get_by_label('상품 1 당류', exact=True).fill('1')
        compare.click()
        expect(page.get_by_text('상품 1: 선택한 기준과 단백질·당류의 g 값을 확인해 주세요.')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.reload()
        page.get_by_role('button', name='직접 입력', exact=True).click()
        expect(page.get_by_label('상품 1 상품명', exact=True)).to_have_value('')
        print(f'PASS {width}px: separate demo and user inputs, unit conversion, invalid values, no stale results or storage', flush=True)
        ctx.close()
