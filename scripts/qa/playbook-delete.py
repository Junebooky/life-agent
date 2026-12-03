"""Check that saved notes are distinguishable and deletion requires confirmation."""
import argparse

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe', help='Optional filesystem path to axe-core/axe.min.js')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (320, 1366):
        context = browser.new_context(viewport={'width': width, 'height': 950}, reduced_motion='reduce')
        page = context.new_page()
        page.goto(args.base_url.rstrip('/') + '/home')
        page.get_by_role('tab', name='기록', exact=True).click()
        note = 'QA용 기준: 옷은 총장을 먼저 비교해요.'
        neighbor = 'QA용 기준: 같은 소재끼리 비교해요.'
        field = page.get_by_label('새 생활 지식', exact=True)
        expect(page.get_by_text('아직 기준이 없어요.', exact=True)).to_be_visible()
        expect(page.get_by_role('button', name='기준 추가', exact=True)).to_be_disabled()
        field.fill(neighbor)
        page.get_by_role('button', name='기준 추가', exact=True).click()
        page.get_by_label('새 생활 지식', exact=True).fill(note)
        page.get_by_role('button', name='기준 추가', exact=True).click()
        selected = page.get_by_text(note, exact=True)
        action = page.get_by_role('button', name=f'삭제: {note}', exact=True)
        cancel = page.get_by_role('button', name=f'취소: {note}', exact=True)
        confirm = page.get_by_role('button', name=f'삭제 확인: {note}', exact=True)

        action.focus()
        page.keyboard.press('Enter')
        expect(selected).to_be_visible()
        expect(cancel).to_be_focused()
        expect(page.get_by_text('이 기준을 삭제할까요?', exact=True)).to_be_visible()
        if width == 320 and args.screenshot:
            selected.evaluate("el => el.scrollIntoView({block:'center'})")
            page.screenshot(path=args.screenshot)
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => v.id)')
            assert not problems, problems

        page.keyboard.press('Enter')
        expect(action).to_be_focused()
        expect(selected).to_be_visible()
        expect(confirm).to_have_count(0)
        action.click()
        page.keyboard.press('Tab')
        expect(confirm).to_be_focused()
        page.keyboard.press('Enter')
        expect(selected).to_have_count(0)
        expect(page.get_by_text(neighbor, exact=True)).to_be_visible()
        expect(page.get_by_text('기준을 삭제했어요.', exact=True)).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'PASS {width}px: Playbook target identity, safe keyboard default, cancel and explicit confirm', flush=True)
        context.close()
