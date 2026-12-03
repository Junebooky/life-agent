"""Package the browser-captured M, L and XL comparison as an offline HTML/SVG review."""
import argparse
import json
from copy import deepcopy
from pathlib import Path
from xml.etree import ElementTree as ET

SVG = 'http://www.w3.org/2000/svg'
ET.register_namespace('', SVG)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('capture', type=Path, help='JSON produced by fit-size-pair.py --capture')
parser.add_argument('output', type=Path, help='Existing output directory')
args = parser.parse_args()
source = json.loads(args.capture.read_text(encoding='utf-8'))

def markup(item, prefix, x=None, y=None, previous=None):
    svg = deepcopy(ET.fromstring(source[item]))
    other = ET.fromstring(source[previous]) if previous else None
    if other is not None and svg.get('viewBox') != other.get('viewBox'):
        raise ValueError('The captured figures must share the same geometry scale.')
    starts = {node.get('data-testid'): node.get('d') for node in other.iter()
              if node.get('data-testid') and node.get('d')} if other is not None else {}
    for el in svg.iter():
        for attr, value in list(el.attrib.items()):
            if attr.lower().startswith('on') or value == 'undefined':
                del el.attrib[attr]
        if el.get('id'):
            el.set('id', prefix + '-' + el.get('id'))
        if 'url(#' in el.get('fill', ''):
            el.set('fill', el.get('fill').replace('url(#', 'url(#' + prefix + '-'))
        start = starts.get(el.get('data-testid'))
        end = el.get('d')
        if start and end and start != end:
            anim = ET.SubElement(el, '{' + SVG + '}animate', {
                'attributeName':'d','from':start,'to':end,'begin':'0.5s','dur':'.36s',
                'fill':'freeze','calcMode':'spline','keyTimes':'0;1','keySplines':'.33 1 .67 1',
            })
    svg.set('aria-hidden', 'true')
    if x is not None:
        svg.set('x', str(x))
        svg.set('y', str(y))
        svg.set('width', '214')
        svg.set('height', '160')
    else:
        svg.set('width','100%')
    return ET.tostring(svg, encoding='unicode')

left = markup('left_m','left')
large = markup('right_l','l')
extra = markup('right_xl','xl')
intro = '''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Custom-Me · 두 사이즈 비교</title><style>
*{box-sizing:border-box}
body{background:#f1f1f5;color:#28282e;font:16px/1.5 system-ui,sans-serif;margin:0;padding:clamp(12px,4vw,32px)}
main{max-width:600px;margin:auto;background:#fff;border-radius:24px;padding:clamp(16px,5vw,32px)}
h1{font-size:clamp(25px,5vw,34px);line-height:1.2;letter-spacing:-.035em;margin:.2em 0}
.brand{letter-spacing:.16em;color:#595963;font-size:.75rem}
button{border:0;border-radius:999px;padding:10px 18px;min-width:48px;min-height:44px;background:#f1f1f5;color:inherit;font:inherit}
button[aria-pressed=true],output{background:#e6e4ee}
button:focus-visible{outline:2px solid #454157;outline-offset:3px}
p{margin:.65em 0}.help{font-size:.875rem;color:#595963}
.figures{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;border-radius:18px;background:#f1f1f5;padding:12px;margin:16px 0}
figure{margin:0;text-align:center}figcaption{font-weight:600}.svg svg{display:block;max-width:100%}
output{padding:12px;border-radius:14px;display:block}
output strong{display:block;font-size:1.25em}
a{color:#433954}
</style><main><div class="brand">CUSTOM-ME · FIT STUDIO</div><h1>두 사이즈, 뭐가 다를까요?</h1>
<p class="help">NOMANUAL NM CROP T-SHIRT · 무신사 실측<br>실제 앱에서 확인한 도식을 가져온 오프라인 미리보기예요.</p>
<div aria-label="비교할 사이즈" role="group"><button data-size="L" aria-pressed="true">L</button> <button data-size="XL" aria-pressed="false">XL</button></div>
<div class="figures"><figure><figcaption>M · 기준 후보</figcaption><div class="svg">'''
tail = '''<p class="help">앱과 같은 축척의 평면 도식이에요. 구매나 착용 기록은 이 미리보기에서 실행되지 않아요. <a href="https://www.musinsa.com/products/5849432">무신사 사이즈표 출처</a></p>
</main><script>
const right = document.getElementById('right');
const value = document.getElementById('value');
const sizeLabel = document.getElementById('size');
const sizes = document.querySelectorAll('button[data-size]');
for (const button of sizes) button.addEventListener('click', () => {
  const size = button.dataset.size;
  if (button.getAttribute('aria-pressed') === 'true') return;
  for (const other of sizes) other.setAttribute('aria-pressed', String(other === button));
  right.replaceChildren(document.querySelector('#svg-' + size).content.cloneNode(true));
  sizeLabel.textContent = size + ' · 비교 후보';
  value.innerHTML = size === 'XL' ? '<strong>총장 +4 cm</strong>M 62.5 → XL 66.5 cm' : '<strong>총장 +2 cm</strong>M 62.5 → L 64.5 cm';
});
</script></html>'''
(args.output / 'Custom-Me-Fit-Interactive.html').write_text(
    intro + left + '</div></figure><figure><figcaption id="size">L · 비교 후보</figcaption><div id="right" class="svg">'
    + large + '</div></figure></div><output id="value" aria-live="polite"><strong>총장 +2 cm</strong>M 62.5 → L 64.5 cm</output>'
    + '<template id="svg-L">' + large + '</template><template id="svg-XL">' + extra + '</template>' + tail, encoding='utf-8')

(args.output / 'Custom-Me-Fit-Motion.svg').write_text(
    '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 344" role="img" aria-labelledby="title desc">
<title id="title">Custom-Me: M과 XL 실측 비교</title><desc id="desc">M은 왼쪽에 고정되고 오른쪽 비교 사이즈는 L에서 XL로 바뀝니다. XL은 M보다 총장이 4cm 깁니다.</desc>
<style>.still{display:none}@media(prefers-reduced-motion:reduce){.motion{display:none}.still{display:inline}}</style>
<rect width="480" height="344" rx="26" fill="#f1f1f5"/>
<text x="24" y="30" fill="#53535d" font-family="system-ui,sans-serif" font-size="13">CUSTOM-ME · FIT STUDIO</text>
<text x="24" y="63" fill="#29292e" font-family="system-ui,sans-serif" font-size="24">같은 축척, 다른 사이즈</text>
<text x="24" y="87" fill="#53535d" font-family="system-ui,sans-serif" font-size="13">무신사 실측표 · 실제 앱 도식 재생</text>
<rect x="20" y="102" width="440" height="190" rx="18" fill="white"/>
<text x="127" y="129" text-anchor="middle" fill="#29292e" font-family="system-ui,sans-serif" font-size="15">M</text>
<text x="353" y="129" text-anchor="middle" fill="#29292e" font-family="system-ui,sans-serif" font-size="15">L → XL</text>
'''
    + markup('left_m','motion-m',20,130)
    + '<g class="motion">' + markup('right_xl','motion-xl',246,130,previous='right_l') + '</g>'
    + '<g class="still">' + markup('right_xl','still-xl',246,130) + '</g>'
    + '<text x="24" y="319" fill="#433954" font-family="system-ui,sans-serif" font-size="15">총장 · M 62.5 → XL 66.5 cm (+4 cm)</text></svg>',
    encoding='utf-8')
