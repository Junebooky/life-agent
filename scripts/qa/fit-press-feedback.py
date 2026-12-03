"""Validate shared press motion without shrinking hits or losing keyboard selection."""
import argparse
import re

from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium')
args = parser.parse_args()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    context = browser.new_context(viewport={'width': 390, 'height': 900}, reduced_motion='no-preference')
    page = context.new_page()
    page.goto(args.base_url.rstrip('/') + '/studios')

    def button(pattern):
        return page.get_by_role('button', name=re.compile(pattern)).filter(visible=True)

    def press_and_cancel(control, *, motion=True):
        control.scroll_into_view_if_needed()
        box = control.bounding_box()
        assert box and box['width'] >= 44 and box['height'] >= 44, box
        surface = control.locator('> div').first.element_handle()
        page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        page.mouse.down()
        if motion:
            page.wait_for_function("el => new DOMMatrix(getComputedStyle(el).transform).a < .995", arg=surface)
        else:
            page.wait_for_timeout(220)
            assert surface.evaluate("el => new DOMMatrix(getComputedStyle(el).transform).a") == 1
        assert control.bounding_box() == box, 'The touch target must not scale with the painted surface'
        page.mouse.move(0, 0)
        page.mouse.up()
        page.wait_for_function("el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).a - 1) < .001", arg=surface)

    tile = button('^Fit Studio ')
    press_and_cancel(tile)
    expect(page).to_have_url(re.compile('/studios$'))
    tile.focus()
    expect(tile).to_be_focused()
    page.keyboard.press('Enter')
    expect(page).to_have_url(re.compile('/studios/fit$'))
    size = button(r'^XL\b')
    press_and_cancel(size)
    size.focus()
    page.keyboard.press('Enter')
    expect(size).to_have_attribute('aria-pressed', 'true')
    segment = button('^나란히 보기$')
    press_and_cancel(segment)
    segment.click()
    expect(segment).to_have_attribute('aria-pressed', 'true')
    expect(page.get_by_test_id('fit-visual-side')).to_be_visible()
    page.emulate_media(reduced_motion='reduce')
    press_and_cancel(button('^겹쳐 보기$'), motion=False)
    print('PASS studio cards, Fit sizes and segments: smooth press, fixed target, keyboard selection and reduced motion', flush=True)
