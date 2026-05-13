export default async function SimulatedFormPage({
  params
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main className="shell">
      <p className="eyebrow">Security Check</p>
      <h1>계정 확인</h1>
      <form className="form" action={`/t/${token}/form/submit`} method="post">
        <label>
          이메일
          <input name="email" type="email" />
        </label>
        <label>
          비밀번호
          <input name="password" type="password" />
        </label>
        <button type="submit">확인</button>
      </form>
    </main>
  );
}
