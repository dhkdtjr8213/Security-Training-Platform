import { describe, expect, it } from "vitest";
import { renderEmailTemplate } from "@/lib/templates";

describe("renderEmailTemplate", () => {
  const template = {
    subject: "{{department}} 보안 확인",
    htmlBody:
      '<p>{{name}}</p><a href="{{linkUrl}}">link</a><a href="{{attachmentUrl}}">file</a><a href="{{reportUrl}}">report</a><img src="{{openPixelUrl}}" />',
    textBody: "{{name}} {{linkUrl}} {{attachmentUrl}} {{reportUrl}}"
  };

  it("replaces supported placeholders", () => {
    const rendered = renderEmailTemplate(
      template,
      { name: "홍길동", department: "재무팀" },
      {
        linkUrl: "https://internal/t/abc/link",
        attachmentUrl: "https://internal/t/abc/attachment",
        reportUrl: "https://internal/t/abc/report",
        openPixelUrl: "https://internal/t/abc/open"
      }
    );

    expect(rendered.subject).toBe("재무팀 보안 확인");
    expect(rendered.html).toContain("홍길동");
    expect(rendered.html).toContain("https://internal/t/abc/attachment");
    expect(rendered.text).toContain("https://internal/t/abc/report");
  });

  it("rejects unknown placeholders", () => {
    expect(() =>
      renderEmailTemplate(
        { ...template, subject: "{{unknown}}" },
        { name: "홍길동", department: "재무팀" },
        {
          linkUrl: "link",
          attachmentUrl: "attachment",
          reportUrl: "report",
          openPixelUrl: "open"
        }
      )
    ).toThrow("지원하지 않는 템플릿 자리표시자");
  });
});
