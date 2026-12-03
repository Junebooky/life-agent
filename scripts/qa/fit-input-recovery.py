"""Check that Fit errors point to the field that needs editing on a short viewport."""
import argparse
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
args = parser.parse_args()
source = 'https://www.musinsa.com/products/5849432'
product = '노매뉴얼 NM CROP T-SHIRT - WHITE'
row = 'M,47,52,62.5,23'
warning = '상품 링크는 http:// 또는 https://로 시작해야 해요.'

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 560), (1366, 900)):
        ctx = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = ctx.new_page()
        page.goto(args.base_url.rstrip('/') + '/studios/fit')
        def button(name):
            return page.get_by_role('button', name=name, exact=True)
        def check_field_error(field, message):
            expect(field).to_be_focused()
            expect(field).to_be_in_viewport()
            expect(field).to_have_attribute('aria-invalid', 'true')
            desc = field.get_attribute('aria-describedby')
            expect(page.locator(f'[id="{desc}"]')).to_contain_text(message)

        button('상품').click()
        name = page.get_by_label('상품 이름', exact=True)
        name.fill(product)
        link = page.get_by_label('상품 링크', exact=True)
        link.fill('무신사')
        rows = page.get_by_label('사이즈표 행', exact=True)
        rows.fill('M,47,52')
        button('사이즈표 확인').click()
        check_field_error(rows, '측정 열 이름, 단면 여부')
        name.fill(product + ' · QA')
        expect(rows).to_have_attribute('aria-invalid', 'true')
        name.fill(product)
        rows.fill(row)
        expect(rows).not_to_have_attribute('aria-invalid', 'true')
        button('사이즈표 확인').click()
        confirm = page.get_by_role('checkbox')
        confirm.click()
        button('사이즈표 저장하고 분석').click()
        check_field_error(link, warning)
        error_text = page.get_by_text(warning, exact=True)
        expect(error_text).to_be_in_viewport()
        if args.axe:
            page.add_script_tag(path=args.axe)
            violations = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.html)])')
            assert not violations, violations
        if args.screenshot and width == 320:
            page.screenshot(path=args.screenshot)
        link.fill(source)
        expect(link).not_to_have_attribute('aria-invalid', 'true')
        expect(error_text).to_have_count(0)
        expect(confirm).to_be_checked()
        button('사이즈표 저장하고 분석').click()
        expect(button('상품 원본 페이지 열기')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}x{height}: separate error messages, focus and recovery, preserved valid consent', flush=True)
        ctx.close()
