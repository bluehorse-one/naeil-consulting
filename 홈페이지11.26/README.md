# 내일컨설팅 홈페이지

## 열기
index.html을 브라우저로 열면 홈 화면이 표시됩니다.
faq.html은 자주 묻는 질문, links.html은 자료 모음입니다.

## 수정과 빌드
원본 HTML, site.css, site.js를 수정한 뒤 아래 명령을 실행합니다.

```text
python build.py
```

빌드에는 Python 표준 라이브러리만 필요합니다. 검증된 파일은 dist 폴더에 저장합니다. 사이트 실행에는 Python이나 서버가 필요하지 않습니다.

## 구성
- AGENTS.md: 작업 지침과 완료란
- index.html / faq.html / links.html: 홈페이지 세 페이지
- site.css / site.js: 공통 스타일과 모바일 메뉴
- assets: 마스코트와 회사소개서
- design-system-preview.html: 보존한 기존 디자인 시스템 화면
- dist: 빌드 결과
- qa: 휴대폰 크기 확인 화면과 결과

데이터베이스, 로그인, 입력 수집이나 전송 기능을 사용하지 않습니다. Pretendard 웹폰트가 로드되지 않으면 설치된 한글 대체 글꼴을 사용합니다.