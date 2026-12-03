"""Distinguish the visible size from the best match, including out-of-range ties."""
import argparse
import re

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
        page.goto(args.base_url.rstrip('/') + '/studios/fit')
        nearest = page.get_by_test_id('fit-nearest-summary')
        current = page.get_by_test_id('fit-size-summary')
        choices = page.get_by_test_id('fit-size-choices')

        def button(label):
            return page.get_by_role('button', name=label, exact=True)

        def size(label):
            return choices.get_by_role('button', name=re.compile('^'+label+' '))

        nearest.evaluate("el => el.scrollIntoView({block:'start'})")
        expect(nearest).to_contain_text('M · 허용 범위 내')
        expect(size('M')).to_contain_text('가까움')
        size('XL').click()
        expect(nearest).to_be_in_viewport()
        expect(current).to_be_in_viewport()
        expect(current).to_contain_text('지금 보는 사이즈')
        expect(current).to_contain_text('XL ·')
        expect(nearest).to_contain_text('가장 가까운 실측')
        expect(nearest).not_to_contain_text('XL')
        expect(size('XL')).to_have_attribute('aria-pressed', 'true')
        expect(size('M')).to_have_attribute('aria-pressed', 'false')
        if args.screenshot and width == 320:
            page.screenshot(path=args.screenshot)
        size('M').focus()
        page.keyboard.press('Enter')
        expect(size('M')).to_be_focused()
        expect(size('M')).to_have_attribute('aria-pressed', 'true')
        expect(current).to_contain_text('M · 모든 항목 허용 범위 내')

        # Synthetic equivalent M/L rows guarantee a tied score outside tolerance.
        button('상품').click()
        page.get_by_label('상품 이름', exact=True).fill('QA용 동률 후보')
        page.get_by_label('사이즈표 행', exact=True).fill('M,48,62,69,23\nL,48,62,69,23\nXL,48,65,69,23')
        button('사이즈표 확인').click()
        page.get_by_role('checkbox').click()
        button('사이즈표 저장하고 분석').click()
        expect(nearest).to_contain_text('가까운 참고 후보 · 동률')
        expect(nearest).to_contain_text('L / M · 허용 범위 초과')
        expect(nearest).to_contain_text('모든 항목이 허용 범위에 드는 후보는 없어요.')
        for label in ('M','L'):
            expect(size(label)).to_contain_text('참고')
            expect(size(label)).not_to_contain_text('가까움')
        expect(size('XL')).not_to_contain_text('참고')
        size('M').click()
        expect(size('M')).to_have_attribute('aria-pressed', 'true')
        expect(nearest).to_contain_text('L / M · 허용 범위 초과')
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => v.id)')
            assert not problems, problems
        button('상세 비교 및 설정').click()
        expect(page.get_by_text('Fit differences.', exact=True)).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}x{height}: current selection, nearest reference, keyboard return, tie outside tolerance', flush=True)
        ctx.close()
