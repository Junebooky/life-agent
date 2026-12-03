"""Mobile nutrition errors focus and describe the relevant input without losing drafts."""
import argparse

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 560), (1366, 900)):
        ctx = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/food')
        page.get_by_role('button', name='직접 입력', exact=True).click()
        compare = page.get_by_role('button', name='입력값으로 비교', exact=True)
        def field(i, label):
            return page.get_by_label(f'상품 {i} {label}', exact=True)
        def error_for(control, text, active=True):
            if active:
                expect(control).to_be_focused()
                expect(control).to_be_in_viewport()
            expect(control).to_have_attribute('aria-invalid', 'true')
            region = page.locator(f'''[id="{control.get_attribute('aria-describedby')}"]''')
            expect(region).to_contain_text(text)
            if active:
                expect(region).to_be_in_viewport()

        compare.click()
        error_for(field(1, '상품명'), '상품명을 입력해 주세요.')
        entries = (('QA용 A', '200', '12', '2', '4000'), ('QA용 B', '150', '9', '1', '2700'))
        for i, values in enumerate(entries, 1):
            for label, value in zip(('상품명', '전체 중량', '단백질', '당류', '한 팩 가격'), values):
                field(i, label).fill(value)
        compare.click()
        graphic = page.get_by_test_id('comparison-result-graphic')
        expect(graphic).to_be_visible()

        sugar = field(1, '당류')
        sugar.fill('101')
        expect(graphic).to_have_count(0)
        compare.click()
        error_for(sugar, '당류는 0 이상, 100g 이하로 입력해 주세요.')
        expect(field(2, '상품명')).to_have_value('QA용 B')
        field(2, '한 팩 가격').fill('2800')
        expect(sugar).to_have_attribute('aria-invalid', 'true')
        sugar.fill('95')
        compare.click()
        error_for(field(1, '단백질'), '단백질과 당류를 합하면 100g을 넘을 수 없어요.')
        error_for(sugar, '단백질과 당류를 합하면 100g을 넘을 수 없어요.', active=False)
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => v.id)')
            assert not problems, problems
        if width == 320 and args.screenshot:
            page.screenshot(path=args.screenshot)
        sugar.fill('2')
        expect(sugar).not_to_have_attribute('aria-invalid', 'true')
        compare.click()
        expect(graphic).to_be_visible()
        expect(field(2, '한 팩 가격')).to_have_value('2800')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}x{height}: focus, field guidance, combined-weight error, preserved other product', flush=True)
        ctx.close()
