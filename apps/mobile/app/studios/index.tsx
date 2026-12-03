import { DetailScreen } from '../../src/DetailScreen';
import { StudioGrid } from '../../src/StudioGrid';

export default function StudioDirectory() {
  return (
    <DetailScreen eyebrow="Studio Directory" title="스튜디오 전체 보기" subtitle="비교하고 싶은 주제를 골라보세요.">
      <StudioGrid/>
    </DetailScreen>
  );
}
