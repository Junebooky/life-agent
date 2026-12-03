"""Exercise Fit reset with synthetic records in the real exported app."""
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
            return page.get_by_role('button', name=name, exact=isinstance(name, str)).filter(visible=True)

        def text(name):
            return page.get_by_text(name, exact=True).filter(visible=True)

        def tab(name):
            page.get_by_role('tab', name=name, exact=True).filter(visible=True).click()

        def open_privacy():
            tab('내 정보')
            button(re.compile('^Fit 데이터 저장 및 삭제')).click()
            expect(page).to_have_url(base + '/fit-privacy')

        button(re.compile('^Life Inbox')).click()
        button('생활 메모').click()
        note = 'QA 예시: 공유 기기에는 저장하지 않기'
        page.get_by_label('생활 메모', exact=True).fill(note)
        button('Inbox에 담기').click()
        button('Playbook에 담기').click()
        button('링크').click()
        url = 'https://example.com/qa-fit-reset'
        page.get_by_label('링크', exact=True).fill(url)
        button('Inbox에 담기').click()
        button('의류 사이즈 비교로 보내기').click()
        product = 'QA 예시 티셔츠'
        page.get_by_label('상품 이름', exact=True).fill(product)
        page.get_by_label('사이즈표 행', exact=True).fill('M,46,52,68,22')
        button('사이즈표 확인').click()
        page.get_by_role('checkbox').filter(visible=True).click()
        button('사이즈표 저장하고 분석').click()
        expect(text(product)).to_be_visible()
        button('돌아가기').click()
        button('돌아가기').click()
        button(re.compile('^Decision Studio')).click()
        button('이 선택 기록하기').click()
        expect(button('선택 기록에 저장됨')).to_be_disabled()
        button('돌아가기').click()
        open_privacy()
        button('이 기기에 Fit 기록 저장 허용').click()
        expect(text('이 기기에 저장됨')).to_be_visible()
        launch = button('Fit 기록 삭제')
        launch.focus()
        page.keyboard.press('Enter')
        affirm = button('삭제 확정')
        done = text('저장한 Fit 기록을 삭제했습니다. 예시 데이터로 초기화되었습니다.')
        if args.baseline:
            expect(affirm).to_be_focused()
            page.keyboard.press('Enter')
            expect(done).to_be_visible()
            print(f'BASELINE {width}x{height}: the focused reset launcher becomes confirmation; two Enters erase the opted-in Fit dataset', flush=True)
            continue
        cancel = button('취소')
        expect(cancel).to_be_focused()
        expect(text('기기 저장도 함께 꺼져요. Inbox, Playbook, 선택 기록은 남아요.')).to_be_visible()
        expect(text('기기 저장 켜짐')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)])')
            assert not problems, problems
        if width == 320 and args.screenshot:
            affirm.scroll_into_view_if_needed()
            page.screenshot(path=args.screenshot)
        page.keyboard.press('Enter')
        expect(launch).to_be_focused()
        expect(done).to_have_count(0)
        expect(text('기기 저장 켜짐')).to_be_visible()
        launch.click()
        affirm.click()
        expect(done).to_be_visible()
        expect(text('기기 저장 꺼짐')).to_be_visible()

        button('돌아가기').click()
        button(re.compile('^내 컬렉션')).click()
        button('상품 사이즈표').click()
        expect(text('아직 등록한 상품 사이즈표가 없어요.')).to_be_visible()
        button('돌아가기').click()
        button(re.compile('^Life Inbox')).click()
        expect(text(url)).to_be_visible()
        expect(text(note)).to_be_visible()
        expect(button('의류 사이즈 비교로 보내기')).to_be_visible()
        button('돌아가기').click()
        tab('기록')
        expect(text(note)).to_be_visible()
        tab('내 정보')
        button(re.compile('^선택 기록')).click()
        expect(text('가상 운동화 비교')).to_be_visible()
        button('돌아가기').click()
        open_privacy()
        page.reload()
        expect(text('기기 저장 꺼짐')).to_be_visible()
        expect(button('이 기기에 Fit 기록 저장 허용')).to_be_enabled()
        print(f'PASS {width}x{height}: safe keyboard default; cancel preserves opt-in; explicit reset clears Fit and opt-in on reload; Inbox, Playbook, Decision kept', flush=True)
        context.close()
