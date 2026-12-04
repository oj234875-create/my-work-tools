/***** 설정 *****/
const SHEET_NAME = '독서기록';                       // 데이터를 저장할 시트(탭) 이름
const HEADERS = ['ID', '등록일', '책 제목', '저자', '줄거리', '감상문', '별점']; // 열 제목
const TIMEZONE = 'Asia/Seoul';

/***** 웹페이지 열기 : 웹 앱 주소로 접속하면 가장 먼저 실행됨 *****/
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('나의 독서 기록')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/***** 처음 한 번 실행 : 시트와 제목 줄을 만들고 권한을 승인받기 위한 함수 *****/
function setup() {
  getSheet_();
  Logger.log('준비 완료! 시트에 "' + SHEET_NAME + '" 탭이 만들어졌습니다.');
}

/***** 독서기록 시트를 가져오기 (없으면 새로 만듦) *****/
function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#f3e9dc');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(3, 180);  // 책 제목
    sheet.setColumnWidth(4, 120);  // 저자
    sheet.setColumnWidth(5, 300);  // 줄거리
    sheet.setColumnWidth(6, 300);  // 감상문
  } else {
    upgradeSheet_(sheet);
  }
  return sheet;
}

/***** 예전 버전(저자 열 없음) 시트를 새 구조로 바꿈 : 기존 기록은 그대로 유지됨 *****/
function upgradeSheet_(sheet) {
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const header = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (header.indexOf('저자') !== -1) return;   // 이미 새 구조면 그대로 둠
  if (header[2] !== '책 제목') return;          // 예상과 다른 구조면 건드리지 않음
  sheet.insertColumnAfter(3);                   // '책 제목' 오른쪽에 빈 열 추가
  sheet.getRange(1, 4).setValue('저자')
    .setFontWeight('bold')
    .setBackground('#f3e9dc');
  sheet.setColumnWidth(4, 120);
}

/***** 입력값 정리 : 앞뒤 공백 제거, 너무 긴 글은 자름 *****/
function clean_(value) {
  return String(value == null ? '' : value).trim().slice(0, 20000);
}

/***** 새 도서 저장 : 웹페이지의 [저장하기] 버튼이 호출 *****/
function addBook(book) {
  const title = clean_(book.title);
  const author = clean_(book.author);                        // 저자 (비워도 저장됨)
  const rating = Math.round(Number(book.rating) * 2) / 2;    // 0.5점 단위로 맞춤

  if (!title) throw new Error('책 제목을 입력해 주세요.');
  if (!(rating >= 0.5 && rating <= 5)) throw new Error('별점을 0.5~5점 중에서 선택해 주세요.');

  const lock = LockService.getScriptLock();   // 동시에 저장해도 엉키지 않게 잠금
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const id = Utilities.getUuid();          // 책마다 고유 번호 부여
    sheet.appendRow([
      id,
      new Date(),
      title,
      author,
      clean_(book.summary),
      clean_(book.review),
      rating
    ]);
    return id;
  } finally {
    lock.releaseLock();
  }
}

/***** 독서 기록 목록 : 최근에 기록한 책이 위로 오도록 *****/
function getBooks() {
  const sheet = getSheet_();
  const last = sheet.getLastRow();
  if (last < 2) return [];

  const rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
  return rows
    .filter(function (r) { return String(r[2] || '').trim() !== ''; })   // 제목 없는 빈 줄 제외
    .map(function (r) {
      const d = r[1];
      return {
        id: String(r[0] || ''),
        date: d instanceof Date ? Utilities.formatDate(d, TIMEZONE, 'yyyy-MM-dd') : String(d || ''),
        title: String(r[2] || ''),
        author: String(r[3] || ''),
        summary: String(r[4] || ''),
        review: String(r[5] || ''),
        rating: Math.max(0, Math.min(5, Math.round((Number(r[6]) || 0) * 2) / 2))  // 0.5점 단위
      };
    })
    .reverse();
}

/***** 독서 통계 : 읽은 책 수와 평균 별점 *****/
function getStats() {
  const books = getBooks();
  const rated = books.filter(function (b) { return b.rating > 0; });
  const sum = rated.reduce(function (acc, b) { return acc + b.rating; }, 0);
  return {
    count: books.length,
    avg: rated.length ? Math.round(sum / rated.length * 10) / 10   // 소수점 첫째 자리
                      : 0
  };
}

/***** 도서 기록 삭제 : 상세 화면의 [삭제하기] 버튼이 호출 *****/
function deleteBook(id) {
  id = String(id || '').trim();
  if (!id) throw new Error('삭제할 기록을 찾지 못했어요.');

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet_();
    const last = sheet.getLastRow();
    if (last < 2) throw new Error('삭제할 기록이 없어요.');

    const ids = sheet.getRange(2, 1, last - 1, 1).getValues();  // A열(ID)만 읽기
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) {
        sheet.deleteRow(i + 2);   // 제목 줄(1행) 때문에 +2
        return true;
      }
    }
    throw new Error('이미 삭제되었거나 찾을 수 없는 기록이에요.');
  } finally {
    lock.releaseLock();
  }
}
