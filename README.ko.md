# Custom Theme

[English](README.md)

Custom Theme는 다섯 가지 라이트·다크 테마와 글꼴, 색상, 레이아웃 설정을 하나의 플러그인에서 제공해요.

## 테마

- pastel pink light
- pastel blue light / pastel blue dark
- bnw light / bnw dark

**설정 → Custom Theme**에서 라이트·다크 테마를 각각 선택할 수 있습니다. 기본값은 bnw light/dark 무채색 버전입니다. 각 BNW 테마의 포인트 색상은 독립적으로 켤 수 있으며, 읽기·라이브 프리뷰·소스 모드에서 동일하게 적용됩니다. 기본(계열) 테마와 중복되는 CSS 스니펫을 비활성화하면 가장 일관되게 작동합니다. 이 플러그인이 다른 플러그인 또는 테마의 활성화 상태를 자동으로 변경하지는 않습니다.

모바일 라이트·다크 테마를 따로 선택할 수 있으며, Same as desktop을 선택하면 데스크톱 설정을 사용합니다.

## 기능

- 본문, UI, 코드, 읽기·편집 모드 및 H1~H6별 글꼴 설정
- 테마 기본값·고정 색상·팔레트·직접 입력을 지원하는 컬러 피커
- 최근 사용한 색상 최대 48개 저장
- 테두리, 배경, 표, 제목, 레이아웃, 데스크톱·모바일 글자 크기 설정

기기에 설치된 글꼴을 우선 사용하며, 선택한 글꼴이 기기에 없으면 플러그인의 Obsidian requestUrl API를 통해 jsDelivr(cdn.jsdelivr.net)의 공개 웹폰트를 메모리로 불러옵니다. Fonts에서 자동 로딩을 끌 수 있습니다. CSS에는 외부 URL이 없습니다. Fonts 설정에서 필요한 글꼴만 내려받아 오프라인에서도 사용할 수 있습니다. 폰트 요청 시 IP 주소 등의 일반적인 연결 정보가 CDN에 전달되지만 노트 내용이나 설정은 전송되지 않습니다.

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
