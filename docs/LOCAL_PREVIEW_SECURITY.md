# 로컬 미리보기 경계

`npm run serve` / `node scripts/serve.mjs`의 CLI는 `127.0.0.1`에만 수신합니다. 출력된 로컬 URL로 접속합니다. LAN 공유나 프록시 공개용 서버가 아닙니다. Cloudflare Pages 운영 배포는 이 서버를 실행하지 않습니다.

요청 Host는 localhost·127.0.0.1·[::1](선택적 유효 포트)만 허용하고 GET/HEAD만 처리합니다. 파일의 문자열 경로와 실제 경로를 모두 검사해 public 밖을 가리키는 심볼릭 링크·Windows junction을 거부하며, 디렉터리 index.html도 다시 확인합니다. 응답은 no-store/nosniff를 사용하고 파일 내용이나 실제 파일 경로를 오류에 넣지 않습니다.

`createServer(root)`는 테스트·도구용 HTTP 서버 객체를 반환합니다. 이를 직접 사용하는 호출자는 `.listen()`의 바인딩 주소를 정하므로 별도로 loopback 주소를 지정해야 합니다. Host 검사는 인증 기능을 대신하지 않습니다.

이것은 동일 사용자·관리자가 파일/디렉터리나 실행 코드를 요청 도중 교체할 수 있는 환경을 격리하는 샌드박스가 아닙니다. 공개 폴더에는 공개할 파일만 둡니다.

검증은 `node --test scripts/tests/server-security.test.mjs`로 실행합니다. 합성 파일과 임시 디렉터리만 사용해 실제 HTTP, 경로 탈출, Windows junction, Host, 메서드, CLI의 실제 소켓 바인딩을 검사합니다. 기존 실행 프로세스나 실제 비밀 파일을 변경하지 않습니다.
