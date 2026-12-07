# Steve Choo — Portfolio

GitHub Pages: https://zinupix-cyber.github.io/healthpro-sprinkle/

## 구조
```
index.html              페이지 뼈대 (마크업)
css/style.css           스타일
js/core.js              캔버스·포인터·테마 공통 + 01 스프링클
js/effects/02~11-*.js   다이나믹 모션 (효과마다 파일 하나, 11 리본)
js/effects/time.js      메뉴에서 빠진 효과 (코드만 보관)
js/app.js               효과 메뉴·스위처·프레임 루프
js/router.js            페이지 이동·언어 전환
js/notes-data.js        노트 내용 (제목·문장·번역·더빙 싱크)
js/note.js              노트 화면 동작
js/visitor.js           방문자 수
audio/note1-ko.mp3      노트 1 한국어 더빙
audio/affirmations-ko.mp3  자기암시 한국어 더빙
audio/*-en.mp3          노트 영어 음성 (AI 음성 Kokoro · af_heart, 직접 녹음 전까지 임시)
```

스크립트는 index.html에 적힌 순서대로 읽히고, core → effects → app 은 같은 최상위 범위를 공유합니다.
