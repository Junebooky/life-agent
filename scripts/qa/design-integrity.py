"""Actual Expo application design review. No mock pages or user data."""
import argparse
import json
import re
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshots', type=Path)
args = parser.parse_args()
base = args.base_url.rstrip('/')
routes = [
    ('Home', '/home', 'Made for you.'),
    ('Agent', '/agent', '무엇이 궁금하세요?'),
    ('Playbook', '/playbook', '나만의 기준'),
    ('My', '/my', '내 정보'),
    ('Studio Directory', '/studios', '스튜디오 전체 보기'),
    ('Fit Studio', '/studios/fit', 'Find your fit.'),
    ('Nutrition Studio', '/studios/food', 'Better by choice.'),
    ('Experience Log', '/experience-log', '착용 경험'),
    ('Component Playground', '/playground', 'Component playground.'),
]
public_rows = 'Size,Length,Shoulder,Chest Width,Sleeve Length\nM,62.5,47,52,23\nL,64.5,49,54,24\nXL,66.5,51,56,25'
samples = {}

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 810), (390, 844), (430, 932), (1366, 900)):
        page = browser.new_page(viewport={'width': width, 'height': height}, locale='ko-KR', reduced_motion='reduce')
        for i, (name, route, title) in enumerate(routes, start=1):
            page.goto(base + route)
            heading = page.get_by_role('heading', name=title, exact=True).filter(visible=True)
            expect(heading).to_be_visible()
            expect(heading).to_have_css('font-weight', '300')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, route)
            h = heading.bounding_box()
            assert h and h['x'] >= 0 and h['x'] + h['width'] <= width + 1, (width, route, h)
            if name == 'Agent':
                if width == 320:
                    expect(heading).to_have_css('font-size','32px')
                    assert h['height'] <= 41, h
                expect(page.get_by_test_id('agent-orb-stage').locator('svg')).to_be_visible()
                field = page.get_by_label('질문', exact=True)
                expect(field).to_be_visible()
            if name == 'Home':
                for tab in ['홈', '질문', '기록', '내 정보']:
                    expect(page.get_by_role('tab', name=tab, exact=True).filter(visible=True)).to_be_visible()
            if name == 'Component Playground':
                expect(page.get_by_role('heading', name='Typography')).to_have_css('font-weight','300')
                expect(page.get_by_text('가벼운 제목, 또렷한 본문.', exact=True)).to_have_css('font-weight','400')
                expect(page.get_by_text('필요한 곳에만 강조.', exact=True)).to_have_css('font-weight','500')
            if args.axe and width in (320, 1366):
                page.add_script_tag(path=args.axe)
                problems = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)])')
                assert not problems, (name,width,problems)
            if args.screenshots:
                page.screenshot(path=args.screenshots / f'{width}-{i:02d}.png')
        print(f'PASS {width}px: nine actual routes; typography, unchanged tab labels, and no overflow', flush=True)

        page.goto(base + '/studios/fit')
        def button(label): return page.get_by_role('button',name=label,exact=True).filter(visible=True)
        button('상품').click()
        page.get_by_label('상품 이름',exact=True).fill('NOMANUAL NM CROP T-SHIRT - WHITE')
        page.get_by_label('상품 링크',exact=True).fill('https://www.musinsa.com/products/5849432')
        page.get_by_label('사이즈표 행',exact=True).fill(public_rows)
        button('사이즈표 확인').click()
        page.get_by_role('checkbox').filter(visible=True).click()
        button('사이즈표 저장하고 분석').click()
        page.get_by_test_id('fit-size-choices').get_by_text('M',exact=True).click()
        button('두 사이즈 나란히 비교').click()
        button('XL 비교 사이즈').click()
        button('총장 두 사이즈 비교').click()
        result = page.get_by_test_id('fit-pair-measurement')
        expect(result.get_by_text('+4 cm',exact=True)).to_have_css('font-weight','300')
        expect(result.get_by_text('+4 cm',exact=True)).to_have_css('font-size','28px')
        expect(page.get_by_role('heading',name='두 사이즈, 뭐가 다를까요?')).to_have_css('font-weight','300')
        pair = page.get_by_test_id('fit-size-pair-graphic')
        figures = pair.locator('svg')
        expect(figures).to_have_count(2)
        assert figures.nth(0).get_attribute('viewBox') == figures.nth(1).get_attribute('viewBox')
        expect(figures.nth(0)).to_have_attribute('height','156')
        guide = page.get_by_test_id('fit-pair-other').get_by_test_id('fit-guide-2-focused')
        expect(guide.locator('text')).to_have_css('font-weight','500')
        def scale():
            return figures.evaluate_all('xs => xs.map(x => x.getScreenCTM().a)')
        at_156 = scale()
        if args.screenshots:
            pair.screenshot(path=args.screenshots / f'{width}-fit-156.png')
        if width < 500:
            # Preview the rejected geometry on the same rendered SVG, without introducing an app flag.
            figures.evaluate_all("xs => xs.forEach(x => x.setAttribute('height','116'))")
            at_116 = scale()
            if args.screenshots:
                pair.screenshot(path=args.screenshots / f'{width}-fit-116.png')
            figures.evaluate_all("xs => xs.forEach(x => x.setAttribute('height','156'))")
            assert max(at_156) - min(at_156) < 0.01 and max(at_116)-min(at_116) < .01
            samples[width] = {'scale156':round(at_156[0],3),'scale116':round(at_116[0],3)}
        button('XL로 선택 바꾸기').click()
        page.get_by_text('착용 경험 남기기 · XL',exact=True).click()
        for label,value in zip(('어깨','가슴 단면','총장','소매 길이'),('51.5','56','67','25')):
            page.get_by_label(label,exact=True).fill(value)
        page.get_by_label('착용 경험 메모',exact=True).fill('검수용 착용 기록')
        button('실제 착용 경험 저장').click()
        card = page.get_by_role('main').get_by_test_id('fit-experience-card')
        expect(card.get_by_role('heading')).to_have_css('font-weight','300')
        style = lambda: card.get_by_role('heading').evaluate('el => [getComputedStyle(el).fontWeight,getComputedStyle(el).fontSize,getComputedStyle(el).lineHeight]')
        fit_text = style()
        if args.screenshots and width==390:
            card.screenshot(path=args.screenshots/'390-record-fit.png')
        page.get_by_role('button',name=re.compile('^모든 착용 경험 보기')).click()
        expect(page).to_have_url(base + '/experience-log')
        assert style() == fit_text, (width,style(),fit_text)
        if args.screenshots and width==390:
            card.screenshot(path=args.screenshots/'390-record-log.png')
        print(f'PASS {width}px: same-scale Fit and canonical record typography in both locations',flush=True)
        if width in (390, 430):
            page.goto(base + '/studios/fit')
            button('바지').click()
            page.get_by_role('button', name=re.compile('^기준 의류 등록')).click()
            page.get_by_label('기준 의류 이름', exact=True).fill('검증용 바지 기준')
            for name, value in zip(('허리 단면','허벅지 단면','밑위','밑단 단면','총장'),('35','29.25','30.7','24.5','98')):
                page.get_by_label(name, exact=True).fill(value)
            button('기준 의류 저장').click()
            page.get_by_role('button', name=re.compile('^상품 사이즈표 등록')).click()
            page.get_by_label('상품 이름', exact=True).fill('무신사 스탠다드 우먼즈 니트 라운지 팬츠')
            page.get_by_label('상품 링크', exact=True).fill('https://www.musinsa.com/products/2100521')
            page.get_by_label('사이즈표 행', exact=True).fill('사이즈,총장,허리단면,허벅지단면,밑위,밑단단면\nM,98,35,29.25,30.7,24.5\nL,99,37.5,30.5,31.4,25')
            button('사이즈표 확인').click()
            page.get_by_role('checkbox').click()
            button('사이즈표 저장하고 분석').click()
            button('두 사이즈 나란히 비교').click()
            button('총장 두 사이즈 비교').click()
            expect(page.get_by_test_id('fit-pair-measurement')).to_contain_text('+1 cm')
            pants = scale()
            if args.screenshots:
                pair.screenshot(path=args.screenshots / f'{width}-pants-156.png')
            figures.evaluate_all("xs => xs.forEach(x => x.setAttribute('height','116'))")
            compact = scale()
            if args.screenshots:
                pair.screenshot(path=args.screenshots / f'{width}-pants-116.png')
            assert max(pants)-min(pants)<.01 and max(compact)-min(compact)<.01
            assert compact[0]<pants[0], (width,pants,compact)
            samples[width]['pants156']=round(pants[0],3)
            samples[width]['pants116']=round(compact[0],3)
        page.close()

    agent = browser.new_page(viewport={'width':390,'height':844},reduced_motion='no-preference')
    agent.goto(base+'/agent')
    target = agent.get_by_test_id('agent-orb-stage').locator('svg').locator('..').element_handle()
    transform = 'el => new DOMMatrix(getComputedStyle(el).transform).m42'
    agent.wait_for_function('(el) => Math.abs((' + transform + ')(el)) > 0.4',arg=target)
    agent.emulate_media(reduced_motion='reduce')
    agent.wait_for_function('(el) => Math.abs((' + transform + ')(el)) < 0.1',arg=target)
    agent.wait_for_timeout(350)
    assert abs(target.evaluate(transform)) < .1
    agent.get_by_label('질문',exact=True).fill('이 티셔츠 사이즈가 궁금해')
    agent.get_by_role('button',name='맞는 스튜디오 열기',exact=True).click()
    expect(agent).to_have_url(base+'/studios/fit')
    print('PASS Agent Orb moves, pauses under live reduction, and keyword navigation remains intact.',flush=True)

print('Actual same-viewBox scale:', json.dumps(samples), flush=True)
