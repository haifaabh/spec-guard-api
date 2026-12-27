export type Finding = {
  ruleId: string;
  severity: "error" | "warning" | "info";
  method: string;
  path: string;
  message: string;
};

type OasdiffChange = {
  id: string;
  text: string;
  level: number;
  operation?: string;
  path?: string;
};

export function toFindings(json: string): Finding[] {
  const changes: OasdiffChange[] = JSON.parse(json);

  return changes.map((c) => ({
    ruleId: c.id,
    severity: c.level === 3 ? "error" : c.level === 2 ? "warning" : "info",
    method: c.operation ?? "",
    path: c.path ?? "",
    message: c.text,
  }));
}