"""Check that an already-open app responds to web reduced-motion changes."""
import argparse
import re

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:8756')
parser.add_argument('--chromium', help='Optional Chromium executable')
args = parser.parse_args()

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=args.chromium, args=['--no-sandbox'])
    for start in ('no-preference', 'reduce'):
        context = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion=start)
        page = context.new_page()
        page.goto(args.base_url.rstrip('/') + '/home')
        # The first SVG after the hero title is the decorative orb, before the CTA chevron.
        orb = page.get_by_text('LIFE INTELLIGENCE', exact=True).locator('..').locator('svg').first.locator('..')
        handle = orb.element_handle()
        pos = "el => new DOMMatrix(getComputedStyle(el).transform).m42"
        moving = "el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42) > 0.4"
        stationary = "el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42) < 0.1"
        if start == 'reduce':
            page.wait_for_timeout(500)
            assert abs(orb.evaluate(pos)) < 0.1
            page.emulate_media(reduced_motion='no-preference')
        page.wait_for_function(moving, arg=handle)
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_function(stationary, arg=handle)
        page.wait_for_timeout(500)
        assert abs(orb.evaluate(pos)) < 0.1, 'Ambient animation must remain stopped'
        page.emulate_media(reduced_motion='no-preference')
        page.wait_for_function(moving, arg=handle)
        print(f'PASS: initial {start}; live reduction stops the orb, and opting out restores it', flush=True)
        if start == 'no-preference':
            row = page.get_by_role('button', name=re.compile('^Life Inbox'))
            row.scroll_into_view_if_needed()
            hit = row.bounding_box()
            motion = row.locator('..').element_handle()
            page.mouse.move(hit['x'] + hit['width'] / 2, hit['y'] + hit['height'] / 2)
            page.mouse.down()
            page.wait_for_function("el => new DOMMatrix(getComputedStyle(el).transform).a < 0.995", arg=motion)
            page.emulate_media(reduced_motion='reduce')
            page.wait_for_function("el => new DOMMatrix(getComputedStyle(el).transform).a === 1", arg=motion)
            page.mouse.move(0, 0)
            page.mouse.up()
            print('PASS: a shared row responds smoothly to press and snaps to rest on reduced motion', flush=True)
        context.close()
