import { Button, type ButtonProps } from "@chakra-ui/react";
import { forwardRef } from "react";

export type NSPButtonProps = ButtonProps;

export const NSPButton = forwardRef<HTMLButtonElement, NSPButtonProps>(
  function NSPButton({ type = "button", ...props }, ref) {
    // Tambahkan style default di sini, sebelum {...props}, agar bisa dioverride.
    return <Button ref={ref} type={type} {...props} />;
  },
);
