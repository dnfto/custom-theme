# Custom Theme

[English](README.md)

Custom Theme는 다섯 가지 라이트·다크 테마와 글꼴, 색상, 레이아웃 설정을 하나의 플러그인에서 제공해요.

## 테마

- pastel pink light
- pastel blue light / pastel blue dark
- bnw light / bnw dark

**설정 → Custom Theme**에서 라이트·다크 테마를 각각 선택할 수 있습니다. 기본(계열) 테마와 중복되는 CSS 스니펫을 비활성화하면 가장 일관되게 작동합니다. 이 플러그인이 다른 플러그인 또는 테마의 활성화 상태를 자동으로 변경하지는 않습니다.

## 기능

- 본문, UI, 코드, 읽기·편집 모드 및 H1~H6별 글꼴 설정
- 테마 기본값·고정 색상·팔레트·직접 입력을 지원하는 컬러 피커
- 최근 사용한 색상 최대 48개 저장
- 테두리, 배경, 표, 제목, 레이아웃, 데스크톱·모바일 글자 크기 설정

글꼴은 기기에 설치된 폰트를 사용하며, 없는 글꼴은 시스템 대체 글꼴로 표시됩니다. 플러그인은 폰트를 다운로드하거나 사용자 데이터를 외부로 전송하지 않습니다.

## 설치

[릴리스](https://github.com/dnfto/custom-theme/releases)에서 `main.js`, `manifest.json`, `styles.css`를 내려받아 볼트의 `.obsidian/plugins/custom-theme/`에 넣고 커뮤니티 플러그인에서 활성화하세요.

공식 커뮤니티 디렉터리 등록 여부는 별도의 심사 결과에 따라 달라집니다.

## 개발

```sh
npm ci
npm run build
npm test
```

## 라이선스

AnuPpuccin의 GPL-3.0 스타일시트를 바탕으로 개발했습니다. 원작자 AnubisNekhet 및 참고한 Style Settings 프로젝트의 크레디트는 [README](README.md)와 [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES.md)에 기록되어 있습니다.
