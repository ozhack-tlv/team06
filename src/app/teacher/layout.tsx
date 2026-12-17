import { RoleFrame } from "@/components/hafsaka/frames";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RoleFrame role="teacher">{children}</RoleFrame>;
}
