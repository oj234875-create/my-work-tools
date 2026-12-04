# 📚 나의 독서 기록

Google 시트를 데이터베이스로, Google Apps Script를 서버로 사용하는 독서 기록 웹 앱입니다.

## 🔗 링크

| 구분 | 주소 |
|---|---|
| 🌐 페이지 URL | [https://oj234875.github.io/reading-log/](https://oj234875-create.github.io/my-work-tools/) |
| 📁 저장소 URL | [https://github.com/oj234875/reading-log](https://github.com/oj234875-create/my-work-tools) |
| 📖 독서 기록 앱 | (https://script.google.com/macros/s/AKfycbwJC16KyW7mK-K_4jsIgdvpiGzh5YaFaEu_sCW6kY-xpBv5IN1JYZxmxeaLnzOV7Hjt/exec) |

## ✨ 기능

- 새 도서 추가 : 책 제목, 저자, 간단한 줄거리, 감상문, 별점(0.5점 단위)
- 독서 기록 목록 보기 → 책을 누르면 상세 내용 보기
- 기록 삭제 (확인 창을 거쳐 삭제)
- 메인 화면 하단 독서 통계 : 읽은 책 수, 평균 별점

## 📁 파일 구성

```
reading-log/
├── index.html            ← GitHub Pages 안내 페이지 (링크 모음)
├── README.md             ← 이 설명서
└── apps-script/
    ├── Code.gs           ← 서버 코드 (저장·목록·통계·삭제)
    └── Index.html        ← 독서 기록 앱 화면
```

## 🛠 설치 방법

1. Google 시트를 새로 만들고 **확장 프로그램 → Apps Script**를 엽니다.
2. `apps-script/Code.gs` 내용을 `Code.gs`에 붙여넣습니다.
3. **＋ → HTML**로 `Index` 파일을 만들고 `apps-script/Index.html` 내용을 붙여넣습니다.
4. 함수 `setup`을 선택해 **▶ 실행**하고 권한을 승인합니다.
5. **배포 → 새 배포 → 웹 앱**으로 배포하고 웹 앱 URL을 복사합니다.
6. 이 저장소의 `index.html`에서 `WEB_APP_URL`에 그 주소를 붙여넣습니다.

## 🗂 시트 구조 (독서기록 탭)

| ID | 등록일 | 책 제목 | 저자 | 줄거리 | 감상문 | 별점 |
|---|---|---|---|---|---|---|

> GitHub Pages에서는 Apps Script가 실행되지 않습니다. 기록 저장·조회는 Apps Script 웹 앱 주소에서 동작하고, GitHub Pages는 안내 페이지 역할을 합니다.
