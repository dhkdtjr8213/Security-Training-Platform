import Link from "next/link";

export default function HomePage() {
  return (
    <main className="shell">
      <section className="hero">
        <p className="eyebrow">Internal Security Training</p>
        <h1>사내 모의 피싱 훈련 플랫폼</h1>
        <p>
          관리자 콘솔에서 캠페인을 만들고, 임직원의 메일 열람과 클릭,
          첨부파일형 링크 클릭, 신고 여부를 추적합니다.
        </p>
        <Link href="/campaigns">캠페인 보기</Link>
      </section>
    </main>
  );
}
