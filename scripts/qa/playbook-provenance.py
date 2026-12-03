"""New sessions have no personal notes; Inbox and Playbook share only saved notes."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--screenshot')
args = parser.parse_args()
base = args.base_url.rstrip('/')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width in (320, 1366):
        context = browser.new_context(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
        page = context.new_page()
        page.goto(base + '/home')

        def button(label):
            return page.get_by_role('button', name=label)

        def universe(expected):
            button(re.compile('^My Universe')).click()
            expect(page).to_have_url(base + '/intelligence/universe')
            # Both navigation segments live inside the real app, so state is not reset.
            button('지식').click()
            expect(page.get_by_text(f'{expected}개 · My Playbook', exact=True)).to_be_visible()
            button('돌아가기').click()
            expect(page).to_have_url(base + '/home')

        universe(0)
        page.get_by_role('tab', name='기록', exact=True).click()
        expect(page.get_by_text('아직 기준이 없어요.', exact=True)).to_be_visible()
        if width == 320 and args.screenshot:
            page.screenshot(path=args.screenshot)
        demo = '사이즈보다 실측을 비교한다.'
        expect(page.get_by_text(demo, exact=True)).to_have_count(0)
        page.get_by_role('tab', name='홈', exact=True).click()
        button(re.compile('^Life Inbox')).click()
        expect(page).to_have_url(base + '/intelligence/inbox')
        button('생활 메모').click()
        page.get_by_label('생활 메모', exact=True).fill(demo)
        button('Inbox에 담기').click()
        expect(button('Playbook에 담기')).to_be_enabled()
        button('Playbook에 담기').click()
        expect(button('Playbook에 담김')).to_be_disabled()
        button('돌아가기').click()
        universe(1)
        page.get_by_role('tab', name='기록', exact=True).click()
        expect(page.get_by_text(demo, exact=True)).to_be_visible()
        field = page.get_by_label('새 생활 지식', exact=True)
        field.fill(demo)
        button('기준 추가').click()
        expect(page.get_by_text('이미 추가한 기준이에요.', exact=True)).to_be_visible()
        expect(field).to_have_value(demo)
        field.fill('QA용 기준: 총장부터 확인한다.')
        button('기준 추가').click()
        expect(page.get_by_text('기준을 추가했어요.', exact=True)).to_be_visible()
        expect(field).to_have_value('')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.reload()
        expect(page.get_by_text('아직 기준이 없어요.', exact=True)).to_be_visible()
        print(f'PASS {width}px: clean start, Inbox transfer, Universe count, duplicate and session reset', flush=True)
        context.close()
