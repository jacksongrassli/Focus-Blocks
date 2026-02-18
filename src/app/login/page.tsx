import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In - Focus Block",
  description: "Sign in to Focus Block",
};

export default function LoginPage() {
  return <LoginForm />;
}
