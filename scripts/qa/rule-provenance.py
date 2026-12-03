"""Only the explicitly enabled Decision Studio demo filter counts as an active rule."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
parser.add_argument('--baseline', action='store_true')
args = parser.parse_args()
base = args.base_url.rstrip('/')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 560), (1366, 900)):
        context = browser.new_context(viewport={'width': width, 'height': height}, reduced_motion='reduce')
        page = context.new_page()
        page.goto(base + '/home')

        def button(name):
            return page.get_by_role('button', name=name)

        def back():
            button('돌아가기').click()
            expect(page).to_have_url(base + '/home')

        def universe(count):
            button(re.compile('^My Universe')).click()
            expect(page).to_have_url(base + '/intelligence/universe')
            button('규칙').click()
            expect(page.get_by_text(f'{count}개 · My Rules', exact=True)).to_be_visible()

        def decision():
            button(re.compile('^Decision Studio')).click()
            expect(page).to_have_url(base + '/intelligence/decision')

        def checks():
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if args.axe:
                page.add_script_tag(path=args.axe)
                problems = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)])')
                assert not problems, problems

        if args.baseline:
            universe(2)
            button(re.compile('^My Rules')).click()
            expect(page.get_by_text('2개의 활성 규칙', exact=True)).to_be_visible()
            expect(page.get_by_text(re.compile('명시적인 사용자 선택'))).to_be_visible()
            expect(page.get_by_role('switch')).to_have_count(3)
            print(f'BASELINE {width}x{height}: 2 rules attributed to user with no action; 3 switches, only 1 connected', flush=True)
            continue

        universe(0)
        expect(page.get_by_text('켜 둔 가상 후보 필터', exact=True)).to_be_visible()
        back()
        decision()
        expect(page.get_by_text('착용감 필터 꺼짐', exact=True)).to_be_visible()
        for candidate in 'ABC':
            expect(page.get_by_text(re.compile(rf'^\d\..*후보 {candidate} ·'))).to_be_visible()
        button(re.compile('^My Rules')).click()
        expect(page).to_have_url(base + '/intelligence/rules')
        toggle = page.get_by_role('switch', name='착용감 80점 미만 후보 제외')
        expect(page.get_by_role('switch')).to_have_count(1)
        expect(toggle).not_to_be_checked()
        for label in ('비교할 때 참고할 기준', '의류는 실측을 먼저 확인해요.', '영양성분은 100g 기준으로 비교해요.'):
            expect(page.get_by_text(label, exact=True)).to_be_visible()
        toggle.focus()
        page.keyboard.press('Space')
        expect(toggle).to_be_checked()
        checks()
        if width == 320 and args.screenshot:
            page.screenshot(path=args.screenshot, full_page=False)
        button('돌아가기').click()
        expect(page).to_have_url(base + '/intelligence/decision')
        expect(page.get_by_text('착용감 80점 미만 제외 적용 중', exact=True)).to_be_visible()
        for candidate in 'AC':
            expect(page.get_by_text(re.compile(rf'^\d\..*후보 {candidate} ·'))).to_have_count(0)
        expect(page.get_by_text(re.compile(r'^1\..*후보 B ·'))).to_be_visible()
        back()
        universe(1)
        checks()
        button(re.compile('^My Rules')).click()
        expect(toggle).to_be_checked()
        page.reload()
        expect(toggle).not_to_be_checked()
        print(f'PASS {width}x{height}: zero by default, two read-only guidelines, keyboard demo filter excludes A/C, Universe count and refresh', flush=True)
        context.close()
