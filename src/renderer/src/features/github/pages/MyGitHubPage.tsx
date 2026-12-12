import { useGitHub } from "../github";
import PageHeading from "../../../components/ui/PageHeading";
import GitHubPanel from "../components/GitHubPanel";

export default function MyGitHubPage() {
  const { connected, loading } = useGitHub();
  return (
    <>
      {!connected && !loading && (
        <PageHeading
          eyebrow="YOUR CONNECTED WORKSPACE"
          title="My GitHub"
          description="Your GitHub profile and repositories, within reach."
        />
      )}
      <GitHubPanel />
    </>
  );
}
