"""Compare two sizes at the same scale using a retailer's published measurements."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
parser.add_argument('--capture', help='Path for actual browser SVG states and measurement labels')
parser.add_argument('--experience-screenshot')
parser.add_argument('--check-type-review', action='store_true')
parser.add_argument('--review-crops', type=Path, help='Existing directory for 390px comparison and record crops')
args = parser.parse_args()
base = args.base_url.rstrip('/')

table = 'Size,Length,Shoulder,Chest Width,Sleeve Length\nS,60.5,45,50,22\nM,62.5,47,52,23\nL,64.5,49,54,24\nXL,66.5,51,56,25'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for width, height in ((320, 560), (390, 844), (430, 932), (1366, 900)):
        reduced = width == 320
        page = browser.new_page(viewport={'width': width, 'height': height},
                                reduced_motion='reduce' if reduced else 'no-preference')
        page.goto(base + '/studios/fit')

        def button(name):
            return page.get_by_role('button', name=name, exact=True).filter(visible=True)

        def check_large_text(scope):
            # Temporary 200% local font scaling; emulate wrapping without agent CSS leaking into later actions.
            overflow = scope.evaluate('''root => {
                const leaves = [...root.querySelectorAll('div,span,[role=heading]')].filter(node =>
                    node.childElementCount === 0 && node.textContent.trim() && !node.closest('svg'));
                const originals = leaves.map(element => [element, element.style.cssText, getComputedStyle(element).fontSize, getComputedStyle(element).lineHeight]);
                try {
                    for (const [element, , font, line] of originals) {
                        element.style.fontSize = parseFloat(font) * 2 + 'px';
                        element.style.lineHeight = parseFloat(line) * 2 + 'px';
                    }
                    return leaves.filter(node => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 2)
                      .map(node => node.textContent.trim());
                } finally {
                    for (const [element, style] of originals) element.style.cssText = style;
                }
            }''')
            assert not overflow, overflow

        def import_table(data):
            button('상품').click()
            page.get_by_label('상품 이름', exact=True).fill('NOMANUAL NM CROP T-SHIRT - WHITE')
            page.get_by_label('상품 링크', exact=True).fill('https://www.musinsa.com/products/5849432')
            page.get_by_label('사이즈표 행', exact=True).fill(data)
            button('사이즈표 확인').click()
            page.get_by_role('checkbox').filter(visible=True).click()
            button('사이즈표 저장하고 분석').click()

        expect(page.get_by_text('착용 경험 남기기', exact=False)).to_have_count(0)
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
        serialize = lambda svg: svg.evaluate('el => new XMLSerializer().serializeToString(el)')
        l_svg = serialize(svg_right) if args.capture and width == 390 else None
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
        if args.check_type_review:
            scope = page.get_by_test_id('fit-size-pair')
            expect(scope.get_by_role('heading')).to_have_css('font-size', '22px')
            expect(result.get_by_text('+4 cm', exact=True)).to_have_css('font-size', '28px')
            expect(button('XL 비교 사이즈')).to_have_css('cursor', 'pointer')
            assert button('XL 비교 사이즈').bounding_box()['height'] >= 44
            if width == 320:
                check_large_text(scope)
        if args.capture and width == 390:
            Path(args.capture).write_text(json.dumps({
                'left_m': serialize(svg_left), 'right_l': l_svg, 'right_xl': serialize(svg_right),
            }),encoding='utf-8')
        if args.screenshot and width == 390:
            page.get_by_test_id('fit-size-pair').scroll_into_view_if_needed()
            page.screenshot(path=args.screenshot)
        if args.review_crops and width == 390:
            page.get_by_test_id('fit-size-pair').screenshot(path=args.review_crops / 'pair.png', animations='disabled')
        button('XL로 선택 바꾸기').click()
        expect(button('XL 비교 사이즈')).to_have_count(0)
        expect(result).to_contain_text('XL 66.5 → M 62.5 cm')
        expect(result).to_contain_text('-4 cm')
        record = page.get_by_text('착용 경험 남기기 · XL', exact=True)
        record.click()
        expect(page.get_by_text('NOMANUAL NM CROP T-SHIRT - WHITE · XL', exact=True)).to_be_visible()
        for field in ('어깨', '가슴 단면', '총장', '소매 길이'):
            expect(page.get_by_label(field, exact=True)).to_have_value('')
        button('기록 취소').click()
        expect(page.get_by_label('착용 경험 메모', exact=True)).to_have_count(0)
        expect(button('구매 후 착용 경험 기록 · XL')).to_be_visible()
        expect(page.get_by_text('아직 착용 기록이 없어요.', exact=True)).to_be_visible()
        button('분석').click()
        record.click()
        for field, value in zip(('어깨', '가슴 단면', '총장', '소매 길이'), ('51.5', '56', '67', '25')):
            page.get_by_label(field, exact=True).fill(value)
        note = '검수용 착용 메모 · 실제 사용자의 측정값 아님'
        page.get_by_label('착용 경험 메모', exact=True).fill(note)
        button('실제 착용 경험 저장').click()
        expect(page.get_by_text(note, exact=True)).to_be_visible()
        if args.check_type_review:
            card = page.get_by_test_id('fit-experience-review-card')
            expect(card.get_by_role('heading')).to_have_css('font-size', '19px')
            expect(card.get_by_text(note, exact=True)).to_have_css('line-height', '22px')
            assert button('경험 삭제').bounding_box()['height'] >= 44
            if width == 320:
                check_large_text(card)
        if args.experience_screenshot and width == 390:
            page.get_by_text(note, exact=True).scroll_into_view_if_needed()
            page.screenshot(path=args.experience_screenshot)
        if args.review_crops and width == 390:
            card = page.get_by_test_id('fit-experience-review-card')
            if not card.count():
                card = page.get_by_text(note, exact=True).locator('..')
            card.screenshot(path=args.review_crops / 'record.png', animations='disabled')
        button('이 실측을 기준 의류로 추가').click()
        button('기준 의류').click()
        expect(button('현재 기준 의류')).to_be_disabled()
        expect(page.get_by_text('NOMANUAL NM CROP T-SHIRT - WHITE XL', exact=True)).to_be_visible()
        expect(page.get_by_text('어깨 51.5cm · 가슴 단면 56cm · 총장 67cm · 소매 길이 25cm', exact=True)).to_be_visible()
        button('분석').click()
        button('기준 옷과 비교로 돌아가기').click()
        expect(page.get_by_test_id('fit-visual-overlay')).to_be_visible()
        import_table(table.splitlines()[0] + '\n' + table.splitlines()[2])
        expect(button('두 사이즈 나란히 비교')).to_have_count(0)
        expect(page.get_by_test_id('fit-visual-overlay')).to_be_visible()
        print(f'PASS {width}x{height}: released table, one/two-size paths, common SVG bounds/grid, focus, keyboard, {frames} outline changes; explicit XL selection and synthetic experience → reference', flush=True)
        page.close()
