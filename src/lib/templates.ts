type TemplateInput = {
  subject: string;
  htmlBody: string;
  textBody: string;
};

type RecipientTemplateData = {
  name: string;
  department: string;
};

type TrackingUrls = {
  linkUrl: string;
  attachmentUrl: string;
  reportUrl: string;
  openPixelUrl: string;
};

const allowedPlaceholders = new Set([
  "name",
  "department",
  "linkUrl",
  "attachmentUrl",
  "reportUrl",
  "openPixelUrl"
]);

export function renderEmailTemplate(
  template: TemplateInput,
  recipient: RecipientTemplateData,
  urls: TrackingUrls
) {
  const values: Record<string, string> = {
    ...recipient,
    ...urls
  };

  return {
    subject: renderString(template.subject, values),
    html: renderString(template.htmlBody, values),
    text: renderString(template.textBody, values)
  };
}

function renderString(input: string, values: Record<string, string>) {
  return input.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_match, key: string) => {
    if (!allowedPlaceholders.has(key)) {
      throw new Error(`지원하지 않는 템플릿 자리표시자: ${key}`);
    }

    return values[key] ?? "";
  });
}
