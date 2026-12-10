export type QuestionId =
  | "yearsBuilding"
  | "proudestProject"
  | "clientCommunication"
  | "responseTime"
  | "workingHours";

export interface TrustQuestion {
  id: QuestionId;
  label: string;
  help: string;
  kind: "text" | "textarea" | "select";
  options?: string[];
}

export const trustQuestions: TrustQuestion[] = [
  {
    id: "yearsBuilding",
    label: "How long have you been building software?",
    help: "Include years of personal projects and study.",
    kind: "select",
    options: ["Less than 1 year", "1-2 years", "3-5 years", "6-10 years", "More than 10 years"],
  },
  {
    id: "proudestProject",
    label: "Which project are you proudest of, and what did you personally do on it?",
    help: "Clients trust specifics. Say what you built, not just the team's result.",
    kind: "textarea",
  },
  {
    id: "clientCommunication",
    label: "How do you keep clients updated while you work?",
    help: "For example: weekly demos, a shared task board, daily messages.",
    kind: "textarea",
  },
  {
    id: "responseTime",
    label: "How quickly do you usually reply to messages?",
    help: "Be realistic. Clients value honesty over speed.",
    kind: "select",
    options: ["Within a few hours", "Within a day", "Within 2-3 days"],
  },
  {
    id: "workingHours",
    label: "What are your working hours and time zone?",
    help: "For example: Mon-Fri, 8am-5pm EAT.",
    kind: "text",
  },
];
