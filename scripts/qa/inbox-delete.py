"""Verify scoped Inbox deletion and keyboard flow in the exported app."""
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
            return page.get_by_role('button', name=name, exact=isinstance(name, str))

        button(re.compile('^Life Inbox')).click()
        url = 'https://example.com/test-shirt'
        note = 'QA 예시: 옷은 총장부터 비교하기'
        page.get_by_label('링크', exact=True).fill(url)
        button('Inbox에 담기').click()
        button('생활 메모').click()
        page.get_by_label('생활 메모', exact=True).fill(note)
        button('Inbox에 담기').click()
        button('Playbook에 담기').click()

        if args.baseline:
            expect(button('삭제')).to_have_count(2)
            button('삭제').first.click()
            expect(page.get_by_text(note, exact=True)).to_have_count(0)
            print(f'BASELINE {width}x{height}: ambiguous Delete buttons and removal after one click', flush=True)
            continue

        target = button('삭제: 메모 ' + note)
        cancel = button('취소: 메모 ' + note)
        yes = button('삭제 확인: 메모 ' + note)
        target.focus()
        page.keyboard.press('Enter')
        expect(cancel).to_be_focused()
        expect(page.get_by_text(note, exact=True)).to_be_visible()
        expect(page.get_by_text('Playbook에 담은 메모는 그대로 남아요.', exact=True)).to_be_visible()
        expect(button('삭제: 링크 ' + url)).to_be_enabled()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)])')
            assert not problems, problems
        if width == 320 and args.screenshot:
            yes.scroll_into_view_if_needed()
            page.screenshot(path=args.screenshot)
        page.keyboard.press('Enter')
        expect(target).to_be_focused()
        expect(page.get_by_text(note, exact=True)).to_be_visible()
        target.click()
        yes.click()
        expect(page.get_by_text(note, exact=True)).to_have_count(0)
        expect(page.get_by_text(url, exact=True)).to_be_visible()
        expect(page.get_by_text('Inbox에서 삭제했어요.', exact=True)).to_be_visible()
        button('돌아가기').click()
        page.get_by_role('tab', name='기록', exact=True).click()
        expect(page.get_by_text(note, exact=True)).to_be_visible()
        print(f'PASS {width}x{height}: particular item label, keyboard Cancel, scoped delete, Playbook copy preserved', flush=True)
        context.close()
