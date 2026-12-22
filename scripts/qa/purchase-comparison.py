"""Run against the Expo web export. Use synthetic product details only."""
import argparse
import re
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium', default=None)
args = parser.parse_args()
base_url = args.base_url.rstrip('/')


def verify(page):
    screen = page.get_by_role('main').last
    def button(label):
        return page.get_by_role('button', name=label, exact=True).last

    def enter(name, price):
        page.get_by_label('구매 후보 이름', exact=True).last.fill(name)
        amount = page.get_by_label('상품 가격', exact=True).last
        amount.fill('59,00원')
        expect(amount).to_have_attribute('aria-invalid', 'true')
        expect(button('내 판단 기록하기')).to_be_disabled()
        amount.fill(price)
        page.get_by_label('예상 총 유지비', exact=True).last.fill('1,000원')

    def save():
        button('내 판단 기록하기').click()
        expect(button('현재 판단 기록됨')).to_be_disabled()
        page.get_by_role('button', name=re.compile('^선택 기록')).last.click()

    page.goto(base_url+'/studios/shop')
    enter('테스트 셔츠', '59,000원')
    save()
    page.get_by_role('button', name=re.compile('두 번째 상품 추가')).last.click()
    enter('테스트 상의', '39,000원')
    slider = page.get_by_role('slider', name='예상 사용 횟수', exact=True).last
    slider.press('Home')
    for _ in range(3):
        slider.press('ArrowRight')
    expect(slider).to_have_value('20')
    save()
    expect(screen.get_by_text('B가 1회당 약 500원 더 저렴해요.', exact=True)).to_be_visible()
    button('같은 횟수').click()
    expect(screen.get_by_text('A가 1회당 약 500원 더 저렴해요.', exact=True)).to_be_visible()
    page.get_by_role('slider', name='두 상품의 예상 사용 횟수', exact=True).press('Home')
    expect(screen.get_by_text('A가 1회당 약 4,000원 더 저렴해요.', exact=True)).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth+2')
    button('삭제: 테스트 상의').click()
    button('삭제 확인: 테스트 상의').click()
    expect(screen.get_by_text('한 번 쓸 때 얼마일까요?', exact=True)).to_have_count(0)
    button('돌아가기').click()
    expect(button('내 판단 기록하기')).to_be_enabled()
    page.goto(base_url+'/settings')
    # An HTML fallback (even a 200) must never count as a healthy API.
    page.route('**/api/health', lambda route: route.fulfill(content_type='text/html', body='<html/>'))
    button('서버 연결 확인').click()
    expect(screen.get_by_text(re.compile('서버 응답을 확인할 수 없어요'))).to_be_visible()
    page.unroute('**/api/health')
    page.route('**/api/health', lambda route: route.fulfill(json={'service':'life-agent','comparison':True}))
    button('다시 확인').click()
    expect(screen.get_by_text('서버 연결과 예시 계산을 확인했어요.', exact=True)).to_be_visible()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in [(320, 560), (390, 844), (1366, 900)]:
        page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
        verify(page)
        print('PASS', width)
        page.close()
    browser.close()
