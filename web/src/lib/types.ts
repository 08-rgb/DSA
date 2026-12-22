/** Shared types for the generated registry + compiled documents. */

export type Kind =
  | 'topic'
  | 'data-structure'
  | 'algorithm-family'
  | 'algorithm'
  | 'problem'
  | 'source'
  | 'case'
  | 'person'
  | 'organization'
  | 'visualization';

export interface TopicRecord {
  id: string;
  type?: string;
  slug: string;
  title: string;
  aliases: string[];
  domain: string;
  status: string;
  accent_token?: string;
  contentFile: string | null;
  kind: string;
  maturity_level: number;
  code_verification_status: string;
  maturity_note?: string;
  code_verification_note?: string;
  inherited_v3_maturity_level?: number;
  inherited_v3_code_status?: string;
  source_ids: string[];
  code_ids?: string[];
  file?: string;
  content_path?: string;
  phase?: string;
  milestone?: string;
}

export interface AlgorithmRecord {
  id: string;
  slug: string;
  title: string;
  aliases: string[];
  family: string;
  time_worst: string;
  space_aux: string;
  assumptions: string[];
  status: string;
  content_path: string;
  topic_id?: string;
  code_ids?: string[];
}

export interface ProblemRecord {
  id: string;
  title: string;
  platform?: string;
  source_platform?: string;
  platform_id?: string;
  url?: string;
  difficulty_axes: Record<string, number>;
  topics: string[];
  canonical_topic_id?: string;
  solution_approaches: string[];
  source_ids?: string[];
  code_ids?: string[];
  file?: string;
  solution_path?: string;
  code_verification_status?: string;
  test_case?: string;
  external_judge_verdict?: string;
  judge_status?: string;
}

export interface SourceRecord {
  id: string;
  type: string;
  title: string;
  authors: string[];
  year?: number;
  venue?: string;
  url?: string;
  doi?: string;
  edition?: string;
  license_note?: string;
  verification_status: string;
  accessed?: string;
  sections_checked?: string;
}

export interface CaseRecord {
  id: string;
  title: string;
  evidence_status: string;
  content_path: string;
  source_ids: string[];
}

export interface PersonRecord {
  id: string;
  name: string;
  documented_contributions: string[];
  sources: string[];
}

export interface OrganizationRecord {
  id: string;
  name?: string;
  title?: string;
  [k: string]: unknown;
}

export interface RelationshipRecord {
  source: string;
  relation: string;
  target: string;
}

export interface PrerequisiteRecord {
  source: string;
  target: string;
  reason?: string;
}

export interface VisualizationRecord {
  id: string;
  engine: string;
  target_entity: string;
  title: string;
  slug?: string;
  spec_path?: string;
  supports_prediction?: boolean;
  supports_failure_mode?: boolean;
  reduced_motion_mode?: string;
}

export interface IdEntry {
  kind: Kind | string;
  slug: string;
  title: string;
  route: string;
}

export interface Registries {
  meta: {
    project: string;
    packageVersion: string;
    counts: Record<string, number>;
  };
  topics: TopicRecord[];
  algorithms: AlgorithmRecord[];
  problems: ProblemRecord[];
  sources: SourceRecord[];
  cases: CaseRecord[];
  people: PersonRecord[];
  organizations: OrganizationRecord[];
  relationships: RelationshipRecord[];
  prerequisites: PrerequisiteRecord[];
  visualizations: VisualizationRecord[];
  researchProgress: Array<Record<string, unknown>>;
  designTokens: Record<string, any>;
  idIndex: Record<string, IdEntry>;
}

export interface DocSection {
  id: string | null;
  title: string;
  kind: 'narrative' | 'reference' | 'engineering' | 'research';
  html: string;
}

export interface CompiledDoc {
  path: string;
  title: string;
  sections: DocSection[];
  headings: Array<{ id: string; text: string; level: number }>;
  freedomHtml: string;
  /** Internal builder-spec blocks removed at compile time (0 = untouched). */
  stripped?: {
    specSections: number;
    freedomSections: number;
    partALabels: number;
    metaLines: number;
    freedomRefs: number;
  };
  sha256: string;
}
