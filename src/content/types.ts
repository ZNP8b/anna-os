export type Profile = {
  name: string | null;
  specialization: string | null;
  introduction: string | null;
  biography: string[] | null;
  designPhilosophy: {
    quote: string;
    description: string;
  };
  workProcess: {
    id: string;
    title: string;
    description: string;
  }[];
  valuesDescription: string[];
  values: string[];
  image: ProjectImage | null;
};

export type Experience = {
  id: string;
  role: string;
  organization: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  duration?: string;
  city?: string;
  responsibilities?: string[];
  reflection?: string;
  isDemo: boolean;
};

export type Education = {
  id: string;
  qualification: string;
  institution: string | null;
  completionDate: string | null;
  description: string | null;
  level?: string;
  specialty?: string;
  isDemo: boolean;
};

export type Skill = {
  id: string;
  name: string;
  disciplineId: string;
};

export type Tool = {
  id: string;
  name: string;
  description: string;
};

export type ResumeDetails = {
  professionalProfile: string[];
  city: string;
  totalWorkExperience: string;
  qualities: string[];
  workPreferences: {
    format: string;
    employmentTypes: string[];
    schedule: string;
    businessTrips: string;
  };
  languages: {
    name: string;
    level: string;
  }[];
};

export type Contact = {
  id: string;
  label: string;
  value: string | null;
  href: string | null;
  isDemo: boolean;
};

export type SocialLink = {
  id: string;
  label: string;
  href: string | null;
  isDemo: boolean;
};

export type ProjectCategory = {
  id: string;
  name: string;
};

export type ProjectImage = {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
  role: "cover" | "process" | "result" | "material";
  isDemo: boolean;
};

export type ProjectMaterial = {
  id: string;
  title: string;
  type: "image" | "document" | "link";
  src: string | null;
  alt: string | null;
  isDemo: boolean;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  summary: string;
  brief: string;
  concept: string;
  process: string[];
  tools: string[];
  cover: ProjectImage;
  results: ProjectImage[];
  materials: ProjectMaterial[];
  hasInteractiveStory?: boolean;
  storyId?: string;
  isDemo: boolean;
};

export type PortfolioContent = {
  isDemo: boolean;
  profile: Profile;
  resume: ResumeDetails;
  resumePdf: string | null;
  disciplines: string[];
  skills: Skill[];
  tools: Tool[];
  experience: Experience[];
  education: Education[];
  contacts: Contact[];
  socialLinks: SocialLink[];
  projectCategories: ProjectCategory[];
  projects: Project[];
};
