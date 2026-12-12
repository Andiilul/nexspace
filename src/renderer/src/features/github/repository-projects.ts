/** Match saved repository links across HTTPS/SSH, casing and the optional .git suffix. */
export function repositoryKey(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url
    .trim()
    .replace(/[?#].*$/, "")
    .match(
      /^(?:https?:\/\/(?:www\.)?github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w-]+)\/([\w.-]+?)\/?$/i,
    );
  if (!match) return null;
  const name = match[2].replace(/\.git$/i, "");
  return name ? `${match[1]}/${name}`.toLowerCase() : null;
}
