"""The controls and highlighted SVG are visible together on a short phone viewport."""
import argparse

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
parser.add_argument('--axe')
parser.add_argument('--screenshot')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 320, 'height': 560}, reduced_motion='reduce')
    page.goto(args.base_url.rstrip('/') + '/studios/fit')
    choices = page.get_by_test_id('fit-measure-choices')
    choices.evaluate("el => el.scrollIntoView({block:'start'})")
    plot = page.get_by_test_id('fit-visual-overlay')
    sleeve = choices.get_by_role('button', name='4. 소매 길이 측정선', exact=True)
    expect(plot).to_be_in_viewport(ratio=.9)
    before = plot.bounding_box()
    sleeve.focus()
    page.keyboard.press('Enter')
    expect(sleeve).to_have_attribute('aria-pressed', 'true')
    expect(sleeve).to_be_focused()
    expect(plot.get_by_test_id('fit-guide-3-focused')).to_be_in_viewport()
    expect(plot).to_be_in_viewport(ratio=.9)
    after = plot.bounding_box()
    assert abs(after['y'] - before['y']) < 20, (before, after)
    assert page.evaluate('document.documentElement.scrollWidth === innerWidth')
    if args.axe:
        page.add_script_tag(path=args.axe)
        problems = page.evaluate('async () => (await axe.run()).violations.map(v => v.id)')
        assert not problems, problems
    if args.screenshot:
        page.screenshot(path=args.screenshot)
    page.keyboard.press('Enter')
    expect(sleeve).to_have_attribute('aria-pressed', 'false')
    expect(plot.get_by_test_id('fit-guide-3-normal')).to_have_count(1)
    page.get_by_role('button', name='형태만 보기', exact=True).click()
    expect(choices).to_have_count(0)
    expect(plot.get_by_test_id('fit-guide-3-normal')).to_have_count(0)
    print('PASS 320x560: guide choice and highlight are visible together without an automatic scroll', flush=True)
