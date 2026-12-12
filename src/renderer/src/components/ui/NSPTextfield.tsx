import { Input, type InputProps } from "@chakra-ui/react";
import { forwardRef } from "react";

export type NSPTextfieldProps = InputProps;

export const NSPTextfield = forwardRef<HTMLInputElement, NSPTextfieldProps>(
  function NSPTextfield({ type = "text", ...props }, ref) {
    // Tambahkan style default di sini, sebelum {...props}, agar bisa dioverride.
    return <Input ref={ref} type={type} {...props} />;
  },
);
