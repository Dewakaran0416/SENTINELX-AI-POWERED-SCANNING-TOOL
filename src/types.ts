export type Severity = 'High' | 'Medium' | 'Low' | 'Info' | 'Critical';

export interface Finding {
  id: string;
  name: string;
  severity: Severity;
  evidence: string;
  link?: string;
  aiAdvice?: string;
  exploitScenario?: string;
  remediation?: string;
  isTriaged?: boolean;
}

export interface Test {
  id: number;
  type: 'web' | 'apk';
  name: string;
  cat: string;
}
