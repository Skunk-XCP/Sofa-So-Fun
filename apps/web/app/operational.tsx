import { useLocation } from "react-router";
import { useEffect, useState } from "react";
import type { ComponentType } from "react";

export const meta = () => [
  { title: "Sofa So Fun" },
  { name: "robots", content: "noindex" },
];
export default function Operational() {
  const { pathname } = useLocation();
  const [Prototype, setPrototype] = useState<ComponentType<{ path: string }>>();
  useEffect(() => {
    void (
      pathname === "/admin" ? import("./prototype") : import("./room-lab")
    ).then(({ default: component }) => setPrototype(() => component));
  }, [pathname]);
  return Prototype ? <Prototype key={pathname} path={pathname} /> : null;
}
