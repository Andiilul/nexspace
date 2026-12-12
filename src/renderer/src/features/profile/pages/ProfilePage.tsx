import { colors } from "../../../../../shared/palette";
import { useState } from "react";
import { Button, Input, Box, Textarea } from "@chakra-ui/react";
import { useWorkspace } from "../../../app/workspace";
import PageHeading from "../../../components/ui/PageHeading";
export default function ProfilePage() {
  const { profile, setProfile, projects } = useWorkspace();
  const [draft, setDraft] = useState(profile);
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageHeading
        eyebrow="THE PERSON BEHIND THE IDEAS"
        title="Your profile"
        description="A little introduction to the things that make you, you."
      />
      <Box
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "1fr",
          md: "210px 1fr",
          lg: "260px minmax(0, 1fr)",
        }}
        gap={{
          base: "16px",
          sm: "16px",
          md: "16px",
          lg: "24px",
        }}
        alignItems="start"
      >
        <Box
          as="aside"
          background={colors.surface}
          border="1px solid var(--nexspace-border-strong)"
          borderRadius="12px"
          overflow="hidden"
          textAlign="center"
        >
          <Box
            height={{
              base: "80px",
              sm: "80px",
              md: "105px",
              lg: "105px",
            }}
            background="repeating-linear-gradient(
      135deg,
      var(--nexspace-transparent),
      var(--nexspace-transparent) 15px,
      var(--nexspace-cover-pattern) 15px,
      var(--nexspace-cover-pattern) 16px
    ),
    linear-gradient(
      120deg,
      var(--nexspace-cover-start),
      var(--nexspace-cover-end)
    )"
            position="relative"
          >
            <Box
              as="span"
              fontSize="50px"
              color={colors.coverStar}
              position="absolute"
              right="30px"
              top="15px"
            >
              ✦
            </Box>
          </Box>
          <Box padding="0 24px 25px">
            <Box
              display="grid"
              placeItems="center"
              flexShrink="0"
              width="70px"
              height="70px"
              borderRadius="50%"
              background={colors.avatarLarge}
              color={colors.accentContrast}
              fontSize="27px"
              fontWeight="600"
              margin="-35px auto 17px"
              position="relative"
              border="5px solid var(--nexspace-surface)"
            >
              {profile.name.slice(0, 1).toUpperCase() || "A"}
            </Box>
            <Box
              as="h2"
              margin="0"
              fontSize="20px"
              fontWeight="600"
              letterSpacing="-0.3px"
              overflowWrap="anywhere"
            >
              {profile.name}
            </Box>
            <Box
              as="p"
              fontSize="11px"
              color={colors.textMuted}
              marginTop="8px"
              overflowWrap="anywhere"
            >
              {profile.role}
            </Box>
            <Box
              as="span"
              display="inline-block"
              fontSize="9px"
              color={colors.textAccent}
              border="1px solid var(--nexspace-border-accent)"
              padding="5px 10px"
              borderRadius="20px"
              marginTop="16px"
            >
              Personal workspace
            </Box>
            <Box
              display="flex"
              justifyContent="center"
              gap="42px"
              borderTop="1px solid var(--nexspace-border-muted)"
              borderBottom="1px solid var(--nexspace-border-muted)"
              marginTop="24px"
              padding="19px 0"
            >
              <div>
                <Box
                  as="strong"
                  display="block"
                  fontSize="21px"
                  fontWeight="500"
                >
                  {projects.length}
                </Box>
                <Box as="span" fontSize="9px" color={colors.textMuted}>
                  Projects
                </Box>
              </div>
              <div>
                <Box
                  as="strong"
                  display="block"
                  fontSize="21px"
                  fontWeight="500"
                >
                  {projects.filter((p) => p.status === "Completed").length}
                </Box>
                <Box as="span" fontSize="9px" color={colors.textMuted}>
                  Completed
                </Box>
              </div>
            </Box>
            <Box
              as="p"
              lineHeight="1.9"
              marginTop="8px"
              fontSize="11px"
              color={colors.textMuted}
              overflowWrap="anywhere"
            >
              {profile.bio}
            </Box>
          </Box>
        </Box>
        <Box
          as="form"
          onSubmit={(event) => {
            event.preventDefault();
            setProfile({
              ...draft,
              name: draft.name.trim(),
            });
            setSaved(true);
          }}
          onChange={() => setSaved(false)}
          background={colors.surface}
          border="1px solid var(--nexspace-border)"
          borderRadius="11px"
          padding="25px"
        >
          <Box
            as="h2"
            margin="0"
            fontSize="16px"
            fontWeight="600"
            letterSpacing="-0.3px"
          >
            Personal information
          </Box>
          <Box
            as="p"
            color={colors.textMuted}
            fontSize="10px"
            lineHeight="1.8"
            marginTop="9px"
          >
            Visible in your local workspace. No account required.
          </Box>
          <Box
            as="label"
            display="block"
            fontSize="11px"
            color={colors.textSecondary}
            marginTop="22px"
          >
            Display name
            <Input
              required
              maxLength={60}
              value={draft.name}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  name: e.target.value,
                })
              }
            />
          </Box>
          <Box
            as="label"
            display="block"
            fontSize="11px"
            color={colors.textSecondary}
            marginTop="22px"
          >
            What do you do?
            <Input
              maxLength={80}
              value={draft.role}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  role: e.target.value,
                })
              }
            />
          </Box>
          <Box
            as="label"
            display="block"
            fontSize="11px"
            color={colors.textSecondary}
            marginTop="22px"
          >
            Email address
            <Input
              type="email"
              required
              value={draft.email}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  email: e.target.value,
                })
              }
            />
            <Box
              as="small"
              display="block"
              color={colors.textMuted}
              fontSize="9px"
              marginTop="7px"
            >
              For this mock profile only. No emails are sent.
            </Box>
          </Box>
          <Box
            as="label"
            display="block"
            fontSize="11px"
            color={colors.textSecondary}
            marginTop="22px"
          >
            Bio
            <Textarea
              rows={3}
              maxLength={200}
              value={draft.bio}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  bio: e.target.value,
                })
              }
              display="block"
              marginTop="9px"
              fontSize="12px"
            />
          </Box>
          <Box
            display="flex"
            justifyContent="flex-end"
            alignItems="center"
            gap="12px"
            marginTop="23px"
          >
            <Box
              as="span"
              role="status"
              fontSize="10px"
              color={colors.textAccent}
            >
              {saved ? "✓ Profile saved" : ""}
            </Box>
            <Button type="submit" disabled={!draft.name.trim()}>
              Save profile
            </Button>
          </Box>
        </Box>
      </Box>
    </>
  );
}
