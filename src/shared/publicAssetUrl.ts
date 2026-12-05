const externalUrlPattern = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i;

export function publicAssetUrl(url: string | null): string | undefined {
  if (!url) {
    return undefined;
  }

  if (externalUrlPattern.test(url)) {
    return url;
  }

  return `${import.meta.env.BASE_URL}${url.replace(/^\/+/, "")}`;
}
