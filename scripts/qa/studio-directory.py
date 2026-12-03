"""Browser regression for the studio routes and shared navigation."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium', help='Optional Chromium executable')
parser.add_argument('--screenshots', help='Optional existing directory for review captures')
parser.add_argument('--axe', help='Optional filesystem path to axe-core/axe.min.js')
args = parser.parse_args()
base = args.base_url.rstrip('/')
studios = [('Fit Studio', 'fit'), ('Color Studio', 'color'),
           ('Nutrition', 'food'), ('Smart Shopping', 'shop')]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in [(320, 810), (390, 844), (430, 932), (1366, 900)]:
        ctx = browser.new_context(viewport={'width': width, 'height': height},
                                  locale='ko-KR', reduced_motion='reduce')
        page = ctx.new_page()

        def control(name):
            return page.get_by_role('button', name=re.compile(name)).filter(visible=True)

        page.goto(base + '/home')
        expect(page.locator('html')).to_have_attribute('lang', 'ko')
        expect(page.get_by_role('main').filter(visible=True)).to_have_count(1)
        entry = control('^전체 보기$')
        entry.click()
        expect(page).to_have_url(base + '/studios')
        expect(page.get_by_role('heading', name='스튜디오 전체 보기')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if args.screenshots and width in (390, 1366):
            page.screenshot(path=f'{args.screenshots}/studios-{width}.png')
        for name, route in studios:
            tile = control('^' + name + ' ')
            box = tile.bounding_box()
            assert box and box['width'] >= 44 and box['height'] >= 44
            assert box['x'] >= 0 and box['x'] + box['width'] <= width + 1
            tile.click()
            expect(page).to_have_url(base + '/studios/' + route)
            control('^돌아가기$').click()
            expect(page).to_have_url(base + '/studios')

        if width == 1366:
            page.reload()
            expect(page.get_by_role('heading', name='스튜디오 전체 보기')).to_be_visible()
            def keyboard_target(name):
                for _ in range(30):
                    page.keyboard.press('Tab')
                    element = control(name)
                    if element.evaluate('(el) => el === document.activeElement'):
                        focus = element.evaluate("""el => {
                          const style = getComputedStyle(el);
                          return style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 1;
                        }""")
                        assert focus, f'Missing keyboard focus indicator: {name}'
                        return
                raise AssertionError(f'Not keyboard reachable: {name}')

            keyboard_target('^Fit Studio ')
            page.keyboard.press('Enter')
            expect(page).to_have_url(base + '/studios/fit')
            keyboard_target('^돌아가기$')
            page.keyboard.press('Enter')
            expect(page).to_have_url(base + '/studios')

        control('^돌아가기$').click()
        expect(page).to_have_url(base + '/home')
        for name in ('질문', '기록', '내 정보', '홈'):
            tab = page.get_by_role('tab', name=name, exact=True).filter(visible=True)
            tab.click()
            expect(tab).to_have_attribute('aria-selected', 'true')

        if width in (390, 1366):
            control('^처음 시작하기').click()
            expect(page).to_have_url(base + '/start')
            expect(page.get_by_role('heading', name='처음 시작하기')).to_be_visible()
            paths = [
                ('옷 사이즈 비교', '/studios/fit'), ('링크와 메모 담기', '/intelligence/inbox'),
                ('Fit 저장 설정 보기', '/fit-privacy'),
            ]
            for label, route in paths:
                control('^' + label).click()
                expect(page).to_have_url(base + route)
                control('^돌아가기$').click()
                expect(page).to_have_url(base + '/start')
            control('^나만의 기준 적기').click()
            expect(page).to_have_url(base + '/playbook')
            page.goto(base + '/home')
            control('^처음 시작하기').click()
            control('^돌아가기$').click()
            expect(page).to_have_url(base + '/home')
            print(f'PASS {width}px: optional start guide routes to real interactions and can be skipped', flush=True)

        # Cold entry must not depend on Home being in the router history.
        page.goto(base + '/studios')
        expect(page.get_by_role('heading', name='스튜디오 전체 보기')).to_be_visible()
        assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        print(f'PASS {width}px: four studios, return paths, direct entry, four tabs and no viewport overflow', flush=True)
        if width == 1366:
            # Verify the shared Home frosted surface listens for live web changes.
            page.goto(base + '/home')
            hero = page.get_by_text('LIFE INTELLIGENCE', exact=True).locator('..')
            def alpha():
                return hero.evaluate("el => getComputedStyle(el).backgroundColor")
            assert 'rgba(' in alpha(), alpha()
            cdp = ctx.new_cdp_session(page)
            cdp.send('Emulation.setEmulatedMedia', {'features': [
                {'name': 'prefers-reduced-transparency', 'value': 'reduce'},
                {'name': 'prefers-reduced-motion', 'value': 'reduce'},
            ]})
            expect(hero).to_have_css('background-color', 'rgb(255, 255, 255)')
            print('PASS live web reduced transparency changes the frosted Home card to solid', flush=True)
            cdp.send('Emulation.setEmulatedMedia', {'features': [
                {'name': 'prefers-reduced-transparency', 'value': 'no-preference'},
                {'name': 'prefers-reduced-motion', 'value': 'reduce'},
            ]})
            expect(hero).to_have_css('background-color', 'rgba(255, 255, 255, 0.85)')
            page.get_by_role('tab', name='내 정보', exact=True).filter(visible=True).click()
            control('^화면 및 데이터 설정').click()
            assert page.url.endswith('/settings')
            control('^투명도 줄이기$').click()
            control('^돌아가기$').click()
            page.get_by_role('tab', name='홈', exact=True).filter(visible=True).click()
            expect(hero).to_have_css('background-color', 'rgb(255, 255, 255)')
            page.reload()
            expect(hero).to_have_css('background-color', 'rgba(255, 255, 255, 0.85)')
            print('PASS app-level opaque setting follows navigation and resets after reload', flush=True)
        ctx.close()

    if args.axe:
        routes = ('home', 'start', 'settings', 'studios', 'studios/fit', 'studios/color', 'studios/food',
                  'studios/shop', 'agent', 'playbook', 'my', 'experience-log', 'collection', 'intelligence/inbox',
                  'intelligence/rules', 'intelligence/universe', 'intelligence/decision',
                  'intelligence/decision-history')
        results = {}
        for route in routes:
            page = browser.new_page(locale='ko-KR', reduced_motion='reduce')
            page.goto(f'{base}/{route}')
            page.get_by_role('heading').first.wait_for()
            page.add_script_tag(path=args.axe)
            failures = page.evaluate('''async () => (await axe.run()).violations.map(v => [v.id, v.nodes.length])''')
            if failures:
                results[route] = failures
            page.close()
        assert not results, results
        print(f'PASS axe-core: no detected violations on {len(routes)} initial route views', flush=True)
