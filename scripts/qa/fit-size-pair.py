"""Compare two sizes at the same scale using a retailer's published measurements."""
import argparse
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
args = parser.parse_args()
base = args.base_url.rstrip('/')

table = 'Size,Length,Shoulder,Chest Width,Sleeve Length\nS,60.5,45,50,22\nM,62.5,47,52,23\nL,64.5,49,54,24\nXL,66.5,51,56,25'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 560), (390, 844), (1366, 900)):
        reduced = width == 320
        page = browser.new_page(viewport={'width': width, 'height': height},
                                reduced_motion='reduce' if reduced else 'no-preference')
        page.goto(base + '/studios/fit')

        def button(name):
            return page.get_by_role('button', name=name, exact=True).filter(visible=True)

        def import_table(data):
            button('상품').click()
            page.get_by_label('상품 이름', exact=True).fill('NOMANUAL NM CROP T-SHIRT - WHITE')
            page.get_by_label('상품 링크', exact=True).fill('https://www.musinsa.com/products/5849432')
            page.get_by_label('사이즈표 행', exact=True).fill(data)
            button('사이즈표 확인').click()
            page.get_by_role('checkbox').filter(visible=True).click()
            button('사이즈표 저장하고 분석').click()

        import_table(table)
        grid = page.get_by_test_id('fit-size-choices')
        grid.get_by_text('M', exact=True).click()
        button('두 사이즈 나란히 비교').click()
        left = page.get_by_test_id('fit-pair-current')
        right = page.get_by_test_id('fit-pair-other')
        result = page.get_by_test_id('fit-pair-measurement')
        expect(left).to_contain_text('M')
        expect(right).to_contain_text('L')
        expect(button('M 비교 사이즈')).to_have_count(0)
        expect(result).to_contain_text('M 47 → L 49 cm')
        expect(result).to_contain_text('+2 cm')
        button('총장 두 사이즈 비교').focus()
        page.keyboard.press('Space')
        expect(button('총장 두 사이즈 비교')).to_have_attribute('aria-pressed', 'true')
        expect(result).to_contain_text('M 62.5 → L 64.5 cm')
        for plot in (left, right):
            expect(plot.get_by_test_id('fit-guide-2-focused')).to_have_count(1)
            expect(plot.get_by_test_id('fit-guide-0-muted')).to_have_count(1)
        svg_left, svg_right = left.locator('svg'), right.locator('svg')
        viewbox = svg_left.get_attribute('viewBox')
        assert svg_right.get_attribute('viewBox') == viewbox
        assert abs(svg_left.bounding_box()['width'] - svg_right.bounding_box()['width']) < 1.1
        assert svg_left.locator('path').first.get_attribute('d') == svg_right.locator('path').first.get_attribute('d')
        before = right.get_by_test_id('fit-solid-outline')
        stable = left.get_by_test_id('fit-solid-outline').get_attribute('d')
        original = before.get_attribute('d')
        before.evaluate("""node => {
            window.pairFrames = [];
            new MutationObserver(() => window.pairFrames.push(node.getAttribute('d')))
              .observe(node, {attributeFilter: ['d']});
        }""")
        button('XL 비교 사이즈').click()
        expect(result).to_contain_text('M 62.5 → XL 66.5 cm')
        expect(result).to_contain_text('+4 cm')
        page.wait_for_timeout(500)
        frames = page.evaluate('new Set(window.pairFrames).size')
        assert (frames <= 2 if reduced else frames > 3), frames
        assert before.get_attribute('d') != original
        assert left.get_by_test_id('fit-solid-outline').get_attribute('d') == stable
        assert svg_right.get_attribute('viewBox') == viewbox
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if args.axe:
            page.add_script_tag(path=args.axe)
            problems = page.evaluate('async () => (await axe.run()).violations.map(v => [v.id, v.nodes.map(n => n.target)])')
            assert not problems, problems
        if args.screenshot and width == 390:
            page.get_by_test_id('fit-size-pair').scroll_into_view_if_needed()
            page.screenshot(path=args.screenshot)
        grid.get_by_text('XL', exact=True).click()
        expect(button('XL 비교 사이즈')).to_have_count(0)
        expect(result).to_contain_text('XL 66.5 → L 64.5 cm')
        expect(result).to_contain_text('-2 cm')
        button('기준 옷과 비교로 돌아가기').click()
        expect(page.get_by_test_id('fit-visual-overlay')).to_be_visible()
        import_table(table.splitlines()[0] + '\n' + table.splitlines()[2])
        expect(button('두 사이즈 나란히 비교')).to_have_count(0)
        expect(page.get_by_test_id('fit-visual-overlay')).to_be_visible()
        print(f'PASS {width}x{height}: released table, one/two-size paths, common SVG bounds/grid, focus, keyboard, {frames} outline changes', flush=True)
        page.close()
