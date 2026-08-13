export const PROJECT_TYPES = [
  { value: "STANDARD", label: "Standard PCB" },
  { value: "HDI", label: "HDI" },
  { value: "FLEX", label: "Flex" },
  { value: "RIGID_FLEX", label: "Rigid-Flex" },
  { value: "PROTOTYPE", label: "Prototype" },
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number]["value"];
