"""Verify body comparison using a public retailer chart and a synthetic circumference."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

SOURCE = 'https://www.musinsa.com/products/5849432'
TABLE = '''사이즈,총장,어깨,가슴단면,소매
S,60.5,45,50,22
M,62.5,47,52,23
L,64.5,49,54,24
XL,66.5,51,56,25'''

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (320, 1366):
        ctx = browser.new_context(viewport={'width': width, 'height': 950}, locale='ko-KR',
                                  reduced_motion='reduce' if width == 320 else 'no-preference')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/fit')
        def button(name):
            return page.get_by_role('button', name=name, exact=isinstance(name, str))

        # Verify the empty body flow does not claim manual data has already been entered.
        button('바지').click()
        button('내 신체 치수').click()
        empty = button(re.compile('^상품 사이즈표 등록'))
        expect(empty).to_be_visible()
        expect(page.get_by_text('직접 입력한 사이즈표', exact=True)).to_have_count(0)
        empty.click()
        expect(page.get_by_label('상품 이름', exact=True)).to_be_visible()

        button('티셔츠').click()
        button('상품').click()
        page.get_by_label('상품 이름', exact=True).fill('노매뉴얼 NM CROP T-SHIRT - WHITE')
        page.get_by_label('상품 링크', exact=True).fill(SOURCE)
        page.get_by_label('사이즈표 행', exact=True).fill(TABLE)
        button('사이즈표 확인').click()
        page.get_by_role('checkbox').click()
        button('사이즈표 저장하고 분석').click()
        button('내 신체 치수').click()
        field = page.get_by_label('내 가슴둘레 cm', exact=True)
        field.fill('0')
        button('신체 치수 적용').click()
        expect(page.get_by_text('0보다 크고 300 이하인 cm 값을 입력하세요.')).to_be_visible()
        summary = page.get_by_test_id('body-fit-result')
        expect(summary).to_have_count(0)
        field.fill('108')  # Synthetic test value, never an actual user's measurement.
        button('신체 치수 적용').click()
        expect(summary).to_have_attribute('aria-live', 'polite')
        sizes = page.get_by_test_id('body-fit-size-choices')

        def choose(name):
            control = sizes.get_by_role('button', name=name, exact=True)
            control.focus()
            page.keyboard.press('Enter')
            expect(control).to_have_attribute('aria-pressed', 'true')
            return control

        m = choose('M')
        expect(summary).to_contain_text('M 사이즈')
        expect(summary).to_contain_text('-4 cm')
        choose('L')
        expect(summary).to_contain_text('0 cm')
        xl = choose('XL')
        expect(summary).to_contain_text('+4 cm')
        expect(page.get_by_text('112 cm', exact=True)).to_be_visible()
        expect(m).to_have_attribute('aria-pressed', 'false')
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(x => x.id)')
            assert not problems, problems
        if args.screenshot and width == 320:
            sizes.evaluate("el => el.parentElement.scrollIntoView({block:'start'})")
            page.screenshot(path=args.screenshot)

        if width == 1366:
            candidate = sizes.get_by_role('button', name='M', exact=True)
            candidate.scroll_into_view_if_needed()
            box = candidate.bounding_box()
            assert box and box['width'] >= 44 and box['height'] >= 44
            surface = candidate.locator('> div').first.element_handle()
            for animate in (True, False):
                page.emulate_media(reduced_motion='no-preference' if animate else 'reduce')
                page.mouse.move(box['x']+box['width']/2, box['y']+box['height']/2)
                page.mouse.down()
                if animate:
                    page.wait_for_function("el => new DOMMatrix(getComputedStyle(el).transform).a < .995", arg=surface)
                else:
                    page.wait_for_timeout(240)
                    assert surface.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).a") == 1
                assert candidate.bounding_box() == box
                page.mouse.move(0, 0)
                page.mouse.up()
                page.wait_for_function("el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).a - 1) < .001", arg=surface)
                expect(xl).to_have_attribute('aria-pressed', 'true')

        button(re.compile('^내 가슴둘레 108cm')).click()
        field.fill('105')
        button('치수 수정 취소').click()
        expect(summary).to_contain_text('+4 cm')
        button(re.compile('^내 가슴둘레 108cm')).click()
        field.fill('105')
        button('신체 치수 적용').click()
        expect(summary).to_contain_text('+7 cm')
        button('신체 치수 삭제').click()
        expect(field).to_have_value('')
        expect(summary).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}px: empty source, public chart, synthetic value, 3 results, edit/cancel and delete', flush=True)
        ctx.close()
