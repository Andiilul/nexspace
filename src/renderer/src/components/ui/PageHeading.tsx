import { colors } from "../../../../shared/palette";
import { Box } from "@chakra-ui/react";
import type { ReactNode } from "react";
export default function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <Box
      display="flex"
      alignItems={{
        base: "flex-start",
        sm: "flex-start",
        md: "center",
        lg: "center",
      }}
      flexWrap={{
        base: "wrap",
        md: "nowrap",
      }}
      justifyContent="space-between"
      gap="18px"
      marginBottom="30px"
    >
      <div>
        <Box
          as="p"
          fontSize="9px"
          letterSpacing="2px"
          fontWeight="600"
          color={colors.textAccent}
          marginBottom="10px"
        >
          {eyebrow}
        </Box>
        <Box
          as="h1"
          margin="0"
          fontSize={{
            base: "28px",
            sm: "28px",
            md: "34px",
            lg: "34px",
          }}
          fontWeight="600"
          letterSpacing="-1.3px"
          lineHeight="1.3"
        >
          {title}
        </Box>
        <Box
          as="p"
          color={colors.textMuted}
          fontSize="12px"
          lineHeight="1.8"
          marginTop="9px"
        >
          {description}
        </Box>
      </div>
      {action}
    </Box>
  );
}
